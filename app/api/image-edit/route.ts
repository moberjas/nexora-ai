import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getUsage, isAllowed, recordUse } from "../../lib/plan";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VISION_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
  "gemini-2.5-flash-lite",
];

const CF_MODELS = [
  "@cf/black-forest-labs/flux-1-schnell",
  "@cf/stabilityai/stable-diffusion-xl-base-1.0",
];

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ code: "AUTH", error: "" }, { status: 401 });
    }
    const usage = await getUsage(userId);
    if (!isAllowed(usage, "image")) {
      return NextResponse.json({ code: "LIMIT", error: "" }, { status: 429 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير موجود." },
        { status: 500 }
      );
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return NextResponse.json(
        {
          error:
            "يرجى إضافة CLOUDFLARE_ACCOUNT_ID و CLOUDFLARE_API_TOKEN في إعدادات Vercel.",
        },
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
                  text: `Look closely at this image. Describe the exact subject, character, pose, and scene, and apply this user instruction: "${prompt}". If the image is black-and-white line art and the user asks to color it, describe a FULLY COLORED, vibrant, richly shaded 2D/3D digital illustration with bright colors for every element and background (never black and white or uncolored sketch). Output ONLY a vivid English image prompt under 50 words, no quotes.`,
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

    let lastCfError = "";

    for (const cfModel of CF_MODELS) {
      try {
        const cfResponse = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt: finalPrompt }),
          }
        );

        if (!cfResponse.ok) {
          lastCfError = await cfResponse.text();
          continue;
        }

        const contentType = cfResponse.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
          const jsonRes = await cfResponse.json();
          const b64 = jsonRes?.result?.image;
          if (b64) {
            await recordUse(userId, usage, "image").catch(() => {});
            return NextResponse.json({
              image: `data:image/jpeg;base64,${b64}`,
              reply: "تم تعديل وتلوين الصورة بنجاح ✨",
            });
          }
          lastCfError = JSON.stringify(jsonRes);
          continue;
        }

        const arrayBuffer = await cfResponse.arrayBuffer();
        const base64Result = Buffer.from(arrayBuffer).toString("base64");

        await recordUse(userId, usage, "image").catch(() => {});
        return NextResponse.json({
          image: `data:image/png;base64,${base64Result}`,
          reply: "تم تعديل وتلوين الصورة بنجاح ✨",
        });
      } catch (err: unknown) {
        lastCfError = err instanceof Error ? err.message : String(err);
        continue;
      }
    }

    return NextResponse.json(
      { error: `تعذّر توليد الصورة من Cloudflare: ${lastCfError}` },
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