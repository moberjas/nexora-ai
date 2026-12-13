import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VISION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
];

const CANDIDATE_TARGETS = [
  { provider: "nebius", model: "black-forest-labs/FLUX.1-schnell" },
  { provider: "together", model: "black-forest-labs/FLUX.1-schnell" },
  { provider: "nscale", model: "black-forest-labs/FLUX.1-schnell" },
  { provider: "nscale", model: "stabilityai/stable-diffusion-xl-base-1.0" },
  { provider: "fal-ai", model: "fal-ai/flux/schnell" },
  { provider: "replicate", model: "black-forest-labs/flux-schnell" },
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

    const errors: string[] = [];

    for (const target of CANDIDATE_TARGETS) {
      try {
        const url = `https://router.huggingface.co/${target.provider}/models/${target.model}`;
        const bodyPayload =
          target.provider === "fal-ai"
            ? { prompt: finalPrompt }
            : { inputs: finalPrompt };

        const hfResponse = await fetch(
          target.provider === "fal-ai"
            ? `https://router.huggingface.co/fal-ai/${target.model}`
            : url,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${process.env.HF_TOKEN}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(bodyPayload),
          }
        );

        if (!hfResponse.ok) {
          const errTxt = await hfResponse.text();
          errors.push(`${target.provider}: ${errTxt.slice(0, 90)}`);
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
        errors.push(
          `${target.provider}: ${err instanceof Error ? err.message : String(err)}`
        );
        continue;
      }
    }

    return NextResponse.json(
      { error: `تفاصيل المزوّدين: ${errors.join(" | ")}` },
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