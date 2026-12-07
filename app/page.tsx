"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  SignInButton,
  UserButton,
  useUser,
} from "@clerk/nextjs";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_PROMPTS = [
  {
    icon: "ðŸš€",
    title: "Ø®Ø·Ø© ØªØ³ÙˆÙŠÙ‚ Ø³Ø±ÙŠØ¹Ø©",
    desc: "Ø§ÙƒØªØ¨Ù„ÙŠ Ø®Ø·Ø© ØªØ³ÙˆÙŠÙ‚ÙŠØ© Ù„Ù…Ø´Ø±ÙˆØ¹ÙŠ Ø®Ù„Ø§Ù„ 7 Ø£ÙŠØ§Ù…",
    prompt: "Ø§ÙƒØªØ¨Ù„ÙŠ Ø®Ø·Ø© ØªØ³ÙˆÙŠÙ‚ÙŠØ© Ø¹Ù…Ù„ÙŠØ© ÙˆÙ…Ø®ØªØµØ±Ø© Ù„Ù…Ø´Ø±ÙˆØ¹ Ù†Ø§Ø´Ø¦ Ø®Ù„Ø§Ù„ 7 Ø£ÙŠØ§Ù… Ù„Ø¬Ø°Ø¨ Ø£ÙˆÙ„ 100 Ø²Ø¨ÙˆÙ†.",
  },
  {
    icon: "âœï¸",
    title: "Ù…Ø­ØªÙˆÙ‰ ØªÙŠÙƒ ØªÙˆÙƒ ÙˆØ±ÙŠÙ„Ø²",
    desc: "Ø£ÙÙƒØ§Ø± ÙÙŠØ¯ÙŠÙˆÙ‡Ø§Øª Ù‚ØµÙŠØ±Ø© ØªØ¬ÙŠØ¨ Ù…Ø´Ø§Ù‡Ø¯Ø§Øª Ø¹Ø§Ù„ÙŠØ©",
    prompt: "Ø§Ø¹Ø·ÙŠÙ†ÙŠ 5 Ø£ÙÙƒØ§Ø± ÙÙŠØ¯ÙŠÙˆÙ‡Ø§Øª Ù‚ØµÙŠØ±Ø© (Reels / TikTok) Ù…Ø¹ Ù‡ÙˆÙƒ Ù‚ÙˆÙŠ ÙÙŠ Ø£ÙˆÙ„ 3 Ø«ÙˆØ§Ù†Ù.",
  },
  {
    icon: "ðŸ’»",
    title: "Ø¨Ø±Ù…Ø¬Ø© ÙˆØ­Ù„ Ù…Ø´Ø§ÙƒÙ„",
    desc: "Ø§ÙƒØªØ¨ ÙƒÙˆØ¯ Ù†Ø¸ÙŠÙ Ø£Ùˆ Ø§Ø´Ø±Ø­ Ø®Ø·Ø£ Ø¨Ø±Ù…Ø¬ÙŠ",
    prompt: "Ø³Ø§Ø¹Ø¯Ù†ÙŠ ÙÙŠ ÙƒØªØ§Ø¨Ø© ÙƒÙˆØ¯ Ø§Ø­ØªØ±Ø§ÙÙŠ ÙˆØ§Ø´Ø±Ø­ Ù„ÙŠ Ø®Ø·ÙˆØ§ØªÙ‡ Ø¨Ø¨Ø³Ø§Ø·Ø©.",
  },
  {
    icon: "ðŸŒ",
    title: "ØªØ±Ø¬Ù…Ø© ÙˆØµÙŠØ§ØºØ© Ø§Ø­ØªØ±Ø§ÙÙŠØ©",
    desc: "ØªØ±Ø¬Ù… Ø£Ùˆ Ø­Ø³Ù‘Ù† ØµÙŠØ§ØºØ© Ø¥ÙŠÙ…ÙŠÙ„ ÙˆØ±Ø³Ø§Ù„Ø© Ø±Ø³Ù…ÙŠØ©",
    prompt: "Ø£Ø¹Ø¯ ØµÙŠØ§ØºØ© Ù‡Ø°Ø§ Ø§Ù„Ù†Øµ Ø¨Ø£Ø³Ù„ÙˆØ¨ Ø§Ø­ØªØ±Ø§ÙÙŠ ÙˆÙ…Ù‚Ù†Ø¹ Ø¨Ø§Ù„Ù„ØºØªÙŠÙ† Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© ÙˆØ§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©:",
  },
];

