"use client";

import React, { useState, useEffect } from "react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

const POLAR_CHECKOUT_URL =
  "https://sandbox-api.polar.sh/v1/checkout-links/polar_cl_MRU57ft8On70QdIfdMDV8jS2oYaNlTPBHfl8O2F5O1t/redirect";

type Agent = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  placeholder: string;
  quickPrompts: string[];
  color: string;
  isPro?: boolean;
};

const FREE_LIMIT = 5;

const AGENTS: Agent[] = [
  {
    id: "writing",
    title: "الكتابة والترجمة",
    subtitle: "صياغة رسائل رسمية، إيميلات، وترجمة احترافية",
    icon: "✍️",
    placeholder: "اكتب النص أو الفكرة اللي بدك تصيغها أو تترجمها...",
    quickPrompts: [
      "صيغ لي إيميل رسمي للتقديم على وظيفة",
      "ترجم هذا النص للإنجليزية بأسلوب احترافي",
      "اكتب رسالة اعتذار لعميل بأسلوب لبق",
    ],
    color: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
    isPro: false,
  },
  {
    id: "study",
    title: "الدراسة والتعلّم",
    subtitle: "تبسيط المفاهيم الصعبة، ملخصات، وخطط تعلم سريعة",
    icon: "🎓",
    placeholder: "شو الموضوع أو الدرس اللي حابب نفهمه ونبسطه؟",
    quickPrompts: [
      "اشرح لي الذكاء الاصطناعي كأني مبتدئ تماماً",
      "اعمل لي خطة تعلم البرمجة خلال 30 يوم",
      "لخّص لي هذه الفقرة في 5 نقاط رئيسية",
    ],
    color: "from-amber-500/20 to-orange-500/20 border-amber-500/30",
    isPro: false,
  },
  {
    id: "cooking",
    title: "الطبخ والوجبات",
    subtitle: "وصفات بالمكونات المتوفرة عندك وجدول وجبات أسبوعي",
    icon: "🍳",
    placeholder: "اكتب شو في مكونات عندك بالثلاجة أو شو حابب تطبخ...",
    quickPrompts: [
      "عندي صدور دجاج وبطاطا وكريمة، شو أطبخ؟",
      "اعمل لي جدول وجبات صحية وعالية البروتين لأسبوع",
      "بدي وصفة عشاء خفيفة وسريعة بأقل من 15 دقيقة",
    ],
    color: "from-rose-500/20 to-red-500/20 border-rose-500/30",
    isPro: false,
  },
  {
    id: "problems",
    title: "حل المشكلات اليومية",
    subtitle: "تشخيص المشاكل التقنية والمنزلية خطوة بخطوة",
    icon: "🛠️",
    placeholder: "اوصف المشكلة اللي بتواجهك بالتفصيل عشان نحلها سوا...",
    quickPrompts: [
      "الإنترنت بطيء في غرفة وحدة بالبيت، شو الحل؟",
      "السيارة بتتأخر بالتشغيل الصبح، شو أفحص أول؟",
      "كيف أنظم ملفات الكمبيوتر وأسرّع أداء الويندوز؟",
    ],
    color: "from-slate-500/20 to-zinc-500/20 border-slate-500/30",
    isPro: false,
  },
  {
    id: "budget",
    title: "المصاريف والميزانية",
    subtitle: "تخطيط الراتب، خطط ادخار، وضبط المصاريف الشهرية",
    icon: "💰",
    placeholder: "اكتب دخلك الشهري والتزاماتك الأساسية عشان نقسمها...",
    quickPrompts: [
      "قسّم لي راتب 700 دينار بقاعدة 50/30/20",
      "اعطيني خطة توفير 20% من دخلي بدون ضغط",
      "كيف أسيطر على مصاريف المطاعم والطلبات؟",
    ],
    color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30",
    isPro: true,
  },
  {
    id: "social",
    title: "محتوى السوشال ميديا",
    subtitle: "أفكار ريلز، سكريبتات يوتيوب، وكابشن يجيب تفاعل",
    icon: "📱",
    placeholder: "شو مجال صفحتك أو فكرة الفيديو اللي بدك تنشره؟",
    quickPrompts: [
      "اكتب لي سكريبت فيديو قصير (60 ثانية) عن التقنية",
      "اعطيني 10 أفكار محتوى تزيد التفاعل والمتابعين",
      "اكتب كابشن جذاب مع هاشتاقات لمنشور جديد",
    ],
    color: "from-pink-500/20 to-fuchsia-500/20 border-pink-500/30",
    isPro: true,
  },
  {
    id: "time",
    title: "تنظيم الوقت والمهام",
    subtitle: "جدولة يومك، ترتيب الأولويات، وتقسيم المشاريع",
    icon: "⏱️",
    placeholder: "احكيلي شو عندك مهام اليوم أو الأسبوع وكم ساعة فاضي...",
    quickPrompts: [
      "رتب لي جدول يومي يجمع بين الشغل والرياضة",
      "قسّم لي مشروع كبير لمهام صغيرة لمدة أسبوع",
      "كيف أرتب أولوياتي إذا عندي 5 مهام مستعجلة؟",
    ],
    color: "from-purple-500/20 to-indigo-500/20 border-purple-500/30",
    isPro: true,
  },
  {
    id: "travel",
    title: "السفر والمشتريات",
    subtitle: "برامج سياحية، قوائم تجهيز الشنطة، ومقارنة المشتريات",
    icon: "✈️",
    placeholder: "وين وجهتك وكم يوم رحلتك، أو شو الغرض اللي ناوي تشتريه؟",
    quickPrompts: [
      "اعمل لي برنامج سياحي اقتصادي لـ 5 أيام",
      "قائمة الأغراض الضرورية قبل السفر عشان ما أنسى شي",
      "شو أهم المواصفات اللي أفحصها قبل شراء لابتوب؟",
    ],
    color: "from-sky-500/20 to-blue-500/20 border-sky-500/30",
    isPro: true,
  },
];

