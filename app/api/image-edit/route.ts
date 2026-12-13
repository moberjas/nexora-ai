import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VISION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
];

const HF_IMAGE_ENDPOINTS = [
  {
    url: "https://router.huggingface.co/fal-ai/fal-ai/flux/schnell",
    body: (prompt: string) => ({ prompt }),
  },
  {
    url: "https://router.huggingface.co/wavespeed/api/v3/bytedance/seedream-v3",
    body: (prompt: string) => ({ prompt }),
  },
  {
    url: "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-3-medium-diffusers",
    body: (prompt: string) => ({ inputs: prompt }),
  },
  {
    url: "https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-dev",
    body: (prompt: string) => ({ inputs: prompt }),
  },
];

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير موجود." },
        { status: 500 }
      );
    }

    if (!process.env.HF_TOKEN) {
      return NextResponse.json(
        { error: "يرجى إضافة مفتاح HF_TOKEN في إعدادات Vercel." },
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

    let finalPrompt = "";
    let lastVisionError = "";

    for (const modelName of VISION_MODELS) {
      try {
        const visionResponse = await ai.models.generateContent({
          model: modelName,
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

        if (visionResponse.text) {
          finalPrompt = visionResponse.text.replace(/["\n\r]/g, " ").trim();
          break;
        }
      } catch (err: unknown) {
        lastVisionError = err instanceof Error ? err.message : String(err);
        continue;
      }
    }

    if (!finalPrompt) {
      return NextResponse.json(
        {
          error: `الخوادم مزدحمة حالياً، حاول مرة أخرى بعد ثوانٍ. (${lastVisionError})`,
        },
        { status: 503 }
      );
    }

    let lastImageError = "";

    for (const endpoint of HF_IMAGE_ENDPOINTS) {
      try {
        const hfResponse = await fetch(endpoint.url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(endpoint.body(finalPrompt)),
        });

        if (!hfResponse.ok) {
          lastImageError = await hfResponse.text();
          continue;
        }

        const contentType = hfResponse.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
          const jsonRes = await hfResponse.json();
          const imageUrl =
            jsonRes?.images?.[0]?.url ||
            jsonRes?.data?.outputs?.[0] ||
            jsonRes?.output?.[0] ||
            jsonRes?.url;

          if (imageUrl) {
            return NextResponse.json({
              image: imageUrl,
              reply: "تم تعديل وتلوين الصورة بنجاح ✨",
            });
          }
          lastImageError = JSON.stringify(jsonRes);
          continue;
        }

        const arrayBuffer = await hfResponse.arrayBuffer();
        const base64Result = Buffer.from(arrayBuffer).toString("base64");
        const outputDataUrl = `data:image/jpeg;base64,${base64Result}`;

        return NextResponse.json({
          image: outputDataUrl,
          reply: "تم تعديل وتلوين الصورة بنجاح ✨",
        });
      } catch (err: unknown) {
        lastImageError = err instanceof Error ? err.message : String(err);
        continue;
      }
    }

    return NextResponse.json(
      { error: `تعذّر توليد الصورة من المزوّدين: ${lastImageError}` },
      { status: 500 }
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `تعذّر معالجة الصورة حالياً: ${msg}` },
      { status: 500 }
    );
  }
}