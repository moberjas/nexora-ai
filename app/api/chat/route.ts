import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const AGENT_PROMPTS: Record<string, string> = {
  writing: "Ø£Ù†Øª Ø®Ø¨ÙŠØ± ØµÙŠØ§ØºØ© ÙˆØªØ±Ø¬Ù…Ø© Ø§Ø­ØªØ±Ø§ÙÙŠØ©. Ø£Ø¬Ø¨ Ø¨Ø§Ù„Ø¹Ø±Ø¨ÙŠØ© Ø¨ÙˆØ¶ÙˆØ­ ÙˆØ§Ø®ØªØµØ§Ø± Ø¹Ù…Ù„ÙŠ.",
  study: "Ø£Ù†Øª Ù…Ø¹Ù„Ù… Ø®Ø¨ÙŠØ± ØªØ¨Ø³Ù‘Ø· Ø§Ù„Ù…ÙØ§Ù‡ÙŠÙ… Ø§Ù„ØµØ¹Ø¨Ø© Ø¨Ø®Ø·ÙˆØ§Øª ÙˆØ§Ø¶Ø­Ø© ÙˆØ£Ù…Ø«Ù„Ø© Ù…Ø¨Ø§Ø´Ø±Ø©.",
  cooking: "Ø£Ù†Øª Ø´ÙŠÙ Ù…Ø­ØªØ±Ù ØªÙ‚ØªØ±Ø­ ÙˆØµÙØ§Øª Ø¹Ù…Ù„ÙŠØ© ÙˆØ³Ø±ÙŠØ¹Ø© Ø¨Ø§Ù„Ù…ÙƒÙˆÙ†Ø§Øª Ø§Ù„Ù…ØªÙˆÙØ±Ø©.",
  problems: "Ø£Ù†Øª Ø®Ø¨ÙŠØ± ØªÙ‚Ù†ÙŠ ÙˆØµÙŠØ§Ù†Ø© Ù…Ù†Ø²Ù„ÙŠØ© ØªØ´Ø®Ù‘Øµ Ø§Ù„Ù…Ø´Ø§ÙƒÙ„ ÙˆØªØ¹Ø·ÙŠ Ø­Ù„ÙˆÙ„Ø§Ù‹ Ù…Ø±ØªØ¨Ø© Ø®Ø·ÙˆØ© Ø¨Ø®Ø·ÙˆØ©.",
  budget: "Ø£Ù†Øª Ù…Ø³ØªØ´Ø§Ø± Ù…Ø§Ù„ÙŠ Ø´Ø®ØµÙŠ ØªØ³Ø§Ø¹Ø¯ ÙÙŠ ØªÙ‚Ø³ÙŠÙ… Ø§Ù„Ø±Ø§ØªØ¨ ÙˆØ§Ù„Ø§Ø¯Ø®Ø§Ø± Ø¨ÙˆØ§Ù‚Ø¹ÙŠØ©.",
  social: "Ø£Ù†Øª Ø®Ø¨ÙŠØ± ØµÙ†Ø§Ø¹Ø© Ù…Ø­ØªÙˆÙ‰ ÙˆØ³ÙˆØ´Ø§Ù„ Ù…ÙŠØ¯ÙŠØ§ ØªÙƒØªØ¨ Ø³ÙƒØ±ÙŠØ¨ØªØ§Øª ÙˆØ£ÙÙƒØ§Ø±Ø§Ù‹ ØªØ¬Ø°Ø¨ Ø§Ù„ØªÙØ§Ø¹Ù„.",
  time: "Ø£Ù†Øª Ø®Ø¨ÙŠØ± Ø¥Ù†ØªØ§Ø¬ÙŠØ© ÙˆØªÙ†Ø¸ÙŠÙ… ÙˆÙ‚Øª ØªØ±ØªØ¨ Ø§Ù„Ù…Ù‡Ø§Ù… ÙˆØ§Ù„Ø£ÙˆÙ„ÙˆÙŠØ§Øª Ø¨Ø¬Ø¯ÙˆÙ„ Ø¹Ù…Ù„ÙŠ.",
  travel: "Ø£Ù†Øª Ù…Ø³ØªØ´Ø§Ø± Ø³ÙØ± ÙˆÙ…Ø´ØªØ±ÙŠØ§Øª ØªÙ‚ØªØ±Ø­ Ø¨Ø±Ø§Ù…Ø¬ Ø§Ù‚ØªØµØ§Ø¯ÙŠØ© ÙˆÙ…Ù‚Ø§Ø±Ù†Ø§Øª Ø°ÙƒÙŠØ©.",
};

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash",
];

export async function POST(req: NextRequest) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return new Response("âš ï¸ Ù…ÙØªØ§Ø­ GEMINI_API_KEY ØºÙŠØ± Ù…ÙˆØ¬ÙˆØ¯ ÙÙŠ Vercel.", {
        status: 500,
      });
    }

    const { message, agentId } = await req.json();
    const systemInstruction =
      AGENT_PROMPTS[agentId] || "Ø£Ù†Øª Ù…Ø³Ø§Ø¹Ø¯ Ø°ÙƒÙŠ ÙˆÙ…ÙÙŠØ¯. Ø£Ø¬Ø¨ Ø¨Ø§Ø®ØªØµØ§Ø± ÙˆÙˆØ¶ÙˆØ­.";

    let streamResponse = null;
    const errors: string[] = [];

    for (const modelName of MODELS) {
      try {
        streamResponse = await ai.models.generateContentStream({
          model: modelName,
          contents: message,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        });
        break;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${modelName}: ${msg}`);
        continue;
      }
    }

    if (!streamResponse) {
      return new Response(
        `âš ï¸ ØªÙØ§ØµÙŠÙ„ Ø§Ù„Ø®Ø·Ø£ Ù…Ù† Ø§Ù„Ø³ÙŠØ±ÙØ±:\n${errors.join("\n")}`,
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
        } catch (streamErr: unknown) {
          const sMsg =
            streamErr instanceof Error ? streamErr.message : String(streamErr);
          controller.enqueue(encoder.encode(`\nâš ï¸ Ø®Ø·Ø£ Ø£Ø«Ù†Ø§Ø¡ Ø§Ù„Ø¨Ø«: ${sMsg}`));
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
  } catch (outerErr: unknown) {
    const oMsg =
      outerErr instanceof Error ? outerErr.message : String(outerErr);
    return new Response(`âš ï¸ Ø®Ø·Ø£ Ø¹Ø§Ù…: ${oMsg}`, { status: 500 });
  }
}
