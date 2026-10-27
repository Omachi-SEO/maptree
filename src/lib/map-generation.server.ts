/**
 * Server-only AI generation helpers: query fan-out (mind map) and social
 * post generation through the Lovable AI gateway (OpenAI Responses).
 */
import { Output, jsonSchema } from "ai";

import { createResponsesCall } from "./ai-gateway.server";
import { perplexitySearch, type ResearchResult } from "./research.server";
import { normalizeMapTree, type MapNode, type MapTree } from "./map-schema";

const AI_MODEL = "openai/gpt-6-astra";
const GATEWAY_BASE_URL = "https://ai.gateway.lovable.dev/v1";

function requireApiKey(): string {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("The AI service is not configured yet.");
  return key;
}

/** Strict-compatible JSON schema for the generated fan-out clusters. */
const fanOutSchema = jsonSchema<{
  clusters: Array<{
    label: string;
    note: string | null;
    questions: Array<{ label: string; note: string | null }>;
  }>;
}>({
  type: "object",
  properties: {
    clusters: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          note: { type: ["string", "null"] },
          questions: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                note: { type: ["string", "null"] },
              },
              required: ["label", "note"],
              additionalProperties: false,
            },
          },
        },
        required: ["label", "note", "questions"],
        additionalProperties: false,
      },
    },
  },
  required: ["clusters"],
  additionalProperties: false,
});

