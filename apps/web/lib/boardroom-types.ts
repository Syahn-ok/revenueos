/** Shared shape between the Boardroom UI and its API route
 *  (app/api/boardroom) — a real model call and the offline fallback script
 *  are indistinguishable to the component that renders them. */
export type SeatId = "ceo" | "research" | "financial" | "competitor" | "critic" | "factchecker";

export type TurnType =
  | "opens"
  | "presents"
  | "argues"
  | "challenges"
  | "verifies"
  | "rebuts"
  | "concedes"
  | "decides";

export type Turn = {
  speaker: SeatId;
  type: TurnType;
  text: string;
};

export type CompanySummary = {
  name: string;
  domain: string;
  industry: string;
  employeeEstimate: string;
  techStack: string[];
  painPoints: string[];
  icpScore: number;
  confidence: number;
};

export type NewsSentiment = { headline: string; sentiment: "positive" | "neutral" | "negative" };

/** The Digital Twin's 12 dimensions — AI-synthesized analysis grounded in
 *  RealCompanyData, except `leadership[0]` and `technology`/`news`, which are
 *  the real, verified data itself (see app/api/boardroom/route.ts). */
export type DigitalTwinData = {
  leadership: { name: string; title: string; tenureMonths: number; change: string | null; verified?: boolean }[];
  hiringTrend: number[];
  hiringHeadline: string;
  fundingRounds: { round: string; amount: string; date: string }[];
  products: { name: string; category: string }[];
  news: { headline: string; sentiment: "positive" | "neutral" | "negative"; time: string }[];
  marketTrend: number[];
  marketHeadline: string;
  technology: string[];
  competitors: { name: string; threat: number }[];
  riskFactors: { label: string; weight: "Low" | "Medium" | "High" }[];
  riskScore: number;
  growthTrend: number[];
  growthHeadline: string;
  painPoints: { label: string; severity: "High" | "Medium" }[];
  intentTrend: number[];
  intentScore: number;
  buyingStage: string;
};

/** What pursuing THIS specific account might look like — AI-projected, not
 *  real analytics (RevenueOS has no real deployed customers to measure),
 *  but grounded in the account's real size/industry/revenue rather than
 *  generic portfolio-wide numbers. */
export type AccountProjection = {
  projectedDealSize: string;
  projectedCycleDays: number;
  replyProbability: number;
  meetingProbability: number;
  closeProbability: number;
  costPerMeetingEstimate: string;
  recommendedChannel: "Email" | "LinkedIn" | "Display Ads" | "Direct Mail";
  channelReasoning: string;
};

export type { RealCompanyData } from "@/app/api/boardroom/real-data";
import type { RealCompanyData } from "@/app/api/boardroom/real-data";

export type BoardroomResponse =
  | {
      type: "researched";
      source: "model";
      topic: string;
      summary: CompanySummary;
      turns: Turn[];
      real: RealCompanyData;
      newsSentiment?: NewsSentiment[];
      digitalTwin: DigitalTwinData;
      accountProjection: AccountProjection;
    }
  | { type: "unavailable"; message: string };
