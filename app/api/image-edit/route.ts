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

    // 1. استخدام Gemini 2.5 Flash المجاني لتحليل الصورة ودمج التعديل المطلوب في وصف دقيق
    const visionResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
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
              text: `Analyze this image in detail (every object, pose, background, style, and composition), then apply this user edit instruction: "${prompt}". Write ONLY a single, vivid, detailed English image-generation prompt (max 60 words) describing the final edited/colored image. Do not include any intro, quotes, or explanations.`,
            },
          ],
        },
      ],
    });

    const finalPrompt = (visionResponse.text || prompt).trim();

    // 2. توليد الصورة المعدّلة عبر Pollinations المجاني وتحويلها لـ Base64
    const seed = Math.floor(Math.random() * 1000000);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      finalPrompt
    )}?width=1024&height=1024&nologo=true&seed=${seed}`;

    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      throw new Error("فشل توليد الصورة من الخادم المجاني، حاول مرة أخرى.");
    }

    const arrayBuffer = await imgRes.arrayBuffer();
    const base64Result = Buffer.from(arrayBuffer).toString("base64");
    const outputDataUrl = `data:image/jpeg;base64,${base64Result}`;

    return NextResponse.json({
      image: outputDataUrl,
      reply: "تم تعديل الصورة بنجاح ✨",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `تعذّر معالجة الصورة حالياً: ${msg}` },
      { status: 500 }
    );
  }
}