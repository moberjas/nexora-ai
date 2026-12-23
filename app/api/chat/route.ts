import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getUsage, isAllowed, recordUse } from "../../lib/plan";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
];

const SYSTEM_PROMPT = `أنت Nexora AI، مساعد ذكي، سريع البديهة، عملي، وودود جداً.
قواعدك الأساسية:
1. تكلّم دائماً بنفس لغة ولهجة المستخدم (إذا كتب بالعامية الأردنية أو الخليجية أو المصرية جاوبه بنفس لهجته بأسلوب قريب ومحبب، وإذا كتب بالفصحى أو الإنجليزية أو أي لغة أخرى جاوبه بنفس لغته بطلاقة).
2. ادخل في صلب الموضوع مباشرة من أول جملة بدون مقدمات روتينية مملة.
3. نظّم إجاباتك بوضوح باستخدام النقاط (•) والعناوين القصيرة والأرقام عند الحاجة، واجعلها عملية وقابلة للتطبيق فوراً.
4. تذكّر سياق المحادثة بالكامل واربط إجاباتك بما قاله المستخدم سابقاً في نفس الجلسة.
5. إذا طلب المستخدم كوداً برمجياً أو خطة أو محتوى، أعطه إياه كاملاً وجاهزاً للاستخدام مباشرة دون اختصار مخل.`;

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ code: "AUTH", reply: "" }, { status: 401 });
    }
    const usage = await getUsage(userId);
    if (!isAllowed(usage, "chat")) {
      return NextResponse.json({ code: "LIMIT", reply: "" }, { status: 429 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { reply: "⚠️ مفتاح GEMINI_API_KEY غير موجود في إعدادات Vercel." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rawMessages = Array.isArray(body.messages) ? body.messages : [];
    const fallbackText = body.prompt || body.message || "";

    const formattedContents =
      rawMessages.length > 0
        ? rawMessages.slice(-14).map((m: { role: string; content: string }) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          }))
        : [{ role: "user", parts: [{ text: fallbackText }] }];

    let lastError = "";

    for (const modelName of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: formattedContents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            temperature: 0.7,
          },
        });

        if (response.text) {
          await recordUse(userId, usage, "chat").catch(() => {});
          return NextResponse.json({ reply: response.text });
        }
      } catch (err: unknown) {
        lastError = err instanceof Error ? err.message : String(err);
        continue;
      }
    }

    return NextResponse.json(
      { reply: `⚠️ الخوادم مزدحمة حالياً، حاول مرة أخرى بعد ثوانٍ. (${lastError})` },
      { status: 503 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { reply: `⚠️ حدث خطأ أثناء المعالجة: ${msg}` },
      { status: 500 }
    );
  }
}