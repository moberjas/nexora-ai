import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: promptText,
    });

    return NextResponse.json({
      reply: response.text || "عذراً، لم أتمكن من توليد رد حالياً.",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { reply: `⚠️ حدث خطأ أثناء المعالجة: ${msg}` },
      { status: 500 }
    );
  }
}