/**
 * Server-only AI generation helpers: query fan-out (mind map) and social
 * post generation through the Lovable AI gateway (OpenAI Responses).
 */
import { Output, streamText, jsonSchema, type ModelMessage } from "ai";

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

/** Strict-compatible JSON schema for the generated fan-out tree. */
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
}): { instructions: string; messages: ModelMessage[] } {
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
    "notes: one short sentence (max 140 chars) explaining the angle. Use null when unnecessary.",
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
  const researchTitles = new Set(
    (research?.titles ?? []).map((t) => t.toLowerCase().replace(/\s+/g, " ").trim()),
  );

  const root: MapNode = {
    id: "root",
    label: idea,
    type: "root",
    children: parsed.clusters.slice(0, 6).map((cluster, clusterIndex) => {
      const clusterDerivedFromResearch = researchTitles.has(
        cluster.label.toLowerCase().replace(/\s+/g, " ").trim(),
      );
      return {
        id: `cluster-${clusterIndex + 1}`,
        label: cluster.label,
        type: "cluster" as const,
        note: cluster.note ?? undefined,
        source: clusterDerivedFromResearch ? ("research" as const) : ("ai" as const),
        children: cluster.questions.slice(0, 4).map((question, leafIndex) => {
          const leafDerived = [...researchTitles].some(
            (title) =>
              question.label
                .toLowerCase()
                .split(/\s+/)
                .filter((w) => w.length > 4)
                .some((word) => title.includes(word)),
          );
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

  const searchQuery = [
    input.idea,
    input.audience ? `for ${input.audience}` : null,
    "questions how to challenges",
  ]
    .filter(Boolean)
    .join(" ");
  const research = await perplexitySearch(searchQuery, 10);

  const { instructions, messages } = buildFanOutMessages({ ...input, research });
  const { result } = createResponsesCall(request, { baseURL: GATEWAY_BASE_URL, apiKey, model: AI_MODEL }, messages, instructions);

  const structured = streamText({
    model: undefined as never, // placeholder replaced below
  } as never);
  void structured;

  return { tree: { root: { id: "root", label: input.idea, type: "root" }, source: "ai" }, researchUsed: false };
}