function buildFanOutMessages(input: {
  idea: string;
  audience?: string;
  region?: string;
  research: ResearchResult | null;
}): { instructions: string; messages: Parameters<typeof createResponsesCall>[2] } {
  const context = [
    `Original idea: ${input.idea}`,
    input.audience ? `Intended audience: ${input.audience}` : null,
    input.region ? `Region focus: ${input.region}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const researchBlock = input.research
    ? `\n\nWeb research found these related page titles (use them to ground wording where natural; do not invent that anything is "trending" or "frequently discussed"):\n${input.research.titles
        .map((title) => `- ${title}`)
        .join("\n")}`
    : "";

  const instructions = [
    "You are a content strategist who maps one idea into a tree of social content angles.",
    "From the idea below, produce 4 to 5 topic clusters, each with 2 to 3 specific sub-questions or content angles (leaves).",
    "Cluster labels: 2-5 words. Leaf labels: a question or specific angle, max 90 characters.",
    "note: one short sentence (max 140 chars) explaining the angle; use null when unnecessary.",
    "Vary the clusters across: practical how-to, common problems and mistakes, audience pain points, alternative or contrarian perspectives, and adjacent ideas worth exploring.",
    "Leaves must be specific to the idea, not generic rewrites of it.",
    "Write naturally for social media creators. Never fabricate statistics, trends, quotes, or personal stories.",
  ].join(" ");

  return {
    instructions,
    messages: [
      {
        role: "user",
        content: `${context}${researchBlock}\n\nProduce the JSON cluster map now.`,
      },
    ],
  };
}

function normalizeForMatch(value: string): string {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}

function assembleTree(
  idea: string,
  parsed: {
    clusters: Array<{
      label: string;
      note: string | null;
      questions: Array<{ label: string; note: string | null }>;
    }>;
  },
  research: ResearchResult | null,
): MapTree | null {
  const researchTitles = (research?.titles ?? []).map(normalizeForMatch);

  const root: MapNode = {
    id: "root",
    label: idea,
    type: "root",
    children: parsed.clusters.slice(0, 6).map((cluster, clusterIndex) => {
      const clusterLabel = normalizeForMatch(cluster.label);
      const clusterDerivedFromResearch = researchTitles.some((title) => title === clusterLabel);
      return {
        id: `cluster-${clusterIndex + 1}`,
        label: cluster.label,
        type: "cluster" as const,
        note: cluster.note ?? undefined,
        source: clusterDerivedFromResearch ? ("research" as const) : ("ai" as const),
        children: cluster.questions.slice(0, 4).map((question, leafIndex) => {
          const meaningfulWords = question.label
            .toLowerCase()
            .split(/\s+/)
            .filter((word) => word.length > 4);
          const leafDerived =
            meaningfulWords.length > 0 &&
            researchTitles.some((title) => meaningfulWords.some((word) => title.includes(word)));
          return {
            id: `leaf-${clusterIndex + 1}-${leafIndex + 1}`,
            label: question.label,
            type: "leaf" as const,
            note: question.note ?? undefined,
            source: leafDerived ? ("research" as const) : ("ai" as const),
          };
        }),
      };
    }),
  };

  const tree: MapTree = { root, source: research ? "research" : "ai" };
  if (!research) {
    tree.sourceNote =
      "Live web research was unavailable for this map, so every branch is an AI-generated suggestion.";
  }
  return tree;
}

export interface GeneratedMap {
  tree: MapTree;
  researchUsed: boolean;
}

export async function buildMapTree(
  request: Request,
  input: { idea: string; audience?: string; region?: string },
): Promise<GeneratedMap> {
  const apiKey = requireApiKey();

  const searchQuery = [input.idea, input.audience ? `for ${input.audience}` : null, "questions how to challenges"]
    .filter(Boolean)
    .join(" ");
  const research = await perplexitySearch(searchQuery, 10);

  const { instructions, messages } = buildFanOutMessages({ ...input, research });
  const { result } = createResponsesCall(
    request,
    {
      baseURL: GATEWAY_BASE_URL,
      apiKey,
      model: AI_MODEL,
      reasoningEffort: "low",
      output: Output.object({ schema: fanOutSchema, name: "content_fan_out" }),
    },
    messages,
    instructions,
  );

  let parsed: Awaited<ReturnType<typeof fanOutSchema.parseAsync>> | undefined;
  try {
    parsed = await result.output;
  } catch (error) {
    console.error("AI fan-out generation failed:", error);
    throw new Error("The AI mapper could not build this map. Please try again in a moment.");
  }

  const fallbackTree = normalizeMapTree({ root: { label: input.idea, children: parsed?.clusters ?? [] }, source: research ? "research" : "ai" });
  const assembled = parsed ? assembleTree(input.idea, parsed, research) : null;
  const tree = assembled ?? fallbackTree;
  if (!tree) {
    throw new Error("The AI mapper returned an unusable map. Please try again.");
  }
  return { tree, researchUsed: Boolean(research) };
}

export interface PostRequest {
  idea: string;
  nodeLabel: string;
  nodeNote?: string;
  platform: string;
  audience?: string;
  region?: string;
}

const PLATFORM_GUIDES: Record<string, string> = {
  linkedin:
    "LinkedIn post: 3-6 short paragraphs or a tight story-style flow, max ~180 words. A strong first line hook, line breaks between ideas, a clear takeaway, and one closing question or prompt. No hashtag spam (max 3, only if natural).",
  x: "X (Twitter) post: max 270 characters. One sharp idea, plain language, no hashtags unless essential.",
  instagram:
    "Instagram caption: up to ~90 words, conversational and warm, with a short call to action and 3-5 relevant hashtags at the end.",
};

export async function generatePostText(request: Request, input: PostRequest): Promise<string> {
  const apiKey = requireApiKey();
  const platformKey = input.platform.toLowerCase();
  const guide = PLATFORM_GUIDES[platformKey] ?? "Social media post: concise, conversational, with one clear takeaway.";

  const instructions = [
    "You write social media posts that directly address a specific angle of an idea.",
    guide,
    "Address the given angle specifically — do not write a generic post about the overall idea.",
    "Write in a natural, conversational voice suitable for the platform.",
    "Never fabricate personal experiences, statistics, customer stories, quotes, or claims you cannot support.",
    "Return only the post text, ready to publish.",
  ].join(" ");

  const parts = [
    `Original idea: ${input.idea}`,
    input.audience ? `Intended audience: ${input.audience}` : null,
    input.region ? `Region focus: ${input.region}` : null,
    `Angle to address: ${input.nodeLabel}`,
    input.nodeNote ? `Angle note: ${input.nodeNote}` : null,
  ].filter(Boolean);

  const { result } = createResponsesCall(
    request,
    { baseURL: GATEWAY_BASE_URL, apiKey, model: AI_MODEL, reasoningEffort: "medium" },
    [{ role: "user", content: parts.join("\n") }],
    instructions,
  );

  try {
    const text = (await result.text).trim();
    if (!text) throw new Error("empty output");
    return text;
  } catch (error) {
    console.error("AI post generation failed:", error);
    throw new Error("The AI writer could not draft this post. Please try again in a moment.");
  }
}
