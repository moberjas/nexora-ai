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

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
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

    if (!response.ok) {
      const errorDetail = data?.error?.message || JSON.stringify(data);
      return NextResponse.json({
        reply: `⚠️ خطأ من Google API (${response.status}):\n${errorDetail}`,
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "عذراً، لم أتمكن من توليد رد حالياً. حاول مرة أخرى.";

    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json(
      { reply: `⚠️ خطأ في السيرفر: ${err instanceof Error ? err.message : "غير معروف"}` },
      { status: 500 }
    );
  }
}