export default function Home() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const baseCheckoutUrl =
    "https://buy.polar.sh/polar_c_eeA8DtXamRC2bV6QUUDauOoXdBV1ufGMGTbV3UqI6O";
  const checkoutUrl = user
    ? `${baseCheckoutUrl}?customer_email=${encodeURIComponent(
        user.primaryEmailAddress?.emailAddress || ""
      )}&reference_id=${user.id}`
    : baseCheckoutUrl;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Ù…ØªØµÙØ­Ùƒ Ø§Ù„Ø­Ø§Ù„ÙŠ Ù„Ø§ ÙŠØ¯Ø¹Ù… Ø§Ù„ÙƒØªØ§Ø¨Ø© Ø¨Ø§Ù„ØµÙˆØªØŒ Ø¬Ø±Ø¨ Chrome Ø£Ùˆ Edge Ø£Ùˆ Safari.");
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

  const sendMessage = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if (!textToSend || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: textToSend },
    ];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          message: textToSend,
          prompt: textToSend,
        }),
      });

      const data = await res.json();
      const reply =
        data.reply ||
        data.message ||
        data.text ||
        data.response ||
        "Ø¹Ø°Ø±Ø§Ù‹ØŒ Ø­Ø¯Ø« Ø®Ø·Ø£ ÙÙŠ Ø§Ø³ØªÙ„Ø§Ù… Ø§Ù„Ø±Ø¯.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "ØªØ¹Ø°Ù‘Ø± Ø§Ù„Ø§ØªØµØ§Ù„ Ø¨Ø§Ù„Ø®Ø§Ø¯Ù… Ø­Ø§Ù„ÙŠØ§Ù‹ØŒ ÙŠØ±Ø¬Ù‰ Ø§Ù„Ù…Ø­Ø§ÙˆÙ„Ø© Ù…Ø±Ø© Ø£Ø®Ø±Ù‰.",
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
              <span>âš¡ ØªØ±Ù‚ÙŠØ© Ù„Ù€ PRO</span>
              <span className="bg-black/25 px-2 py-0.5 rounded-full text-[11px]">
                $7.99/Ø´Ù‡Ø±ÙŠØ§Ù‹
              </span>
            </a>

            
              <SignInButton mode="modal">
                <button className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition">
                  ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„
                </button>
              </SignInButton>
            

            
              <UserButton />
            
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-6 pb-36 relative z-10 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto py-8 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-cyan-300 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Ø°ÙƒØ§Ø¡ Ø§ØµØ·Ù†Ø§Ø¹ÙŠ ÙØ§Ø¦Ù‚ Ø§Ù„Ø³Ø±Ø¹Ø© Ø¨Ø§Ù„Ù„Ù‡Ø¬Ø© Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© ÙˆØ§Ù„Ø¥Ù†Ø¬Ù„ÙŠØ²ÙŠØ©</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight max-w-2xl mb-4">
              Ø£Ù†Ø¬Ø² Ø£Ø¹Ù…Ø§Ù„Ùƒ Ø¨Ø°ÙƒØ§Ø¡ Ù…Ø¹{" "}
              <span className="bg-gradient-to-l from-indigo-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent">
                Nexora AI
              </span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-8 leading-relaxed">
              Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ø£Ùˆ Ø§Ø¶ØºØ· Ø¹Ù„Ù‰ Ø²Ø± Ø§Ù„Ù…Ø§ÙŠÙƒ ÙˆØªØ­Ø¯Ø« Ø¨ØµÙˆØªÙƒ Ù…Ø¨Ø§Ø´Ø±Ø©. Ø§Ø­ØµÙ„ Ø¹Ù„Ù‰ Ù‚ÙˆØ©
              Ø§Ù„Ø°ÙƒØ§Ø¡ Ø§Ù„Ø§ØµØ·Ù†Ø§Ø¹ÙŠ Ø§Ù„ÙƒØ§Ù…Ù„Ø© Ø¨Ø³Ø¹Ø±{" "}
              <span className="text-white font-bold">$7.99 ÙÙ‚Ø·</span> Ø¨Ø¯Ù„Ø§Ù‹ Ù…Ù†
              $20 Ø´Ù‡Ø±ÙŠØ§Ù‹.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-3xl text-right mb-8">
              {QUICK_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(item.prompt)}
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
                  ðŸ’Ž Ø¨Ø§Ù‚Ø© Nexora PRO Ø§Ù„Ù…ÙØªÙˆØ­Ø© â€” ÙˆÙÙ‘Ø± Ø£ÙƒØ«Ø± Ù…Ù† 60%
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Ø±Ø³Ø§Ø¦Ù„ ØºÙŠØ± Ù…Ø­Ø¯ÙˆØ¯Ø© â€¢ ØªØ­Ø¯Ø« Ø¨Ø§Ù„Ù…Ø§ÙŠÙƒ â€¢ Ø£ÙˆÙ„ÙˆÙŠØ© Ø§Ù„Ø±Ø¯ Ø§Ù„ÙÙˆØ±ÙŠ
                </p>
              </div>
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 px-5 py-2.5 rounded-xl bg-white text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-indigo-100 transition"
              >
                Ø§Ø´ØªØ±Ùƒ Ø§Ù„Ø¢Ù† ($7.99) â†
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
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === "assistant" && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-end gap-4">
                      <button
                        onClick={() => speakText(msg.content)}
                        className="text-[11px] text-slate-400 hover:text-cyan-300 transition"
                      >
                        ðŸ”Š Ø§Ø³ØªÙ…Ø§Ø¹
                      </button>
                      <button
                        onClick={() => copyText(msg.content, idx)}
                        className="text-[11px] text-slate-400 hover:text-white transition"
                      >
                        {copiedIndex === idx ? "âœ… ØªÙ… Ø§Ù„Ù†Ø³Ø®" : "ðŸ“‹ Ù†Ø³Ø® Ø§Ù„Ø±Ø¯"}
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
                  <span>Nexora AI ÙŠÙƒØªØ¨ Ø§Ù„Ø±Ø¯...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#07090f] via-[#07090f]/95 to-transparent pt-6 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 bg-white/[0.07] border border-white/15 focus-within:border-indigo-400/60 rounded-2xl p-2 backdrop-blur-xl shadow-2xl"
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              title="ØªØ­Ø¯Ø« Ø¨Ø§Ù„Ù…Ø§ÙŠÙƒ"
              className={`p-3 rounded-xl transition flex items-center justify-center shrink-0 ${
                isListening
                  ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/40"
                  : "bg-white/10 hover:bg-white/20 text-slate-200"
              }`}
            >
              {isListening ? "â¹ï¸" : "ðŸŽ™ï¸"}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isListening
                  ? "Ø¬Ø§Ø±ÙŠ Ø§Ù„Ø§Ø³ØªÙ…Ø§Ø¹ Ù„ØµÙˆØªÙƒ... ØªÙƒÙ„Ù‘Ù… Ø§Ù„Ø¢Ù†"
                  : "Ø§ÙƒØªØ¨ Ø³Ø¤Ø§Ù„Ùƒ Ù‡Ù†Ø§ Ø£Ùˆ Ø§Ø¶ØºØ· Ø§Ù„Ù…Ø§ÙŠÙƒ Ù„Ù„ØªØ­Ø¯Ø«..."
              }
              className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-40 text-white font-bold text-sm transition shrink-0"
            >
              Ø¥Ø±Ø³Ø§Ù„
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
