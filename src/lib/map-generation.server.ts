/**
 * Server-only AI generation helpers: query fan-out (mind map) and social
 * post generation through the Lovable AI gateway (OpenAI Responses).
 */
import { Output, jsonSchema } from "ai";

import { createResponsesCall } from "./ai-gateway.server";
import { perplexitySearch, type ResearchResult } from "./research.server";
import { type MapNode, type MapTree } from "./map-schema";

const AI_MODEL = "openai/gpt-6-astra";
const GATEWAY_BASE_URL = "https://ai.gateway.lovable.dev/v1";

function requireApiKey(): string {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("The AI service is not configured yet.");
  return key;
}

/** Strict-compatible JSON schema for the generated fan-out clusters. */
const fanOutSchema = jsonSchema({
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

interface ParsedFanOut {
  clusters: Array<{
    label: string;
    note: string | null;
    questions: Array<{ label: string; note: string | null }>;
  }>;
}

function buildFanOutMessages(input: {
  idea: string;
  audience?: string | undefined;
  region?: string | undefined;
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
  parsed: ParsedFanOut,
  research: ResearchResult | null,
): MapTree {
  const researchTitles = (research?.titles ?? []).map(normalizeForMatch);

  const root: MapNode = {
    id: "root",
    label: idea,
    type: "root",
    children: parsed.clusters.slice(0, 6).map((cluster, clusterIndex) => {
      const clusterLabel = normalizeForMatch(cluster.label);
      const clusterDerivedFromResearch = researchTitles.some((title) => title === clusterLabel);
      const leaves: MapNode[] = cluster.questions.slice(0, 4).map((question, leafIndex) => {
        const meaningfulWords = question.label
          .toLowerCase()
          .split(/\s+/)
          .filter((word) => word.length > 4);
        const leafDerived =
          meaningfulWords.length > 0 &&
          researchTitles.some((title) => meaningfulWords.some((word) => title.includes(word)));
        const leaf: MapNode = {
          id: `leaf-${clusterIndex + 1}-${leafIndex + 1}`,
          label: question.label,
          type: "leaf",
          source: leafDerived ? "research" : "ai",
        };
        if (question.note) leaf.note = question.note;
        return leaf;
      });
      const clusterNode: MapNode = {
        id: `cluster-${clusterIndex + 1}`,
        label: cluster.label,
        type: "cluster",
        source: clusterDerivedFromResearch ? "research" : "ai",
        children: leaves,
      };
      if (cluster.note) clusterNode.note = cluster.note;
      return clusterNode;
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
  input: { idea: string; audience?: string | undefined; region?: string | undefined },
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

  let parsed: ParsedFanOut;
  try {
    parsed = (await result.output) as unknown as ParsedFanOut;
  } catch (error) {
    console.error("AI fan-out generation failed:", error);
    throw new Error("The AI mapper could not build this map. Please try again in a moment.");
  }

  return { tree: assembleTree(input.idea, parsed, research), researchUsed: Boolean(research) };
}


export interface PostRequest {
  idea: string;
  nodeLabel: string;
  nodeNote?: string | undefined;
  platform: string;
  format: string;
  audience?: string | undefined;
  region?: string | undefined;
}

const PLATFORM_GUIDES: Record<string, string> = {
  linkedin:
    "LinkedIn: For a standard post, write 3-6 short paragraphs, around 100-180 words. Open with a strong first line. Use short paragraphs, clear explanations and a useful takeaway. End with one natural question or prompt where appropriate. Use no more than 3 relevant hashtags. For carousels, aim for 15-35 words per slide.",

  instagram:
    "Instagram: Write captions of approximately 50-100 words. Put the main hook in the first line, use short, readable sentences, and include a natural call to action. Use 3-5 relevant hashtags where appropriate. For carousels, aim for 10-25 words per slide.",

  facebook:
    "Facebook: For a standard post, aim for 40-100 words. Start with an interesting or relatable opening, explain one clear point, and invite interaction where appropriate. Avoid unnecessary hashtags. For carousels, aim for 10-25 words per slide.",

  x:
    "X: For a standard post, stay within 270 characters, including spaces and punctuation, to leave room below the standard 280-character post limit. Make one point clearly and remove unnecessary words. Avoid hashtags unless essential. For threads, keep every individual post within 270 characters.",

  tiktok:
    "TikTok: Write captions of approximately 30-80 words. Lead with a compelling first line, keep the language conversational, and give viewers a reason to engage. Use 3-5 relevant hashtags where appropriate. For carousels, aim for 10-25 words per slide.",
};

const FORMAT_GUIDES: Record<string, string> = {
  carousel:
    "CAROUSEL: Create 5-8 numbered slides. Slide 1 must be a compelling cover or hook. Use the middle slides to develop the idea in a logical sequence, with one main point per slide. The final slide should provide a useful takeaway or call to action. Label each slide clearly. Return slide text only, not visual design instructions.",

  "long-form-post":
    "LONG-FORM POST: Create a detailed post of approximately 250-500 words, unless the selected platform requires a shorter limit. Use a strong opening, develop the idea through connected paragraphs, and finish with a useful conclusion. Do not add filler to reach the word count.",

  "short-form-post":
    "SHORT-FORM POST: Create one standalone post of approximately 30-80 words, unless the selected platform requires a shorter limit. Focus on one idea, open with a clear hook, and deliver the takeaway without unnecessary explanation.",

  thread:
    "THREAD: Create a connected sequence of 5-8 numbered posts. The first post should introduce the central idea and encourage readers to continue. Each following post should develop one point. End with a clear conclusion or takeaway. Respect the selected platform's character limit for every individual post. Separate each post clearly.",

  caption:
    "CAPTION: Write a caption to accompany an image, graphic, carousel or other visual content. Start with an engaging opening, add only the context needed to support the visual, and finish with a natural call to action where appropriate. Keep it concise and respect the selected platform's length guidance.",
};

export async function generatePostText(
  request: Request,
  input: PostRequest,
): Promise<string> {
  const apiKey = requireApiKey();

  const platformKey = input.platform.toLowerCase();
  const formatKey = input.format.toLowerCase();

  const guide =
    PLATFORM_GUIDES[platformKey] ??
    "Write concise, platform-appropriate social media content.";

  const formatGuide =
    FORMAT_GUIDES[formatKey] ??
    "Create the selected content format clearly and appropriately.";

  const instructions = [
    "You write social media content that directly addresses a specific angle of an idea.",
    guide,
    formatGuide,
    "Treat the primary working idea as the main subject of the post. The original seed idea is background context only. Do not let it replace or overshadow the selected working idea.",
    "Address the selected angle specifically. Do not write a generic post about the overall idea.",
    "Write in a natural, conversational voice. Use clear, familiar words instead of unnecessarily complex or inflated language.",
    "Do not use em dashes (—). Use commas, full stops or colons where needed.",
    "Avoid formulaic contrast structures such as 'It is not X, it is Y', 'This is not about X, it is about Y', or similar variations.",
    "Avoid generic AI-sounding openings, predictable motivational statements, exaggerated claims and repetitive sentence patterns.",
    "Do not force rhetorical questions, dramatic transitions or unnecessary conclusions.",
    "Never fabricate personal experiences, statistics, customer stories, quotes or claims you cannot support.",
    "Follow the selected platform's length and character limits. When platform limits conflict with format suggestions, platform limits take priority.",
    "Return only the finished content, ready to publish. Do not include explanations about your writing choices.",
  ].join(" ");

  const parts = [
  `Primary working idea: ${input.nodeLabel}`,
  `Original seed idea (background context only): ${input.idea}`,
  input.nodeNote ? `Additional context for the working idea: ${input.nodeNote}` : null,
  input.audience ? `Intended audience: ${input.audience}` : null,
  input.region ? `Region focus: ${input.region}` : null,
].filter(Boolean);

  const { result } = createResponsesCall(
    request,
    {
      baseURL: GATEWAY_BASE_URL,
      apiKey,
      model: AI_MODEL,
      reasoningEffort: "medium",
    },
    [{ role: "user", content: parts.join("\n") }],
    instructions,
  );

  try {
    const text = (await result.text).trim();
    if (!text) throw new Error("empty output");
    return text;
  } catch (error) {
    console.error("AI post generation failed:", error);
    throw new Error(
      "The AI writer could not draft this post. Please try again in a moment.",
    );
  }
}

