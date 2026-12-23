"use client";

import React, { useState, useRef, useEffect } from "react";
import { SignInButton, UserButton, useUser, useClerk } from "@clerk/nextjs";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

type LangCode = "ar" | "en" | "fr" | "es" | "tr" | "de";

interface LanguageConfig {
  code: LangCode;
  label: string;
  flag: string;
  dir: "rtl" | "ltr";
  speechLang: string;
  welcomeTitle: string;
  welcomeSub: string;
  upgradeBtn: string;
  signInBtn: string;
  placeholderDefault: string;
  placeholderImage: string;
  placeholderListening: string;
  sendBtn: string;
  imageReadyTitle: string;
  imageReadySub: string;
  downloadImg: string;
  listenBtn: string;
  copyBtn: string;
  copiedBtn: string;
  loadingText: string;
  defaultImagePrompt: string;
  signInRequired: string;
  limitReached: string;
  usageLeft: string;
}

const LANGUAGES: Record<LangCode, LanguageConfig> = {
  ar: {
    code: "ar",
    label: "العربية",
    flag: "🇯🇴",
    dir: "rtl",
    speechLang: "ar-JO",
    welcomeTitle: "كيف بقدر أساعدك اليوم؟",
    welcomeSub: "اسأل أي شيء، تحدث بالصوت، أو ارفع صورة لتعديلها وتلوينها فوراً",
    upgradeBtn: "⚡ PRO",
    signInBtn: "دخول",
    placeholderDefault: "اكتب رسالتك أو ارفع صورة 🖼️...",
    placeholderImage: "اكتب التعديل المطلوب على الصورة...",
    placeholderListening: "جاري الاستماع... تكلّم الآن",
    sendBtn: "إرسال",
    imageReadyTitle: "صورة جاهزة للتعديل 🎨",
    imageReadySub: "اكتب التعديل المطلوب واضغط إرسال",
    downloadImg: "⬇️ تحميل الصورة",
    listenBtn: "🔊 استماع",
    copyBtn: "📋 نسخ",
    copiedBtn: "✅ تم النسخ",
    loadingText: "جاري التفكير...",
    defaultImagePrompt: "لونها بألوان زاهية واحترافية",
    signInRequired: "سجّل دخولك أولاً عشان تقدر تستخدم Nexora AI 👆",
    limitReached: "وصلت للحد اليومي المجاني. رقّي لـ PRO عشان تكمل بدون حدود ⚡",
    usageLeft: "باقي اليوم",
  },
  en: {
    code: "en",
    label: "English",
    flag: "🇺🇸",
    dir: "ltr",
    speechLang: "en-US",
    welcomeTitle: "How can I help you today?",
    welcomeSub: "Ask anything, speak with voice, or upload an image to edit & colorize",
    upgradeBtn: "⚡ PRO",
    signInBtn: "Sign In",
    placeholderDefault: "Message Nexora AI or upload an image 🖼️...",
    placeholderImage: "Describe how to edit this image...",
    placeholderListening: "Listening... Speak now",
    sendBtn: "Send",
    imageReadyTitle: "Image ready to edit 🎨",
    imageReadySub: "Describe your edit and click Send",
    downloadImg: "⬇️ Download Image",
    listenBtn: "🔊 Listen",
    copyBtn: "📋 Copy",
    copiedBtn: "✅ Copied",
    loadingText: "Thinking...",
    defaultImagePrompt: "Colorize it with vibrant professional colors",
    signInRequired: "Please sign in first to use Nexora AI 👆",
    limitReached: "You've reached today's free limit. Upgrade to PRO to keep going ⚡",
    usageLeft: "Left today",
  },
  fr: {
    code: "fr",
    label: "Français",
    flag: "🇫🇷",
    dir: "ltr",
    speechLang: "fr-FR",
    welcomeTitle: "Comment puis-je vous aider ?",
    welcomeSub: "Posez une question, parlez ou importez une image à modifier",
    upgradeBtn: "⚡ PRO",
    signInBtn: "Connexion",
    placeholderDefault: "Écrivez un message ou importez une image 🖼️...",
    placeholderImage: "Décrivez la modification souhaitée...",
    placeholderListening: "Écoute en cours... Parlez",
    sendBtn: "Envoyer",
    imageReadyTitle: "Image prête 🎨",
    imageReadySub: "Écrivez votre modification",
    downloadImg: "⬇️ Télécharger",
    listenBtn: "🔊 Écouter",
    copyBtn: "📋 Copier",
    copiedBtn: "✅ Copié",
    loadingText: "Réflexion...",
    defaultImagePrompt: "Colorise cette image avec des couleurs vives",
    signInRequired: "Connectez-vous d'abord pour utiliser Nexora AI 👆",
    limitReached: "Limite gratuite du jour atteinte. Passez à PRO pour continuer ⚡",
    usageLeft: "Restant aujourd'hui",
  },
  es: {
    code: "es",
    label: "Español",
    flag: "🇪🇸",
    dir: "ltr",
    speechLang: "es-ES",
    welcomeTitle: "¿En qué puedo ayudarte hoy?",
    welcomeSub: "Pregunta lo que quieras, usa tu voz o sube una imagen para editarla",
    upgradeBtn: "⚡ PRO",
    signInBtn: "Entrar",
    placeholderDefault: "Escribe un mensaje o sube una imagen 🖼️...",
    placeholderImage: "Describe cómo editar la imagen...",
    placeholderListening: "Escuchando... Habla ahora",
    sendBtn: "Enviar",
    imageReadyTitle: "Imagen lista 🎨",
    imageReadySub: "Escribe tu edición y envía",
    downloadImg: "⬇️ Descargar",
    listenBtn: "🔊 Escuchar",
    copyBtn: "📋 Copiar",
    copiedBtn: "✅ Copiado",
    loadingText: "Pensando...",
    defaultImagePrompt: "Coloréala con colores vibrantes",
    signInRequired: "Inicia sesión primero para usar Nexora AI 👆",
    limitReached: "Alcanzaste el límite gratuito de hoy. Pasa a PRO para continuar ⚡",
    usageLeft: "Restantes hoy",
  },
  tr: {
    code: "tr",
    label: "Türkçe",
    flag: "🇹🇷",
    dir: "ltr",
    speechLang: "tr-TR",
    welcomeTitle: "Bugün nasıl yardımcı olabilirim?",
    welcomeSub: "Herhangi bir şey sorun, sesle konuşun veya düzenlemek için görsel yükleyin",
    upgradeBtn: "⚡ PRO",
    signInBtn: "Giriş",
    placeholderDefault: "Mesaj yazın veya görsel yükleyin 🖼️...",
    placeholderImage: "Görsel düzenlemesini yazın...",
    placeholderListening: "Dinleniyor... Konuşun",
    sendBtn: "Gönder",
    imageReadyTitle: "Görsel hazır 🎨",
    imageReadySub: "Düzenlemeyi yazıp gönderin",
    downloadImg: "⬇️ İndir",
    listenBtn: "🔊 Dinle",
    copyBtn: "📋 Kopyala",
    copiedBtn: "✅ Kopyalandı",
    loadingText: "Düşünüyor...",
    defaultImagePrompt: "Canlı renklerle renklendir",
    signInRequired: "Nexora AI'yı kullanmak için önce giriş yapın 👆",
    limitReached: "Bugünkü ücretsiz limite ulaştınız. Devam etmek için PRO'ya geçin ⚡",
    usageLeft: "Bugün kalan",
  },
  de: {
    code: "de",
    label: "Deutsch",
    flag: "🇩🇪",
    dir: "ltr",
    speechLang: "de-DE",
    welcomeTitle: "Wie kann ich dir heute helfen?",
    welcomeSub: "Frag alles, sprich per Mikrofon oder lade ein Bild zum Bearbeiten hoch",
    upgradeBtn: "⚡ PRO",
    signInBtn: "Anmelden",
    placeholderDefault: "Nachricht schreiben oder Bild hochladen 🖼️...",
    placeholderImage: "Bildbearbeitung beschreiben...",
    placeholderListening: "Ich höre zu... Sprich jetzt",
    sendBtn: "Senden",
    imageReadyTitle: "Bild bereit 🎨",
    imageReadySub: "Änderung eingeben und senden",
    downloadImg: "⬇️ Herunterladen",
    listenBtn: "🔊 Anhören",
    copyBtn: "📋 Kopieren",
    copiedBtn: "✅ Kopiert",
    loadingText: "Denkt nach...",
    defaultImagePrompt: "Koloriere es mit lebendigen Farben",
    signInRequired: "Bitte melde dich zuerst an, um Nexora AI zu nutzen 👆",
    limitReached: "Das kostenlose Tageslimit ist erreicht. Wechsle zu PRO, um weiterzumachen ⚡",
    usageLeft: "Heute übrig",
  },
};

