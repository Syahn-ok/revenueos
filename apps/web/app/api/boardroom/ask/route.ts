import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const dynamic = "force-dynamic";

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
const SEAT_IDS = ["ceo", "research", "financial", "competitor", "critic", "factchecker"];

const ASK_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    speaker: { type: "string", enum: SEAT_IDS, description: "Whichever board seat is best placed to answer" },
    text: { type: "string", description: "1-3 sentences, in character, answering the question directly" },
  },
  required: ["speaker", "text"],
};

export async function POST(request: Request) {
  const { company, topic, question } = (await request.json()) as {
    company?: string;
    topic?: string;
    question?: string;
  };

  if (!question || !question.trim()) {
    return NextResponse.json({ ok: false, message: "Ask a specific question." }, { status: 400 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ ok: false, message: "Connect a GEMINI_API_KEY to let the board answer live questions." });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Board topic: "${topic}" (about ${company}). A guest at the meeting asks: "${question}"`,
      config: {
        systemInstruction:
          "You are RevenueOS's AI Boardroom, answering a live audience question mid-session. Reply as exactly one " +
          "board member — ceo, research, financial, competitor, critic, or factchecker — whichever role is most " +
          "relevant to the question. Stay grounded in the topic given, concise, and in character.",
        responseMimeType: "application/json",
        responseJsonSchema: ASK_RESPONSE_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Model did not return structured output");
    const parsed = JSON.parse(text) as { speaker: string; text: string };
    return NextResponse.json({ ok: true, speaker: parsed.speaker, text: parsed.text });
  } catch (err) {
    console.error("[boardroom/ask] model call failed:", err);
    return NextResponse.json({ ok: false, message: "The board couldn't answer that just now — try again." });
  }
}
