/**
 * Server-only Buffer integration helpers.
 *
 * OAuth: Authorization Code flow with PKCE (Buffer requires PKCE).
 *   authorize: https://auth.buffer.com/auth
 *   token:     https://auth.buffer.com/token
 * API:       GraphQL at https://api.buffer.com, Bearer token.
 */

export const BUFFER_AUTHORIZE_URL = "https://auth.buffer.com/auth";
export const BUFFER_TOKEN_URL = "https://auth.buffer.com/token";
export const BUFFER_API_URL = "https://api.buffer.com";

// Minimum permissions to save generated drafts and ideas into Buffer.
export const BUFFER_SCOPES = "posts:write ideas:write account:read offline_access";

export interface BufferClientConfig {
  clientId: string;
  /** Public clients have no secret; confidential clients (if ever used) do. */
  clientSecret: string | null;
}

// Public client: Buffer apps registered as "Public client (no client secret)"
// authenticate with the PKCE code_verifier alone.
export function bufferClientConfig(): BufferClientConfig | null {
  const clientId = process.env["BUFFER_CLIENT_ID"];
  if (!clientId) return null;
  const clientSecret = process.env["BUFFER_CLIENT_SECRET"] || null;
  return { clientId, clientSecret };
}

function base64url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function randomToken(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}

export async function pkcePair(): Promise<{ verifier: string; challenge: string }> {
  const verifier = randomToken(32);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return { verifier, challenge: base64url(new Uint8Array(digest)) };
}

export interface BufferTokens {
  accessToken: string;
  refreshToken: string | null;
  expiresIn: number | null;
}

export async function exchangeCodeForTokens(
  config: BufferClientConfig,
  code: string,
  redirectUri: string,
  codeVerifier: string,
): Promise<BufferTokens> {
  const body = new URLSearchParams({
    client_id: config.clientId,
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });
  // Public clients must NOT send a client_secret (PKCE alone authenticates them).
  if (config.clientSecret) body.set("client_secret", config.clientSecret);
  const response = await fetch(BUFFER_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Buffer token exchange failed [${response.status}]: ${text.slice(0, 300)}`);
  }
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) throw new Error("Buffer token exchange returned no access token.");
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? null,
    expiresIn: typeof data.expires_in === "number" ? data.expires_in : null,
  };
}

/** Exchange a refresh token for a fresh access token (offline_access scope). */
export async function refreshAccessToken(
  config: BufferClientConfig,
  refreshToken: string,
): Promise<BufferTokens> {
  const body = new URLSearchParams({
    client_id: config.clientId,
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
  if (config.clientSecret) body.set("client_secret", config.clientSecret);
  const response = await fetch(BUFFER_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Buffer token refresh failed [${response.status}]: ${text.slice(0, 300)}`);
  }
  const data = (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) throw new Error("Buffer token refresh returned no access token.");
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token ?? refreshToken,
    expiresIn: typeof data.expires_in === "number" ? data.expires_in : null,
  };
}

export interface BufferChannel {
  id: string;
  name: string;
  service: string;
}

export async function bufferGraphql<T>(
  accessToken: string,
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(BUFFER_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ query, ...(variables ? { variables } : {}) }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Buffer API request failed [${response.status}]: ${text.slice(0, 300)}`);
  }
  const payload = (await response.json()) as {
    data?: T;
    errors?: Array<{ message?: string }>;
  };
  if (payload.errors?.length) {
    const message = payload.errors.map((e) => e.message ?? "unknown error").join("; ");
    throw new Error(`Buffer API error: ${message.slice(0, 300)}`);
  }
  return payload.data as T;
}

export async function fetchOrganizations(accessToken: string): Promise<Array<{ id: string }>> {
  const data = await bufferGraphql<{
    account: { organizations: Array<{ id: string }> } | null;
  }>(accessToken, "query GetOrganizations { account { organizations { id } } }");
  return data.account?.organizations ?? [];
}

export async function fetchChannels(
  accessToken: string,
  organizationId: string,
): Promise<BufferChannel[]> {
  const data = await bufferGraphql<{
    channels: BufferChannel[] | null;
  }>(
    accessToken,
    `query GetChannels($organizationId: OrganizationId!) {
  channels(input: { organizationId: $organizationId }) {
    id
    name
    service
  }
}`,
    { organizationId },
  );
  return data.channels ?? [];
}

export interface BufferDraftResult {
  id: string | null;
  error: string | null;
}

/** Save a post as a draft on one channel (Buffer keeps scheduling/publishing). */
export async function createBufferDraft(
  accessToken: string,
  channelId: string,
  text: string,
): Promise<BufferDraftResult> {
  const data = await bufferGraphql<{
    createPost: { post: { id: string } | null; message?: string } | null;
  }>(
    accessToken,
    `mutation SaveDraftPost($channelId: ChannelId!, $text: String) {
  createPost(input: { channelId: $channelId, text: $text, schedulingType: automatic, mode: addToQueue, saveToDraft: true }) {
    ... on PostActionSuccess {
      post { id }
    }
    ... on MutationError {
      message
    }
  }
}`,
    { channelId, text },
  );
  const result = data.createPost;
  if (result?.post) return { id: result.post.id, error: null };
  return { id: null, error: result?.message ?? "Buffer rejected the draft without a reason." };
}

export interface BufferIdeaResult {
  id: string | null;
  error: string | null;
}

/** Save content as a Buffer Idea (unassigned to a channel). */
export async function createBufferIdea(
  accessToken: string,
  organizationId: string,
  text: string,
): Promise<BufferIdeaResult> {
  const data = await bufferGraphql<{
    createIdea: {
  id?: string;
  idea?: { id: string } | null;
  message?: string;
} | null;
  }>(
    accessToken,
    `mutation SaveIdea($organizationId: ID!, $text: String) {
  createIdea(input: { organizationId: $organizationId, content: { text: $text, aiAssisted: true } }) {
    ... on Idea {
  id
}
... on IdeaResponse {
  idea { id }
}
    ... on LimitReachedError { message }
    ... on UnauthorizedError { message }
    ... on UnexpectedError { message }
  }
}`,
    { organizationId, text },
  );
  const result = data.createIdea;
  const ideaId = result?.id ?? result?.idea?.id;
if (ideaId) return { id: ideaId, error: null };
  return { id: null, error: result?.message ?? "Buffer rejected the idea without a reason." };
}
