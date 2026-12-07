import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير موجود." },
        { status: 500 }
      );
    }

    const { imageBase64, mimeType, prompt } = await req.json();

    if (!imageBase64 || !prompt) {
      return NextResponse.json(
        { error: "يرجى إرفاق صورة وكتابة التعديل المطلوب." },
        { status: 400 }
      );
    }

    const visionResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                data: imageBase64,
                mimeType: mimeType || "image/jpeg",
              },
            },
            {
              text: `Look closely at this image. Describe every element, character, pose, and background, and apply this exact user modification: "${prompt}". Output ONLY a clean, vivid English image prompt under 45 words, no quotes or extra text.`,
            },
          ],
        },
      ],
    });

    const finalPrompt = (visionResponse.text || prompt)
      .replace(/["\n\r]/g, " ")
      .trim();

    const seed = Math.floor(Math.random() * 999999);
    const directImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      finalPrompt
    )}?width=1024&height=1024&nologo=true&seed=${seed}&model=flux`;

    return NextResponse.json({
      image: directImageUrl,
      reply: `تم تجهيز الصورة المعدّلة بنجاح ✨\n(${finalPrompt})`,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `تعذّر معالجة الصورة حالياً: ${msg}` },
      { status: 500 }
    );
  }
}