export default function Home() {
  const { user } = useUser();
  const { openSignIn } = useClerk();
  const [lang, setLang] = useState<LangCode>("ar");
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

  const [usage, setUsage] = useState<{
    plan: "free" | "pro";
    chat: { used: number; limit: number };
    image: { used: number; limit: number };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = LANGUAGES[lang];

  const baseCheckoutUrl =
    process.env.NEXT_PUBLIC_POLAR_CHECKOUT_URL ||
    "https://buy.polar.sh/polar_cl_cvCzGslngioczCDnJiLkUEp9DKgREH3t32ixQ2MK6ZT";
  const checkoutUrl = user
    ? `${baseCheckoutUrl}?customer_email=${encodeURIComponent(
        user.primaryEmailAddress?.emailAddress || ""
      )}&reference_id=${user.id}`
    : baseCheckoutUrl;

  const refreshUsage = async () => {
    try {
      const res = await fetch("/api/usage");
      if (res.ok) setUsage(await res.json());
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (user?.id) refreshUsage();
    else setUsage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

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
      alert("Browser does not support voice input. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = t.speechLang;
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
    utterance.lang = /[\u0600-\u06FF]/.test(text) ? "ar-SA" : t.speechLang;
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
      "image",
      "photo",
      "renk",
      "couleur",
      "farbe",
    ];
    return keywords.some((kw) => text.toLowerCase().includes(kw));
  };

  const sendMessage = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if ((!textToSend && !selectedImage) || loading) return;

    if (!user) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `🔒 ${t.signInRequired}` },
      ]);
      openSignIn();
      return;
    }

    const currentImage = selectedImage;
    const targetImageData = currentImage
      ? { base64: currentImage.base64, mimeType: currentImage.mimeType }
      : isFollowUpImageEdit(textToSend)
      ? lastUploadedImage
      : null;

    const promptForUser = textToSend || t.defaultImagePrompt;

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
            {
              role: "assistant",
              content: `⚠️ ${
                data.code === "LIMIT"
                  ? t.limitReached
                  : data.code === "AUTH"
                  ? t.signInRequired
                  : data.error
              }`,
            },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.reply || "✨",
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
          data.code === "LIMIT"
            ? `⚠️ ${t.limitReached}`
            : data.code === "AUTH"
            ? `🔒 ${t.signInRequired}`
            : data.reply || data.message || data.text || "Error receiving reply.";

        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
      refreshUsage();
    }
  };

  const copyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div
      dir={t.dir}
      className="min-h-screen bg-[#07090f] text-slate-100 flex flex-col relative overflow-hidden font-sans"
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-[120px]" />
      </div>

      {/* شريط علوي نظيف */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-2 hover:opacity-90 transition"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center font-bold text-white text-sm shadow-md shadow-indigo-500/30">
              N
            </div>
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
              Nexora AI
            </span>
          </button>

          <div className="flex items-center gap-2">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LangCode)}
              className="appearance-none bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-xs font-semibold rounded-full px-3 py-1.5 cursor-pointer focus:outline-none focus:border-indigo-400 transition"
            >
              {Object.values(LANGUAGES).map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                  className="bg-[#0d111c] text-white"
                >
                  {item.flag} {item.label}
                </option>
              ))}
            </select>

            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 transition shadow-sm"
            >
              <span>{t.upgradeBtn}</span>
              <span className="hidden sm:inline opacity-90">$7.99</span>
            </a>

            {!user ? (
              <SignInButton mode="modal">
                <button className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition">
                  {t.signInBtn}
                </button>
              </SignInButton>
            ) : (
              <UserButton />
            )}
          </div>
        </div>
      </header>

      {/* منطقة المحادثة */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-6 pb-36 relative z-10 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col items-center justify-center text-center px-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center font-black text-2xl text-white shadow-xl shadow-indigo-500/25 mb-5">
              N
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-2.5">
              {t.welcomeTitle}
            </h1>

            <p className="text-slate-400 text-xs sm:text-sm max-w-md leading-relaxed">
              {t.welcomeSub}
            </p>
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
                        alt="AI"
                        className="max-h-72 rounded-xl border border-white/15 object-contain"
                      />
                      {msg.role === "assistant" && (
                        <a
                          href={msg.image}
                          download="nexora-edited-image.png"
                          className="inline-block mt-2 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold hover:bg-emerald-500/30 transition"
                        >
                          {t.downloadImg}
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
                        {t.listenBtn}
                      </button>
                      <button
                        onClick={() => copyText(msg.content, idx)}
                        className="text-[11px] text-slate-400 hover:text-white transition"
                      >
                        {copiedIndex === idx ? t.copiedBtn : t.copyBtn}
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
                  <span>{t.loadingText}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* شريط الإدخال السفلي */}
      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#07090f] via-[#07090f]/95 to-transparent pt-4 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          {selectedImage && (
            <div className="mb-2 inline-flex items-center gap-3 bg-white/10 border border-indigo-400/40 rounded-2xl p-2 pr-3 backdrop-blur-xl">
              <img
                src={selectedImage.preview}
                alt="Preview"
                className="w-11 h-11 rounded-xl object-cover"
              />
              <div className="text-xs">
                <p className="text-white font-bold">{t.imageReadyTitle}</p>
                <p className="text-slate-300">{t.imageReadySub}</p>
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

          {user && usage && (
            <p className="mb-2 text-center text-[11px] text-slate-400">
              {usage.plan === "pro"
                ? "⚡ PRO"
                : `${t.usageLeft}: 💬 ${Math.max(
                    usage.chat.limit - usage.chat.used,
                    0
                  )} · 🖼️ ${Math.max(usage.image.limit - usage.image.used, 0)}`}
            </p>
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
              className="p-2.5 sm:p-3 rounded-xl bg-white/10 hover:bg-indigo-500/30 text-slate-200 transition flex items-center justify-center shrink-0"
            >
              🖼️
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-2.5 sm:p-3 rounded-xl transition flex items-center justify-center shrink-0 ${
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
                  ? t.placeholderImage
                  : isListening
                  ? t.placeholderListening
                  : t.placeholderDefault
              }
              className="flex-1 bg-transparent px-2 sm:px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={(!input.trim() && !selectedImage) || loading}
              className="px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-40 text-white font-bold text-sm transition shrink-0"
            >
              {t.sendBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}