function formatCleanResponse(rawText: string) {
  const lines = rawText.split("\n");

  return lines.map((line, index) => {
    const trimmed = line.trim();

    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      return <hr key={index} className="my-2 border-slate-700/70" />;
    }

    if (trimmed.startsWith("#")) {
      const cleanHeading = trimmed.replace(/^#+\s*/, "").replace(/\*\*/g, "");
      return (
        <div key={index} className="font-bold text-cyan-300 text-base mt-2 mb-1">
          {cleanHeading}
        </div>
      );
    }

    const isBullet = /^[\*\-]\s+/.test(trimmed);
    const contentWithoutBullet = isBullet
      ? trimmed.replace(/^[\*\-]\s+/, "")
      : line;

    const parts = contentWithoutBullet.split(/(\*\*.*?\*\*)/g);
    const renderedParts = parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i} className="font-bold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={i}>{part.replace(/\*/g, "")}</span>;
    });

    if (isBullet) {
      return (
        <div key={index} className="flex items-start gap-2 pr-1">
          <span className="text-cyan-400 mt-0.5">•</span>
          <span>{renderedParts}</span>
        </div>
      );
    }

    if (!trimmed) {
      return <div key={index} className="h-2" />;
    }

    return <div key={index}>{renderedParts}</div>;
  });
}

