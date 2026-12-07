import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
];

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { reply: "⚠️ مفتاح GEMINI_API_KEY غير موجود في إعدادات Vercel." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const promptText = body.prompt || body.message || "";

    let lastError = "";

    for (const modelName of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: promptText,
        });

        if (response.text) {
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