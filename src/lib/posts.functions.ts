import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/start-server-core";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { generatePostText } from "./map-generation.server";

const postInputSchema = z.object({
  idea: z.string().trim().min(1).max(300),
  nodeLabel: z.string().trim().min(1).max(200),
  nodeNote: z.string().trim().max(300).optional(),
  platform: z.enum(["linkedin", "instagram", "facebook", "x", "tiktok"]),
  format: z.enum([
    "carousel",
    "long-form-post",
    "short-form-post",
    "thread",
    "caption",
  ]),
  audience: z.string().trim().max(120).optional(),
  region: z.string().trim().max(120).optional(),
});

export const generatePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => postInputSchema.parse(input))
  .handler(async ({ data }) => {
    const request = getRequest();
    const content = await generatePostText(request, data);
    return { content };
  });
