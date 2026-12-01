"use client";

import React, { useState } from "react";

type Agent = {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  placeholder: string;
  quickPrompts: string[];
  color: string;
};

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
  },
];

export default function Home() {
  const [selectedAgent, setSelectedAgent] = useState<Agent>(AGENTS[0]);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; agentTitle?: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (customText?: string) => {
    const promptText = (customText ?? input).trim();
    if (!promptText || isLoading) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: promptText, agentTitle: selectedAgent.title },
    ]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: promptText,
          agentId: selectedAgent.id,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          agentTitle: selectedAgent.title,
          text: data.reply,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          agentTitle: selectedAgent.title,
          text: "تعذر الاتصال بالخادم، تأكد من الإنترنت وحاول مجدداً.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#090d16] text-slate-100 font-sans selection:bg-cyan-500/30"
    >
      {/* الشريط العلوي */}
      <header className="border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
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

          <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 rounded-full">
            ● 8 وكلاء جاهزين للعمل
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* العنوان الترحيبي */}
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

        {/* شبكة الوكلاء المتخصصين */}
        <section>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {AGENTS.map((agent) => {
              const isSelected = selectedAgent.id === agent.id;
              return (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent)}
                  className={`text-right p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-2 ${
                    isSelected
                      ? `bg-gradient-to-br ${agent.color} ring-2 ring-cyan-400/60 scale-[1.01]`
                      : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{agent.icon}</span>
                    {isSelected && (
                      <span className="text-[10px] bg-cyan-500 text-slate-950 font-bold px-2 py-0.5 rounded-full">
                        نشط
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

        {/* مساحة العمل والمحادثة مع الوكيل المختار */}
        <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
          {/* رأس مساحة العمل */}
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
                className="text-xs text-slate-400 hover:text-rose-400 transition-colors"
              >
                مسح المحادثة
              </button>
            )}
          </div>

          {/* اقتراحات سريعة للوكيل */}
          <div className="space-y-2">
            <p className="text-xs text-slate-400 font-medium">
              جرّب أوامر سريعة جاهزة:
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedAgent.quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="text-xs bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 px-3 py-2 rounded-xl transition-colors text-right"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* سجل الرسائل */}
          <div className="min-h-[220px] max-h-[400px] overflow-y-auto space-y-3 p-3 bg-[#090d16]/70 rounded-2xl border border-slate-800/80">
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
                  className={`flex flex-col max-w-[85%] rounded-2xl p-3.5 text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === "user"
                      ? "bg-cyan-600 text-white self-start mr-auto"
                      : "bg-slate-800 text-slate-100 border border-slate-700 self-end ml-auto"
                  }`}
                >
                  {msg.agentTitle && (
                    <span className="text-[10px] opacity-75 mb-1 font-semibold">
                      {msg.role === "user"
                        ? `أنت • ${msg.agentTitle}`
                        : `Nexora • ${msg.agentTitle}`}
                    </span>
                  )}
                  {msg.text}
                </div>
              ))
            )}
            {isLoading && (
              <div className="text-xs text-cyan-400 animate-pulse px-2">
                جاري تجهيز الرد...
              </div>
            )}
          </div>

          {/* مربع الإدخال */}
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
    </div>
  );
}