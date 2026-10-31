import { createOpenAI } from "@ai-sdk/openai";
import { streamText, type ModelMessage, type OutputInterface } from "ai";

const LOVABLE_AIG_RUN_ID_HEADER = "X-Lovable-AIG-Run-ID";

export function createLovableAiGatewayRunIdFetch(initialRunId?: string) {
  let runId = initialRunId?.trim() || undefined;
  return {
    getRunId: () => runId,
    fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (runId && !headers.has(LOVABLE_AIG_RUN_ID_HEADER)) {
        headers.set(LOVABLE_AIG_RUN_ID_HEADER, runId);
      }
      const response = await fetch(input, { ...init, headers });
      runId ??= response.headers.get(LOVABLE_AIG_RUN_ID_HEADER)?.trim() || undefined;
      return response;
    },
  };
}

export function getLovableAiGatewayRunId(request: Request) {
  return request.headers.get(LOVABLE_AIG_RUN_ID_HEADER)?.trim() || undefined;
}

interface ResponsesCallConfig {
  baseURL: string;
  apiKey: string;
  model: string;
  /** Reasoning effort: "low" for fast structural work, "medium" for writing. */
  reasoningEffort?: "low" | "medium" | "high";
  /** Structured output spec (Output.object etc.), when the call returns JSON. */
  output?: OutputInterface<unknown, unknown, never>;
}

/**
 * Create the OpenAI Responses provider against the Lovable AI gateway.
 * Created per request; the fetch wrapper stores a request-local run ID.
 * Streams every call; callers consume result.text or result.output server-side.
 */
export function createResponsesCall(
  request: Request,
  config: ResponsesCallConfig,
  messages: ModelMessage[],
  instructions?: string,
) {
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    headers: { "Lovable-API-Key": config.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const result = streamText({
    model: provider.responses(config.model),
    ...(instructions ? { instructions } : {}),
    messages,
    abortSignal: request.signal,
    ...(config.output ? { output: config.output } : {}),
    providerOptions: {
      openai: {
        store: false,
        forceReasoning: true,
        reasoningEffort: config.reasoningEffort ?? "low",
        reasoningSummary: "auto",
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  return { result, runIdFetch };
}
