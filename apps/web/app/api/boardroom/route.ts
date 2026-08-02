import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type { BoardroomResponse } from "@/lib/boardroom-types";
import { fetchRealCompanyData } from "./real-data";

export const dynamic = "force-dynamic";

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

const SEAT_IDS = ["ceo", "research", "financial", "competitor", "critic", "factchecker"];
const TURN_TYPES = ["opens", "presents", "argues", "challenges", "verifies", "rebuts", "concedes", "decides"];

// Plain JSON Schema — Gemini's `responseJsonSchema` accepts standard JSON
// Schema directly (see app/api/scenario for the equivalent, provider-agnostic
// pattern).
const BOARDROOM_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    topic: { type: "string", description: "One line: the company and the decision the board is convening on" },
    summary: {
      type: "object",
      properties: {
        name: { type: "string" },
        domain: { type: "string" },
        industry: { type: "string" },
        employeeEstimate: { type: "string", description: "e.g. '~500 employees' — a reasonable estimate, say so if uncertain" },
        techStack: { type: "array", items: { type: "string" }, description: "3-6 plausible technologies this company likely uses" },
        painPoints: { type: "array", items: { type: "string" }, description: "2-3 plausible business pain points for this company" },
        icpScore: { type: "integer", minimum: 0, maximum: 100, description: "A fit score for a B2B revenue/marketing platform selling to this company" },
        confidence: {
          type: "integer",
          minimum: 0,
          maximum: 100,
          description:
            "How confident you are in this overall assessment — high when most claims are grounded in the verified " +
            "real data provided, low when you're mostly inferring from general knowledge of the industry",
        },
      },
      required: ["name", "domain", "industry", "employeeEstimate", "techStack", "painPoints", "icpScore", "confidence"],
    },
    newsSentiment: {
      type: "array",
      items: {
        type: "object",
        properties: {
          headline: { type: "string" },
          sentiment: { type: "string", enum: ["positive", "neutral", "negative"] },
        },
        required: ["headline", "sentiment"],
      },
      description: "Sentiment for each real news headline listed in the verified data above, same headlines, same order",
    },
    digitalTwin: {
      type: "object",
      properties: {
        leadership: {
          type: "array",
          minItems: 3,
          maxItems: 4,
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              title: { type: "string" },
              tenureMonths: { type: "integer", description: "Plausible months in role — small (1-6) if a recent hire" },
              change: { type: "string", description: "e.g. 'New hire · from a competitor', or empty string if none" },
            },
            required: ["name", "title", "tenureMonths", "change"],
          },
          description:
            "3-4 plausible leaders for this company. If a verified real CEO is given in the real data above, that " +
            "exact name and title MUST be the first entry, unmodified — never invent a different CEO.",
        },
        hiringTrend: {
          type: "array",
          minItems: 8,
          maxItems: 8,
          items: { type: "integer" },
          description: "8 sequential plausible points (oldest to newest) showing hiring momentum",
        },
        hiringHeadline: { type: "string" },
        fundingRounds: {
          type: "array",
          minItems: 2,
          maxItems: 4,
          items: {
            type: "object",
            properties: { round: { type: "string" }, amount: { type: "string" }, date: { type: "string" } },
            required: ["round", "amount", "date"],
          },
          description: "Plausible funding/milestone history — for a public company, use IPO/major milestones instead of VC rounds",
        },
        products: {
          type: "array",
          minItems: 2,
          maxItems: 4,
          items: {
            type: "object",
            properties: { name: { type: "string" }, category: { type: "string" } },
            required: ["name", "category"],
          },
        },
        marketTrend: { type: "array", minItems: 8, maxItems: 8, items: { type: "integer" } },
        marketHeadline: { type: "string" },
        competitors: {
          type: "array",
          minItems: 2,
          maxItems: 3,
          items: {
            type: "object",
            properties: { name: { type: "string" }, threat: { type: "integer", minimum: 0, maximum: 100 } },
            required: ["name", "threat"],
          },
        },
        riskFactors: {
          type: "array",
          minItems: 2,
          maxItems: 3,
          items: {
            type: "object",
            properties: { label: { type: "string" }, weight: { type: "string", enum: ["Low", "Medium", "High"] } },
            required: ["label", "weight"],
          },
        },
        riskScore: { type: "integer", minimum: 0, maximum: 100, description: "0 = very safe deal, 100 = very risky" },
        growthTrend: { type: "array", minItems: 8, maxItems: 8, items: { type: "integer" } },
        growthHeadline: { type: "string" },
        painPoints: {
          type: "array",
          minItems: 2,
          maxItems: 3,
          items: {
            type: "object",
            properties: { label: { type: "string" }, severity: { type: "string", enum: ["High", "Medium"] } },
            required: ["label", "severity"],
          },
        },
        intentTrend: {
          type: "array",
          minItems: 8,
          maxItems: 8,
          items: { type: "integer" },
          description: "8 points trending toward the summary's icpScore as the final value",
        },
        buyingStage: { type: "string", enum: ["Aware", "Evaluating", "Decision", "Customer"] },
      },
      required: [
        "leadership",
        "hiringTrend",
        "hiringHeadline",
        "fundingRounds",
        "products",
        "marketTrend",
        "marketHeadline",
        "competitors",
        "riskFactors",
        "riskScore",
        "growthTrend",
        "growthHeadline",
        "painPoints",
        "intentTrend",
        "buyingStage",
      ],
      description:
        "A full 12-dimension account intelligence twin. This is AI-synthesized analysis grounded in the real data " +
        "above, not independently verified fact — plausible and consistent, not fabricated with false precision.",
    },
    accountProjection: {
      type: "object",
      properties: {
        projectedDealSize: { type: "string", description: "Plausible ARR/deal-size estimate for selling to this specific account, e.g. '$85K ARR'" },
        projectedCycleDays: { type: "integer", description: "Plausible sales cycle length in days for this account" },
        replyProbability: { type: "integer", minimum: 0, maximum: 100 },
        meetingProbability: { type: "integer", minimum: 0, maximum: 100 },
        closeProbability: { type: "integer", minimum: 0, maximum: 100 },
        costPerMeetingEstimate: { type: "string", description: "e.g. '$180'" },
        recommendedChannel: { type: "string", enum: ["Email", "LinkedIn", "Display Ads", "Direct Mail"] },
        channelReasoning: { type: "string", description: "One sentence on why this channel fits this specific account" },
      },
      required: [
        "projectedDealSize",
        "projectedCycleDays",
        "replyProbability",
        "meetingProbability",
        "closeProbability",
        "costPerMeetingEstimate",
        "recommendedChannel",
        "channelReasoning",
      ],
      description:
        "A per-account sales-analytics projection — what pursuing THIS account specifically might look like. " +
        "AI-projected estimate, not real analytics (RevenueOS has no real deployed customers to measure), but " +
        "grounded in this account's real size/industry/revenue rather than generic numbers.",
    },
    turns: {
      type: "array",
      minItems: 7,
      maxItems: 11,
      items: {
        type: "object",
        properties: {
          speaker: { type: "string", enum: SEAT_IDS },
          type: { type: "string", enum: TURN_TYPES },
          text: { type: "string", description: "1-3 sentences, in character for the speaker's role" },
        },
        required: ["speaker", "type", "text"],
      },
      description:
        "A realistic board debate about whether/how to pursue this company as a sales target. Must include real back-and-forth: " +
        "research presents findings, competitor and financial argue positions, critic challenges an assumption, fact checker " +
        "verifies or flags a specific claim, someone rebuts or concedes, and the CEO (speaker: ceo, type: decides) closes with " +
        "a concrete final decision as the last turn.",
    },
  },
  required: ["topic", "summary", "turns", "digitalTwin", "accountProjection"],
};

