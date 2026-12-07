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

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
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
              text: `Edit this image according to the following instruction while keeping the main subject natural and high quality: ${prompt}`,
            },
          ],
        },
      ],
    });

    const parts = response.candidates?.[0]?.content?.parts || [];
    let editedImageBase64 = "";
    let textReply = "";

    for (const part of parts) {
      if (part.inlineData?.data) {
        editedImageBase64 = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textReply += part.text;
      }
    }

    if (!editedImageBase64) {
      return NextResponse.json({
        reply:
          textReply ||
          "تم تحليل الصورة، لكن الموديل لم يُرجع صورة معدّلة. جرّب وصفاً أوضح للتعديل.",
      });
    }

    return NextResponse.json({
      image: editedImageBase64,
      reply: textReply || "تم تعديل الصورة بنجاح ✨",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `تعذّر تعديل الصورة: ${msg}` },
      { status: 500 }
    );
  }
}