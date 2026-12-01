import { NextResponse } from "next/server";

const AGENT_INSTRUCTIONS: Record<string, string> = {
  writing: "أنت وكيل متخصص في الكتابة الاحترافية والترجمة وصياغة الرسائل والإيميلات بأسلوب بليغ ومنظم.",
  time: "أنت وكيل متخصص في تنظيم الوقت وإدارة المهام وبناء الجداول اليومية والأسبوعية العملية.",
  budget: "أنت مستشار مالي شخصي متخصص في تقسيم الرواتب، ضبط المصاريف، ووضع خطط ادخار واقعية.",
  study: "أنت معلم خبير متخصص في تبسيط المفاهيم المعقدة، تلخيص الدروس، وبناء خطط تعلم سريعة.",
  cooking: "أنت شيف وخبير تغذية تقترح وصفات لذيذة بالمكونات المتوفرة وتنظم جداول وجبات صحية.",
  social: "أنت صانع محتوى وخبير سوشال ميديا تكتب سكريبتات جذابة، أفكار ريلز، وكابشن يزيد التفاعل.",
  travel: "أنت مخطط رحلات ومستشار مشتريات ذكي تصمم برامج سياحية اقتصادية وتقارن المنتجات بدقة.",
  problems: "أنت خبير حل مشكلات تقنية ومنزلية ويومية تشخص المشكلة وتقدم خطوات حل واضحة ومرتبة.",
};

const MODELS = ["gemini-2.5-flash-lite", "gemini-3.8-flash"];

export async function POST(req: Request) {
  try {
    const { message, agentId } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { reply: "⚠️ مفتاح GEMINI_API_KEY غير مضاف في إعدادات Vercel." },
        { status: 500 }
      );
    }

    const systemPrompt =
      AGENT_INSTRUCTIONS[agentId] || "أنت مساعد شخصي ذكي ومفيد تجيب بالعربية بوضوح واحترافية.";

    let lastError = "";

    for (const model of MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: `${systemPrompt}\n\nطلب المستخدم:\n${message}` }],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "عذراً، لم أتمكن من توليد رد حالياً. حاول مرة أخرى.";
        return NextResponse.json({ reply });
      }

      lastError = data?.error?.message || `HTTP ${response.status}`;
    }

    return NextResponse.json({
      reply: `⚠️ السيرفرات مزدحمة حالياً، حاول مرة أخرى بعد ثوانٍ.\n(${lastError})`,
    });
  } catch (err) {
    return NextResponse.json(
      { reply: `⚠️ خطأ في السيرفر: ${err instanceof Error ? err.message : "غير معروف"}` },
      { status: 500 }
    );
  }
}