export default function Home() {
  const { isSignedIn, user, isLoaded } = useUser();

  const [selectedAgent, setSelectedAgent] = useState<Agent>(AGENTS[0]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; agentTitle?: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const [usedMessages, setUsedMessages] = useState<number>(0);
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [upgradeReason, setUpgradeReason] = useState<"agent" | "limit">("agent");

  const isProUser = Boolean(user?.publicMetadata?.isPro);

  const storageKey = user?.id
    ? `nexora_used_${user.id}`
    : "nexora_used_guest";

  useEffect(() => {
    if (!isLoaded) return;
    const savedCount = localStorage.getItem(storageKey);
    setUsedMessages(savedCount ? Number(savedCount) : 0);
  }, [isLoaded, storageKey]);

  const handleSelectAgent = (agent: Agent) => {
    if (agent.isPro && !isProUser) {
      setUpgradeReason("agent");
      setShowUpgradeModal(true);
      return;
    }
    setSelectedAgent(agent);
  };

  const handlePolarCheckout = () => {
    if (!user) return;
    const url = new URL(POLAR_CHECKOUT_URL);
    url.searchParams.set("reference_id", user.id);
    if (user.primaryEmailAddress?.emailAddress) {
      url.searchParams.set(
        "customer_email",
        user.primaryEmailAddress.emailAddress
      );
    }
    if (user.fullName) {
      url.searchParams.set("customer_name", user.fullName);
    }
    window.location.href = url.toString();
  };

  const handleSend = async (customText?: string) => {
    const promptText = (customText ?? input).trim();
    if (!promptText || isLoading) return;

    if (!isProUser && usedMessages >= FREE_LIMIT) {
      setUpgradeReason("limit");
      setShowUpgradeModal(true);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", text: promptText, agentTitle: selectedAgent.title },
    ]);
    setInput("");
    setIsLoading(true);

    if (!isProUser) {
      const nextCount = usedMessages + 1;
      setUsedMessages(nextCount);
      localStorage.setItem(storageKey, String(nextCount));
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          agentId: selectedAgent.id,
        }),
      });

      if (!res.body) throw new Error("No stream");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", agentTitle: selectedAgent.title, text: "" },
      ]);
      setIsLoading(false);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        fullText += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...updated[updated.length - 1],
            text: fullText,
          };
          return updated;
        });
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          agentTitle: selectedAgent.title,
          text: "تعذر الاتصال بالخادم، تأكد من الإنترنت وحاول مجدداً.",
        },
      ]);
      setIsLoading(false);
    }
  };

  const remainingFree = Math.max(0, FREE_LIMIT - usedMessages);

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#090d16] text-slate-100 font-sans selection:bg-cyan-500/30"
    >
      {/* الشريط العلوي */}
      <header className="border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-lg shadow-lg shadow-cyan-500/20">
              N
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">
                Nexora <span className="text-cyan-400">AI</span>
              </h1>
              <p className="text-xs text-slate-400">
                مساعدك الشخصي الذكي بنظام الوكلاء المتخصصين
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isProUser ? (
              <span className="text-xs bg-amber-500/15 text-amber-300 border border-amber-500/30 px-3 py-1.5 rounded-full font-bold">
                👑 عضوية PRO مفعّلة
              </span>
            ) : (
              <>
                <span className="text-xs bg-slate-800 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full">
                  الرصيد المجاني:{" "}
                  <strong className="text-cyan-400">
                    {remainingFree} / {FREE_LIMIT}
                  </strong>
                </span>
                <button
                  onClick={() => {
                    setUpgradeReason("agent");
                    setShowUpgradeModal(true);
                  }}
                  className="text-xs bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold px-3.5 py-1.5 rounded-full shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  ترقية إلى PRO 👑
                </button>
              </>
            )}

            {isLoaded && (
              <div>
                {isSignedIn ? (
                  <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-full">
                    <span className="text-xs text-slate-300 hidden sm:inline">
                      {user?.firstName || "حسابي"}
                    </span>
                    <UserButton />
                  </div>
                ) : (
                  <SignInButton mode="modal">
                    <button className="text-xs bg-white hover:bg-slate-200 text-slate-950 font-bold px-4 py-2 rounded-full transition-colors cursor-pointer">
                      دخول عبر Google
                    </button>
                  </SignInButton>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <section className="text-center space-y-3 max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            مساعد واحد لكل مهام حياتك،{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 to-blue-500">
              بدون ما تتنقل بين عشرات الأدوات
            </span>
          </h2>
          <p className="text-slate-400 text-sm sm:text-base">
            اختر الوكيل المتخصص بمهمتك الحالية، واحصل على خطة أو نتيجة جاهزة
            للتنفيذ فوراً.
          </p>
        </section>

        <section>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AGENTS.map((agent) => {
              const isSelected = selectedAgent.id === agent.id;
              const isLocked = agent.isPro && !isProUser;
              return (
                <button
                  key={agent.id}
                  onClick={() => handleSelectAgent(agent)}
                  className={`text-right p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-2 relative cursor-pointer ${
                    isSelected
                      ? `bg-gradient-to-br ${agent.color} ring-2 ring-cyan-400/60 scale-[1.01]`
                      : isLocked
                      ? "bg-slate-900/40 border-slate-800/80 hover:border-amber-500/40"
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{agent.icon}</span>
                    {isLocked ? (
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold px-2 py-0.5 rounded-full">
                        🔒 PRO
                      </span>
                    ) : isSelected ? (
                      <span className="text-[10px] bg-cyan-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                        نشط
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-400/80 font-medium">
                        مجاني
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {agent.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                      {agent.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{selectedAgent.icon}</span>
              <div>
                <h3 className="font-bold text-lg text-white">
                  وكيل {selectedAgent.title}
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedAgent.subtitle}
                </p>
              </div>
            </div>
            {messages.length > 0 && (
              <button
                onClick={() => setMessages([])}
                className="text-xs text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
              >
                مسح المحادثة
              </button>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-xs text-slate-400 font-medium">
              جرّب أوامر سريعة جاهزة:
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedAgent.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="text-xs bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 px-3 py-2 rounded-xl transition-colors text-right cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[220px] max-h-[420px] overflow-y-auto space-y-3 p-3 bg-[#090d16]/70 rounded-2xl border border-slate-800/80">
            {messages.length === 0 ? (
              <div className="h-[190px] flex flex-col items-center justify-center text-center text-slate-500 text-sm px-4">
                <p>
                  اكتب طلبك تحت أو اختر واحداً من الأوامر الجاهزة فوق ليبدأ{" "}
                  <span className="text-cyan-400 font-semibold">
                    وكيل {selectedAgent.title}
                  </span>{" "}
                  بمساعدتك.
                </p>
              </div>
            ) : (
              messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex flex-col max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-cyan-600 text-white self-start mr-auto whitespace-pre-line"
                      : "bg-slate-800/95 text-slate-100 border border-slate-700 self-end ml-auto space-y-1"
                  }`}
                >
                  {msg.agentTitle && (
                    <span className="text-[10px] opacity-75 mb-1.5 font-semibold block">
                      {msg.role === "user"
                        ? `أنت • ${msg.agentTitle}`
                        : `Nexora • ${msg.agentTitle}`}
                    </span>
                  )}
                  {msg.role === "assistant"
                    ? formatCleanResponse(msg.text)
                    : msg.text}
                </div>
              ))
            )}
            {isLoading && (
              <div className="text-xs text-cyan-400 animate-pulse px-2">
                جاري تجهيز الرد...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={selectedAgent.placeholder}
              className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="bg-gradient-to-l from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-bold px-6 py-3 rounded-xl text-sm transition-all cursor-pointer"
            >
              إرسال
            </button>
          </form>
        </section>
      </main>

      {/* نافذة الترقية إلى PRO */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-4 left-4 text-slate-400 hover:text-white text-sm cursor-pointer"
            >
              ✕
            </button>

            <div className="text-center space-y-2">
              <span className="inline-block text-3xl">👑</span>
              <h3 className="text-xl font-extrabold text-white">
                {upgradeReason === "limit"
                  ? "انتهى رصيدك المجاني اليومي!"
                  : "افتح جميع الوكلاء المتخصصين مع PRO"}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {upgradeReason === "limit"
                  ? "لقد استهلكت 5 رسائل مجانية. اشترك في باقة PRO للحصول على استخدام مفتوح وفتح جميع وكلاء الذكاء الاصطناعي."
                  : "هذا الوكيل مخصص لمشتركي باقة Nexora PRO. قم بالترقية الآن للاستفادة من جميع أدوات التخطيط المالي والسوشال ميديا والسفر."}
              </p>
            </div>

            <div className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-bold text-amber-300 text-sm block">
                    باقة Nexora PRO الشهرية
                  </span>
                  <span className="text-[10px] text-emerald-400">
                    عرض الإطلاق لفترة محدودة
                  </span>
                </div>
                <div className="text-left">
                  <span className="text-xs text-slate-500 line-through ml-1.5">
                    $12
                  </span>
                  <span className="text-2xl font-extrabold text-white">
                    $7.99
                  </span>
                  <span className="text-xs text-slate-400"> / شهرياً</span>
                </div>
              </div>

              <ul className="text-xs text-slate-300 space-y-2">
                <li>✅ فتح جميع الوكلاء الـ 8 المتخصصين فوراً</li>
                <li>✅ استخدام مفتوح (حتى 500 رسالة شهرياً)</li>
                <li>✅ حفظ اشتراكك على جميع أجهزتك عبر حساب Google</li>
                <li>✅ إلغاء الاشتراك في أي وقت بنقرة واحدة</li>
              </ul>
            </div>

            <div className="space-y-2">
              {!isSignedIn ? (
                <SignInButton mode="modal">
                  <button className="w-full bg-white hover:bg-slate-200 text-slate-950 font-extrabold py-3 rounded-xl text-sm transition-all cursor-pointer">
                    سجّل الدخول عبر Google أولاً للمتابعة
                  </button>
                </SignInButton>
              ) : (
                <button
                  onClick={handlePolarCheckout}
                  className="w-full bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold py-3 rounded-xl text-sm shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                >
                  اشترك الآن ($7.99) وافتح PRO لحسابك
                </button>
              )}
              <p className="text-[11px] text-center text-slate-500">
                دفع آمن ومشفّر عبر Polar • تفعيل فوري بعد الدفع
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}