/** Turns whatever real data actually resolved into plain-language grounding
 *  for the prompt — only mentions fields that came back, never pads with
 *  "unknown" placeholders. */
function describeRealData(real: Awaited<ReturnType<typeof fetchRealCompanyData>>) {
  const lines: string[] = [];
  if (real.extract) lines.push(`Verified summary (Wikipedia): "${real.extract}"`);
  if (real.employees) lines.push(`Verified employee count (Wikidata): ${real.employees}`);
  if (real.founded) lines.push(`Founded: ${real.founded}`);
  if (real.secRevenue) lines.push(`Verified annual revenue (SEC filing): ${real.secRevenue}`);
  if (real.marketCap) lines.push(`Market cap: ${real.marketCap}`);
  if (real.sector) lines.push(`Sector (stock market classification): ${real.sector}`);
  if (real.ceo) lines.push(`Verified current CEO (Wikidata): ${real.ceo.name} — use this exact name in digitalTwin.leadership[0]`);
  if (real.news.length) {
    lines.push(
      `Recent real news headlines (classify sentiment for each in newsSentiment, same order): ${real.news
        .slice(0, 5)
        .map((n) => `"${n.title}"`)
        .join("; ")}`
    );
  }
  return lines.length ? `\n\nVerified real data — treat all of this as ground truth, do not contradict it:\n${lines.join("\n")}` : "";
}

