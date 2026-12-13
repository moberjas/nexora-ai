"use client";

import React, { useState, useRef, useEffect } from "react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

const QUICK_PROMPTS = [
  {
    icon: "🎨",
    title: "تعديل وتلوين الصور بالذكاء الاصطناعي",
    desc: "ارفع صورة واكتب التعديل المطلوب (تلوين، تغيير خلفية، إضاءة)",
    prompt: "لونها بألوان زاهية واحترافية",
  },
  {
    icon: "🚀",
    title: "خطة تسويق سريعة",
    desc: "اكتبلي خطة تسويقية لمشروعي خلال 7 أيام",
    prompt: "اكتبلي خطة تسويقية عملية ومختصرة لمشروع ناشئ خلال 7 أيام لجذب أول 100 زبون.",
  },
  {
    icon: "✍️",
    title: "محتوى تيك توك وريلز",
    desc: "أفكار فيديوهات قصيرة تجيب مشاهدات عالية",
    prompt: "اعطيني 5 أفكار فيديوهات قصيرة (Reels / TikTok) مع هوك قوي في أول 3 ثوانٍ.",
  },
  {
    icon: "🌐",
    title: "ترجمة وصياغة احترافية",
    desc: "ترجم أو حسّن صياغة إيميل ورسالة رسمية",
    prompt: "أعد صياغة هذا النص بأسلوب احترافي ومقنع باللغتين العربية والإنجليزية:",
  },
];

