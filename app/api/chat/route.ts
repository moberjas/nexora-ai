import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const AGENT_PROMPTS: Record<string, string> = {
  writing: "أنت خبير صياغة وترجمة احترافية. أجب بالعربية بوضوح واختصار عملي.",
  study: "أنت معلم خبير تبسّط المفاهيم الصعبة بخطوات واضحة وأمثلة مباشرة.",
  cooking: "أنت شيف محترف تقترح وصفات عملية وسريعة بالمكونات المتوفرة.",
  problems: "أنت خبير تقني وصيانة منزلية تشخّص المشاكل وتعطي حلولاً مرتبة خطوة بخطوة.",
  budget: "أنت مستشار مالي شخصي تساعد في تقسيم الراتب والادخار بواقعية.",
  social: "أنت خبير صناعة محتوى وسوشال ميديا تكتب سكريبتات وأفكاراً تجذب التفاعل.",
  time: "أنت خبير إنتاجية وتنظيم وقت ترتب المهام والأولويات بجدول عملي.",
  travel: "أنت مستشار سفر ومشتريات تقترح برامج اقتصادية ومقارنات ذكية.",
};

const MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return new Response("⚠️ مفتاح GEMINI_API_KEY غير مضاف في إعدادات Vercel.", {
        status: 500,
      });
    }

    const { message, agentId } = await req.json();
    const systemInstruction =
      AGENT_PROMPTS[agentId] || "أنت مساعد ذكي ومفيد. أجب باختصار ووضوح.";

    let streamResponse = null;
    let lastError = "";

    for (const modelName of MODELS) {
      try {
        streamResponse = await ai.models.generateContentStream({
          model: modelName,
          contents: [{ role: "user", parts: [{ text: message }] }],
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });
        break;
      } catch (err: unknown) {
        lastError = err instanceof Error ? err.message : String(err);
        continue;
      }
    }

    if (!streamResponse) {
      return new Response(
        `⚠️ تعذر الاتصال بالموديل حالياً (${lastError}).`,
        { status: 503 }
      );
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamResponse) {
            if (chunk.text) {
              controller.enqueue(encoder.encode(chunk.text));
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch {
    return new Response("حدث خطأ غير متوقع، حاول مرة أخرى.", { status: 500 });
  }
}