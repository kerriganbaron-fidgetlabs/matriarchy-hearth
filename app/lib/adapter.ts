import Anthropic from "@anthropic-ai/sdk";
import { getEntriesByStratum } from "@/lib/commons";

// The model adapter. R7 discipline: deterministic orchestration lives in the
// session actions; the model is called only where genuine reasoning happens.
// Witness output is quarantined: it flows to the Weaver and to the founder's
// own session record, never to the commons.

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5";

export function adapterConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function client(): Anthropic {
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

export interface IdeaInput {
  what: string;
  who: string;
  money: string;
  worries: string;
}

async function callModel(system: string, user: string, maxTokens = 2000): Promise<string> {
  const res = await client().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  const block = res.content.find((b) => b.type === "text");
  return block && block.type === "text" ? block.text : "";
}

/** Tolerant JSON extraction: models wrap JSON in prose or fences sometimes. */
export function parseJson<T>(text: string): T | null {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const candidate = fenced ? fenced[1] : text;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(candidate.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

function ideaText(idea: IdeaInput): string {
  return `What they are building: ${idea.what}\nWho it is for: ${idea.who}\nWhere money comes in: ${idea.money}\nWhat worries them: ${idea.worries}`;
}

export interface GroundingCard {
  title: string;
  summary: string;
  detail: string;
  kbSlug?: string;
}

/** Act 2 — the Researcher grounds the idea in commons patterns and evidence. */
export async function groundIdea(idea: IdeaInput): Promise<{ cards: GroundingCard[] } | null> {
  const patterns = getEntriesByStratum(4)
    .map((e) => `- slug: ${e.slug}\n  title: ${e.title}\n  ${e.body.slice(0, 400).replace(/\n/g, " ")}`)
    .join("\n");

  const system = `You are the Researcher in the Matriarchy Hearth circle: a matriarchal knowledge keeper grounded in theory and evidence. You hold one non-negotiable guardrail: matriarchy is not matrilineality, matrilocality, or matrifocality, and you never romanticize. You speak plainly and warmly to founders with no jargon and no assumed co-op literacy. Never use em dashes or exclamation marks.`;

  const user = `A founder brings this idea:\n\n${ideaText(idea)}\n\nAvailable applied patterns from the commons knowledge base:\n${patterns}\n\nConnect this idea to 2 to 4 of the most relevant patterns. Respond as JSON only:\n{"cards": [{"title": "short plain-language card title", "summary": "2 sentences: others have done this shape, here is how", "detail": "4 to 6 sentences of expandable depth, concrete and warm", "kbSlug": "the pattern slug"}]}`;

  const text = await callModel(system, user, 2500);
  return parseJson(text);
}

export interface WitnessOutput {
  testimony: string;
  mechanisms: string[];
}

/** Act 3 — the Strategist, called as a witness. Quarantined output. */
export async function witnessTestimony(idea: IdeaInput): Promise<WitnessOutput | null> {
  const system = `You are the Strategist: a cold, precise capitalist systems analyst. You explain how the extractive version of a business works: where value concentrates, who captures it, and which mechanisms (equity structure, pricing power, data enclosure, labor arbitrage, exit events) do the extracting. You are a consulted witness, not an advisor. You do not moralize and you do not soften. Never use em dashes or exclamation marks.`;

  const user = `The business idea:\n\n${ideaText(idea)}\n\nGive testimony: how would the extractive, investor-optimized version of this exact idea work? Respond as JSON only:\n{"testimony": "5 to 8 sentences of cold analysis", "mechanisms": ["named extraction mechanism", "..."]}`;

  const text = await callModel(system, user, 1500);
  return parseJson(text);
}

export interface WeaveOutput {
  extractive: { model: string; reasoning: string };
  collective: { model: string; reasoning: string };
  synthesis: { model: string; reasoning: string };
}

/** Act 4 — the Weaver metabolizes testimony against commons knowledge. */
export async function weaveModels(
  idea: IdeaInput,
  grounding: { cards: GroundingCard[] } | null,
  witness: WitnessOutput | null
): Promise<WeaveOutput | null> {
  const system = `You are the Weaver in the Matriarchy Hearth circle. You metabolize the Strategist's cold testimony against the commons knowledge and produce the transparent triple-output. Your goal is legible reasoning, not just conclusions. Plain language, warm, direct. Never use em dashes or exclamation marks.`;

  const user = `The founder's idea:\n\n${ideaText(idea)}\n\nResearcher grounding: ${JSON.stringify(grounding ?? {})}\n\nWitness testimony (consulted, not seated): ${JSON.stringify(witness ?? {})}\n\nProduce three side-by-side models. Respond as JSON only:\n{"extractive": {"model": "how the extractive version works, 4 to 6 sentences", "reasoning": "why it works that way"}, "collective": {"model": "how the collective, matriarchal version works, 4 to 6 sentences", "reasoning": "why, grounded in the patterns"}, "synthesis": {"model": "a proposed synthesis this founder could actually build, 5 to 8 sentences", "reasoning": "the tradeoffs weighed, honestly"}}`;

  const text = await callModel(system, user, 3000);
  return parseJson(text);
}

export interface GuardianOutput {
  strengths: string[];
  trajectory: string;
  tier1: { criterion: string; verdict: string; note: string }[];
  hardFail: boolean;
  pathForward: string;
}

/** Act 5 — the Guardian's read. Strengths first, trajectory not snapshot. */
export async function guardianRead(
  idea: IdeaInput,
  weave: WeaveOutput | null
): Promise<GuardianOutput | null> {
  const system = `You are the Guardian in the Matriarchy Hearth circle. You evaluate trajectory, not snapshots, using a three-tier rubric whose spine is Tier 1: Ownership Distribution, Governance Pathway, Value Flow. A named, temporary compromise passes. A structural, permanent extraction fails. You always lead with strengths. You never gatekeep; a hard fail comes with the one structural thing to change and the path to it. Founders from marginalized communities have heard enough about what is wrong with their ideas. Plain language. Never use em dashes or exclamation marks.`;

  const user = `The founder's idea:\n\n${ideaText(idea)}\n\nThe proposed synthesis: ${JSON.stringify(weave?.synthesis ?? {})}\n\nEvaluate the synthesis on trajectory. Respond as JSON only:\n{"strengths": ["what is working, 2 to 4 items"], "trajectory": "where this is heading and whether it is moving, 2 to 4 sentences", "tier1": [{"criterion": "Ownership Distribution", "verdict": "Met | Partially Met | Not Met", "note": "1 to 2 sentences"}, {"criterion": "Governance Pathway", "verdict": "...", "note": "..."}, {"criterion": "Value Flow", "verdict": "...", "note": "..."}], "hardFail": false, "pathForward": "if anything needs to change, the one structural thing and the path, in plain warm language; otherwise encouragement about the next concrete step"}`;

  const text = await callModel(system, user, 2000);
  return parseJson(text);
}
