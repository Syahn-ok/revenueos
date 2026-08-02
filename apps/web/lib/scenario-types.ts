/** Shared shape between the Scenario Engine UI and its API route
 *  (app/api/scenario) so a real model call and the local fixture presets
 *  are indistinguishable to the component that renders them. */
export type Metric = {
  label: string;
  before: string;
  after: string;
  trend: "up" | "down" | "flat";
  /** Which direction counts as "better" for this specific metric — risk
   *  going up is bad, win-probability going up is good, so this can't be
   *  inferred from `trend` alone. */
  goodDirection: "up" | "down" | "flat";
};

export type Scenario = {
  id: string;
  prompt: string;
  parsed: { entity: string; eventType: string; magnitude: string };
  agents: string[];
  metrics: Metric[];
  narrativeBefore: string;
  narrativeAfter: string;
};

export type ScenarioResponse =
  | { type: "matched"; source: "preset" | "model"; scenario: Scenario }
  | { type: "unavailable"; message: string; suggestions: string[] };
