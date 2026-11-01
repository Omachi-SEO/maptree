import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";

import {
  bufferClientConfig,
  exchangeCodeForTokens,
  fetchChannels,
  fetchOrganizations,
} from "@/lib/buffer.server";

export const Route = createFileRoute("/api/public/buffer/callback")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const appUrl = `${url.origin}/app`;

        const params = z
          .object({
            code: z.string().min(1).optional(),
            state: z.string().min(8).max(120).optional(),
            error: z.string().max(200).optional(),
          })
          .safeParse(Object.fromEntries(url.searchParams));
        if (!params.success) {
          return Response.redirect(`${appUrl}?buffer=error`, 302);
        }
        const { code, state, error: oauthError } = params.data;

        const config = bufferClientConfig();
        if (!config) {
          console.error("Buffer callback reached without configured credentials.");
          return Response.redirect(`${appUrl}?buffer=notconfigured`, 302);
        }
        if (!code || !state || oauthError) {
          return Response.redirect(`${appUrl}?buffer=denied`, 302);
        }

        // Verify the state belongs to a signed-in user and load its PKCE verifier.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: stateRow, error: stateError } = await supabaseAdmin
          .from("buffer_oauth_states")
          .select("state, user_id, code_verifier")
          .eq("state", state)
          .maybeSingle();
        if (stateError || !stateRow) {
          console.error("Buffer callback state lookup failed or unknown state.");
          return Response.redirect(`${appUrl}?buffer=error`, 302);
        }
        await supabaseAdmin.from("buffer_oauth_states").delete().eq("state", state);

        const redirectUri = `${url.origin}/api/public/buffer/callback`;
        try {
          const tokens = await exchangeCodeForTokens(config, code, redirectUri, stateRow.code_verifier);

          const organizations = await fetchOrganizations(tokens.accessToken);
          const organizationId = organizations[0]?.id ?? null;
          const channels = organizationId ? await fetchChannels(tokens.accessToken, organizationId) : [];

          const expiresAt = tokens.expiresIn
            ? new Date(Date.now() + tokens.expiresIn * 1000).toISOString()
            : null;
          const { error: upsertError } = await supabaseAdmin
            .from("buffer_connections")
            .upsert(
              {
                user_id: stateRow.user_id,
                access_token: tokens.accessToken,
                refresh_token: tokens.refreshToken,
                token_type: "Bearer",
                channels: channels as unknown as Json,
                organization_id: organizationId,
                expires_at: expiresAt,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "user_id" },
            );
          if (upsertError) {
            console.error("Storing Buffer connection failed:", upsertError);
            return Response.redirect(`${appUrl}?buffer=error`, 302);
          }
          return Response.redirect(`${appUrl}?buffer=connected`, 302);
        } catch (error) {
          console.error("Buffer callback failed:", error);
          return Response.redirect(`${appUrl}?buffer=error`, 302);
        }
      },
    },
  },
});