export async function POST(request: Request) {
  const { company } = (await request.json()) as { company?: string };

  if (!company || !company.trim()) {
    return NextResponse.json<BoardroomResponse>(
      { type: "unavailable", message: "Enter a company name or website first." },
      { status: 400 }
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json<BoardroomResponse>({
      type: "unavailable",
      message: "Connect a GEMINI_API_KEY to research real companies live — see the README.",
    });
  }

  try {
    const real = await fetchRealCompanyData(company);
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents:
        `Convene the board to evaluate this company as a target account: "${company}".` +
        describeRealData(real) +
        `\n\nReport the full session as JSON matching the required schema.`,
      config: {
        systemInstruction:
          "You are simulating RevenueOS's AI Boardroom: a company of specialized sales-intelligence agents " +
          "(Research, Financial, Competitor, Critic, Fact Checker, and a CEO who chairs and decides) convening " +
          "to evaluate a real company as a sales target. Ground every claim in what's plausibly and publicly " +
          "knowable about the named company — its actual industry, rough size, and likely tech/business context. " +
          "Verified real data, when provided, must be treated as ground truth and never contradicted — use it as the " +
          "spine of the debate rather than guessing around it. Where you're not certain, say so explicitly rather " +
          "than inventing false precision (e.g. the Fact Checker agent should flag any claim that's a reasonable " +
          "guess rather than a confirmed fact). Make the debate a real debate: the Critic must raise a genuine, " +
          "specific objection, and someone must concede or rebut it before the CEO's final decision. You also " +
          "produce digitalTwin: a 12-dimension account intelligence profile. Treat it as plausible analyst synthesis " +
          "grounded in the real data given, not as independently verified fact — internally consistent trends and " +
          "numbers, never contradicting a verified figure.",
        responseMimeType: "application/json",
        responseJsonSchema: BOARDROOM_RESPONSE_SCHEMA,
      },
    });

    const text = response.text;
    if (!text) throw new Error("Model did not return structured output");

    const input = JSON.parse(text) as Omit<Extract<BoardroomResponse, { type: "researched" }>, "type" | "source" | "real">;

    // Real, verified numbers always win over the model's own estimate.
    if (real.employees) input.summary.employeeEstimate = real.employees;

    // News and tech stack are reused from data already fetched/derived above —
    // no reason to ask the model to reinvent what's already real (news) or
    // already consistent elsewhere in the UI (tech stack).
    const leadership = [...input.digitalTwin.leadership];
    if (real.ceo && leadership[0]) leadership[0] = { ...leadership[0], name: real.ceo.name, title: real.ceo.title, verified: true };

    const digitalTwin = {
      ...input.digitalTwin,
      leadership,
      technology: input.summary.techStack,
      intentScore: input.summary.icpScore,
      news: real.news.slice(0, 3).map((n) => ({
        headline: n.title,
        sentiment: input.newsSentiment?.find((s) => s.headline === n.title)?.sentiment ?? "neutral",
        time: n.date ? new Date(n.date).toLocaleDateString() : "",
      })),
    };

    return NextResponse.json<BoardroomResponse>({ type: "researched", source: "model", real, ...input, digitalTwin });
  } catch (err) {
    console.error("[boardroom] model call failed:", err);
    return NextResponse.json<BoardroomResponse>({
      type: "unavailable",
      message: "The research call failed — try again in a moment.",
    });
  }
}