export default function Home() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<{
    preview: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [lastUploadedImage, setLastUploadedImage] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const baseCheckoutUrl =
    process.env.NEXT_PUBLIC_POLAR_CHECKOUT_URL ||
    "https://buy.polar.sh/polar_cl_cvCzGslngioczCDnJiLkUEp9DKgREH3t32ixQ2MK6ZT";
  const checkoutUrl = user
    ? `${baseCheckoutUrl}?customer_email=${encodeURIComponent(
        user.primaryEmailAddress?.emailAddress || ""
      )}&reference_id=${user.id}`
    : baseCheckoutUrl;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1024;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64 = compressedDataUrl.split(",")[1];
        const imgPayload = {
          preview: compressedDataUrl,
          base64,
          mimeType: "image/jpeg",
        };
        setSelectedImage(imgPayload);
        setLastUploadedImage({ base64, mimeType: "image/jpeg" });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("متصفحك الحالي لا يدعم الكتابة بالصوت، جرب Chrome أو Edge أو Safari.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "ar-JO";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0600-\u06FF]/.test(text) ? "ar-SA" : "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const isFollowUpImageEdit = (text: string) => {
    if (!lastUploadedImage) return false;
    const keywords = [
      "لون",
      "لوّن",
      "تلوين",
      "الصورة",
      "الصوره",
      "عدل",
      "عدّل",
      "خلفية",
      "الخلفيه",
      "اضاءة",
      "إضاءة",
      "ارسم",
      "حولها",
      "حول",
      "color",
      "edit",
      "background",
    ];
    return keywords.some((kw) => text.toLowerCase().includes(kw));
  };

  const sendMessage = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if ((!textToSend && !selectedImage) || loading) return;

    const currentImage = selectedImage;
    const targetImageData = currentImage
      ? { base64: currentImage.base64, mimeType: currentImage.mimeType }
      : isFollowUpImageEdit(textToSend)
      ? lastUploadedImage
      : null;

    const promptForUser =
      textToSend || "حسّن جودة هذه الصورة وأضف لها إضاءة وألواناً احترافية";

    const updatedMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: promptForUser,
        image: currentImage?.preview,
      },
    ];
    setMessages(updatedMessages);
    setInput("");
    setSelectedImage(null);
    setLoading(true);

    try {
      if (targetImageData) {
        const res = await fetch("/api/image-edit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: targetImageData.base64,
            mimeType: targetImageData.mimeType,
            prompt: promptForUser,
          }),
        });

        const data = await res.json();
        if (data.error) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: `⚠️ ${data.error}` },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.reply || "تم تعديل الصورة بنجاح ✨",
              image: data.image,
            },
          ]);
        }
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages,
            message: promptForUser,
            prompt: promptForUser,
          }),
        });

        const data = await res.json();
        const reply =
          data.reply ||
          data.message ||
          data.text ||
          "عذراً، حدث خطأ في استلام الرد.";

        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "تعذّر الاتصال بالخادم حالياً، يرجى المحاولة مرة أخرى.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#07090f] text-slate-100 flex flex-col relative overflow-hidden font-sans"
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-[120px]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30">
              N
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight bg-gradient-to-l from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                Nexora AI
              </span>
              <span className="mr-2 text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                PRO
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:brightness-110 transition shadow-lg shadow-purple-500/25"
            >
              <span>⚡ ترقية لـ PRO</span>
              <span className="bg-black/25 px-2 py-0.5 rounded-full text-[11px]">
                $7.99/شهرياً
              </span>
            </a>

            {!user ? (
              <SignInButton mode="modal">
                <button className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition">
                  تسجيل الدخول
                </button>
              </SignInButton>
            ) : (
              <UserButton />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-6 pb-44 relative z-10 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto py-8 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-cyan-300 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>محادثة ذكية • صوت • تعديل وتلوين الصور بالذكاء الاصطناعي 🎨</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight max-w-2xl mb-4">
              أنجز أعمالك وعدّل صورك مع{" "}
              <span className="bg-gradient-to-l from-indigo-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent">
                Nexora AI
              </span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-8 leading-relaxed">
              اكتب سؤالك، تحدث بالمايك، أو ارفع أي صورة لتعديلها أو تلوينها فوراً.
              احصل على قوة الذكاء الاصطناعي الكاملة بسعر{" "}
              <span className="text-white font-bold">$7.99 فقط</span> بدلاً من
              $20 شهرياً.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-3xl text-right mb-8">
              {QUICK_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (idx === 0) {
                      fileInputRef.current?.click();
                    } else {
                      sendMessage(item.prompt);
                    }
                  }}
                  className="p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-indigo-400/40 transition-all duration-200 flex items-start gap-3.5 group text-right"
                >
                  <span className="text-2xl bg-white/5 p-2.5 rounded-xl group-hover:scale-110 transition">
                    {item.icon}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="w-full max-w-3xl p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-purple-950/50 to-slate-900/60 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-right">
                <p className="text-sm font-bold text-white">
                  💎 باقة Nexora PRO المفتوحة — وفّر أكثر من 60%
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  رسائل غير محدودة • تعديل وتلوين الصور • تحدث بالمايك
                </p>
              </div>
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 px-5 py-2.5 rounded-xl bg-white text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-indigo-100 transition"
              >
                اشترك الآن ($7.99) ←
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-start" : "justify-end"
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed shadow-md ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-sm"
                      : "bg-white/[0.06] border border-white/10 text-slate-100 rounded-tl-sm"
                  }`}
                >
                  {msg.image && (
                    <div className="mb-2.5">
                      <img
                        src={msg.image}
                        alt="الصورة"
                        className="max-h-72 rounded-xl border border-white/15 object-contain"
                      />
                      {msg.role === "assistant" && (
                        <a
                          href={msg.image}
                          download="nexora-edited-image.png"
                          className="inline-block mt-2 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold hover:bg-emerald-500/30 transition"
                        >
                          ⬇️ تحميل الصورة المعدّلة
                        </a>
                      )}
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.role === "assistant" && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-end gap-4">
                      <button
                        onClick={() => speakText(msg.content)}
                        className="text-[11px] text-slate-400 hover:text-cyan-300 transition"
                      >
                        🔊 استماع
                      </button>
                      <button
                        onClick={() => copyText(msg.content, idx)}
                        className="text-[11px] text-slate-400 hover:text-white transition"
                      >
                        {copiedIndex === idx ? "✅ تم النسخ" : "📋 نسخ الرد"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-end">
                <div className="bg-white/[0.06] border border-white/10 rounded-2xl px-4 py-3 text-xs text-indigo-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                  <span>Nexora AI يعالج طلبك...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#07090f] via-[#07090f]/95 to-transparent pt-6 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          {selectedImage && (
            <div className="mb-2 inline-flex items-center gap-3 bg-white/10 border border-indigo-400/40 rounded-2xl p-2 pr-3 backdrop-blur-xl">
              <img
                src={selectedImage.preview}
                alt="معاينة"
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div className="text-xs">
                <p className="text-white font-bold">صورة جاهزة للتعديل 🎨</p>
                <p className="text-slate-300">اكتب التعديل المطلوب تحت واضغط إرسال</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="px-2 py-1 text-xs text-rose-300 hover:text-rose-200"
              >
                ✕
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 bg-white/[0.07] border border-white/15 focus-within:border-indigo-400/60 rounded-2xl p-2 backdrop-blur-xl shadow-2xl"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="ارفع صورة لتعديلها"
              className="p-3 rounded-xl bg-white/10 hover:bg-indigo-500/30 text-slate-200 transition flex items-center justify-center shrink-0"
            >
              🖼️
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              title="تحدث بالمايك"
              className={`p-3 rounded-xl transition flex items-center justify-center shrink-0 ${
                isListening
                  ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/40"
                  : "bg-white/10 hover:bg-white/20 text-slate-200"
              }`}
            >
              {isListening ? "⏹️" : "🎙️"}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                selectedImage
                  ? "اكتب التعديل على الصورة (مثلاً: لونها بألوان زاهية)..."
                  : isListening
                  ? "جاري الاستماع لصوتك... تكلّم الآن"
                  : "اسأل أو ارفع صورة 🖼️ لتعديلها..."
              }
              className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={(!input.trim() && !selectedImage) || loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-40 text-white font-bold text-sm transition shrink-0"
            >
              إرسال
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}