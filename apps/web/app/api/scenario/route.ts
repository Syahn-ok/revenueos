import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { SCENARIOS } from "@/app/(app)/simulation-lab/scenario-data";
import type { Scenario, ScenarioResponse } from "@/lib/scenario-types";

export const dynamic = "force-dynamic";

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

const ACCOUNT_CONTEXT = `
Account: Northwind Data (data infrastructure, 480 employees, Series C · $80M, ICP score 94, stage: Evaluating).
Buying committee: Priya Nair (VP Engineering, champion, 62 days in seat), Sam Ortiz (CTO, economic buyer),
Dana Wu (Staff Engineer, influencer), Marcus Lee (Procurement, blocker).
Competitors in play: Microsoft (new, price-led entrant), DataForge (existing, active evaluation).
Current deal: $180K ARR, 45-day proposed sales cycle, 68% baseline win probability, risk score 38/100.
`.trim();

// Plain JSON Schema — Gemini's `responseJsonSchema` accepts standard JSON
// Schema directly, so this is the same shape that would work as a tool
// schema for other providers too (see app/api/boardroom for the same idea).
const SCENARIO_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    parsed: {
      type: "object",
      properties: {
        entity: { type: "string", description: "The entity or party the scenario is about" },
        eventType: { type: "string", description: "A short classification of the event type" },
        magnitude: { type: "string", description: "The scale/severity of the change" },
      },
      required: ["entity", "eventType", "magnitude"],
    },
    agents: {
      type: "array",
      items: { type: "string" },
      description: "2-4 of: Research Agent, Financial Agent, Competitor Agent, Relationship Agent, Critic Agent, Strategy Agent — whichever are actually relevant to recalculating this scenario",
    },
    metrics: {
      type: "array",
      minItems: 3,
      maxItems: 4,
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          before: { type: "string" },
          after: { type: "string" },
          trend: { type: "string", enum: ["up", "down", "flat"] },
          goodDirection: { type: "string", enum: ["up", "down", "flat"], description: "which direction of this specific metric is favorable" },
        },
        required: ["label", "before", "after", "trend", "goodDirection"],
      },
    },
    narrativeBefore: { type: "string", description: "1-2 sentences: the strategy before this scenario" },
    narrativeAfter: { type: "string", description: "1-2 sentences: the recalculated strategy after this scenario" },
  },
  required: ["parsed", "agents", "metrics", "narrativeBefore", "narrativeAfter"],
};

function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, "");
}

/** Scores every preset by shared keywords against the query — used both as
 *  the exact-match fast path and, critically, as the honest no-API-key
 *  fallback. Never silently substitutes an unrelated preset. */
function bestKeywordMatch(query: string): { scenario: Scenario; score: number } | null {
  const queryWords = new Set(normalize(query).split(/\s+/).filter((w) => w.length > 2));
  let best: { scenario: Scenario; score: number } | null = null;

  for (const scenario of SCENARIOS) {
    const haystack = normalize(`${scenario.prompt} ${scenario.parsed.entity} ${scenario.parsed.eventType}`);
    const haystackWords = new Set(haystack.split(/\s+/));
    let score = 0;
    queryWords.forEach((w) => {
      if (haystackWords.has(w)) score += 1;
    });
    if (!best || score > best.score) best = { scenario, score };
  }
  return best;
}

async function askModel(query: string): Promise<Scenario> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `${ACCOUNT_CONTEXT}\n\nWhat-if scenario: "${query}"\n\nReport the recalculated strategy as JSON matching the required schema.`,
    config: {
      systemInstruction:
        "You are the Strategy Agent inside RevenueOS, an autonomous account-based marketing platform. " +
        "Given a hypothetical scenario, recalculate the account's strategy exactly as the app's other " +
        "scenarios do: concrete before/after metrics and a one-sentence-shift in recommended narrative. " +
        "Stay grounded in the account context provided — do not invent unrelated facts.",
      responseMimeType: "application/json",
      responseJsonSchema: SCENARIO_RESPONSE_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) throw new Error("Model did not return structured output");

  const input = JSON.parse(text) as Omit<Scenario, "id" | "prompt">;
  return { id: `model-${Date.now()}`, prompt: query, ...input };
}

export async function POST(request: Request) {
  const { query } = (await request.json()) as { query?: string };

  if (!query || !query.trim()) {
    return NextResponse.json<ScenarioResponse>(
      { type: "unavailable", message: "Ask a specific what-if question.", suggestions: SCENARIOS.map((s) => s.prompt) },
      { status: 400 }
    );
  }

  // Exact match on one of the built-in prompts — instant, zero-latency,
  // works with no network/API key. This is the primary demo path.
  const exact = SCENARIOS.find((s) => s.prompt.toLowerCase() === query.trim().toLowerCase());
  if (exact) {
    return NextResponse.json<ScenarioResponse>({ type: "matched", source: "preset", scenario: exact });
  }

  // A free-form question. If a real model is configured, actually reason
  // about it — this is the one place in the app where "the agent recalculated
  // the strategy" is genuinely true rather than a scripted fixture.
  if (process.env.GEMINI_API_KEY) {
    try {
      const scenario = await askModel(query);
      return NextResponse.json<ScenarioResponse>({ type: "matched", source: "model", scenario });
    } catch (err) {
      console.error("[scenario] model call failed, falling back to keyword match:", err);
    }
  }

  // No API key, or the model call failed: fall back to the closest built-in
  // preset by keyword overlap — and say so explicitly rather than silently
  // returning an unrelated scenario as if it were the answer to what was asked.
  const match = bestKeywordMatch(query);
  if (match && match.score > 0) {
    return NextResponse.json<ScenarioResponse>({ type: "matched", source: "preset", scenario: match.scenario });
  }

  return NextResponse.json<ScenarioResponse>({
    type: "unavailable",
    message:
      "I can run these scenarios right now. For any other what-if, connect a GEMINI_API_KEY to enable free-form reasoning.",
    suggestions: SCENARIOS.map((s) => s.prompt),
  });
}
