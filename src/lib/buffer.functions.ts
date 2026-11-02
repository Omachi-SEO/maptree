import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/start-server-core";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import {
  BUFFER_API_URL,
  BUFFER_AUTHORIZE_URL,
  BUFFER_SCOPES,
  bufferClientConfig,
  pkcePair,
  randomToken,
  refreshAccessToken,
  fetchOrganizations,
  fetchChannels,
  createBufferDraft,
  createBufferIdea,
} from "./buffer.server";

interface BufferChannel {
  id: string;
  name: string;
  service: string;
}

interface BufferConnectionInfo {
  connected: boolean;
  channels: BufferChannel[];
  organizationId: string | null;
}

async function readConnection(userId: string): Promise<BufferConnectionInfo> {
  // Token storage is privileged: buffer_connections has no client grants.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("buffer_connections")
    .select("access_token, refresh_token, expires_at, channels, organization_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return { connected: false, channels: [], organizationId: null };

  const asChannels = (): BufferChannel[] =>
    Array.isArray(data.channels) ? (data.channels as unknown as BufferChannel[]) : [];

  // Access tokens are short-lived; renew via the refresh token when due.
  const expiresAt = data.expires_at ? new Date(data.expires_at).getTime() : null;
  const dueForRefresh = expiresAt !== null && expiresAt - Date.now() < 60_000;
  if (dueForRefresh) {
    const config = bufferClientConfig();
    if (config && data.refresh_token) {
      try {
        const tokens = await refreshAccessToken(config, data.refresh_token);
        await supabaseAdmin
          .from("buffer_connections")
          .update({
            access_token: tokens.accessToken,
            refresh_token: tokens.refreshToken,
            expires_at: tokens.expiresIn
              ? new Date(Date.now() + tokens.expiresIn * 1000).toISOString()
              : null,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId);
        return { connected: true, channels: asChannels(), organizationId: data.organization_id ?? null };
      } catch (error) {
        console.error("Refreshing Buffer access token failed:", error);
        // The token cannot be renewed: drop the stale connection so the UI
        // shows Connect again and the user can re-authorise.
        await supabaseAdmin.from("buffer_connections").delete().eq("user_id", userId);
        return { connected: false, channels: [], organizationId: null };
      }
    }
    // Expired and nothing to renew it with.
    await supabaseAdmin.from("buffer_connections").delete().eq("user_id", userId);
    return { connected: false, channels: [], organizationId: null };
  }

  return { connected: true, channels: asChannels(), organizationId: data.organization_id ?? null };
}

export const bufferStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const configured = bufferClientConfig() !== null;
    const connection = await readConnection(context.userId);
    return { configured, ...connection };
  });

export const startBufferConnect = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const config = bufferClientConfig();
    if (!config) {
      return {
        configured: false as const,
        authorizeUrl: null,
        missing: "Buffer developer app credentials are not configured for this tool yet.",
      };
    }
    const { verifier, challenge } = await pkcePair();
    const state = randomToken(24);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const request = getRequest();
    const origin = new URL(request.url).origin;
    const { error } = await supabaseAdmin
      .from("buffer_oauth_states")
      .insert({ state, user_id: context.userId, code_verifier: verifier });
    if (error) {
      console.error("Storing Buffer OAuth state failed:", error);
      throw new Error("Could not start the Buffer connection. Please try again.");
    }
    // redirect_uri must exactly match a URI registered in the Buffer developer
    // app; the callback route derives it from the current origin.
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: `${origin}/api/public/buffer/callback`,
      response_type: "code",
      scope: BUFFER_SCOPES,
      state,
      code_challenge: challenge,
      code_challenge_method: "S256",
      prompt: "consent",
    });
    return { configured: true as const, authorizeUrl: `${BUFFER_AUTHORIZE_URL}?${params}`, missing: null };
  });

export const disconnectBuffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("buffer_connections").delete().eq("user_id", context.userId);
    if (error) {
      console.error("Disconnecting Buffer failed:", error);
      throw new Error("Buffer could not be disconnected.");
    }
    return { ok: true };
  });

const draftInputSchema = z.object({
  content: z.string().trim().min(1).max(6000),
  channelId: z.string().min(1).max(120),
  postId: z.string().uuid().nullable().optional(),
  nodeLabel: z.string().max(200).optional(),
});

export const sendPostToBuffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => draftInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: connection, error: readError } = await supabaseAdmin
      .from("buffer_connections")
      .select("access_token")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (readError || !connection) {
      throw new Error("Connect your Buffer account first.");
    }

    const result = await createBufferDraft(connection.access_token, data.channelId, data.content);
    if (result.error) {
      throw new Error(`Buffer could not save this draft: ${result.error}`);
    }

    if (data.postId) {
      const { error } = await context.supabase
        .from("saved_posts")
        .update({
          buffer_channel_id: data.channelId,
          buffer_update_id: result.id,
          status: "buffered",
        })
        .eq("id", data.postId);
      if (error) console.error("Updating saved post after Buffer save failed:", error);
    }

    return { bufferPostId: result.id };
  });

const ideaInputSchema = z.object({
  content: z.string().trim().min(1).max(6000),
  postId: z.string().uuid().nullable().optional(),
});

export const sendIdeaToBuffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ideaInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: connection, error: readError } = await supabaseAdmin
      .from("buffer_connections")
      .select("access_token, organization_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (readError || !connection) {
      throw new Error("Connect your Buffer account first.");
    }
    if (!connection.organization_id) {
      throw new Error("Your Buffer connection has no organization saved. Reconnect Buffer and try again.");
    }

    const result = await createBufferIdea(connection.access_token, connection.organization_id, data.content);
    if (result.error) {
      throw new Error(`Buffer could not save this idea: ${result.error}`);
    }

    if (data.postId) {
      const { error } = await context.supabase
        .from("saved_posts")
        .update({ buffer_update_id: result.id, status: "buffered" })
        .eq("id", data.postId);
      if (error) console.error("Updating saved post after Buffer idea save failed:", error);
    }

    return { bufferIdeaId: result.id };
  });

export { BUFFER_API_URL };
