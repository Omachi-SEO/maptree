/**
 * Live web research through the Perplexity Search API (connector gateway).
 * Falls back gracefully: callers treat null as "research unavailable".
 */

const GATEWAY_URL = "https://connector-gateway.lovable.dev/perplexity";

export interface ResearchResult {
  query: string;
  titles: string[];
}

export async function perplexitySearch(query: string, maxResults = 8): Promise<ResearchResult | null> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const perplexityKey = process.env["PERPLEXITY_API_KEY"];
  if (!lovableKey || !perplexityKey) return null;

  try {
    const response = await fetch(`${GATEWAY_URL}/search`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": perplexityKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query, max_results: Math.min(Math.max(maxResults, 1), 10) }),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      const body = await response.text();
      console.error(`Perplexity search failed [${response.status}]: ${body.slice(0, 400)}`);
      return null;
    }

    const data = (await response.json()) as { results?: Array<{ title?: string }> };
    const titles = (data.results ?? [])
      .map((result) => (typeof result.title === "string" ? result.title.trim() : ""))
      .filter((title) => title.length > 0)
      .slice(0, maxResults);
    return { query, titles };
  } catch (error) {
    console.error("Perplexity search request failed:", error);
    return null;
  }
}
