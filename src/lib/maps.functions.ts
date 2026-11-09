import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/start-server-core";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

import { buildMapTree } from "./map-generation.server";
import { normalizeMapTree } from "./map-schema";
import type { MapTree } from "./map-schema";

const mapInputSchema = z.object({
  idea: z.string().trim().min(3).max(300),
  audience: z.string().trim().max(120).optional(),
  region: z.string().trim().max(120).optional(),
});

export interface ContentMapDTO {
  id: string;
  idea: string;
  audience: string | null;
  region: string | null;
  tree: MapTree;
  researchSource: "research" | "ai";
  researchNote: string | null;
  createdAt: string;
}

export const generateMap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => mapInputSchema.parse(input))
  .handler(async ({ data, context }) => {
    const request = getRequest();
    const { tree, researchUsed } = await buildMapTree(request, data);

    const { data: inserted, error } = await context.supabase
      .from("content_maps")
      .insert({
        user_id: context.userId,
        idea: data.idea,
        audience: data.audience ?? null,
        region: data.region ?? null,
        tree: tree as unknown as Json,
        research_source: researchUsed ? "research" : "ai",
        research_note: tree.sourceNote ?? null,
      })
      .select("id, idea, audience, region, tree, research_source, research_note, created_at")
      .single();

    if (error || !inserted) {
      console.error("Saving content map failed:", error);
      throw new Error("The map was created but could not be saved. Please try again.");
    }

    const map: ContentMapDTO = {
      id: inserted.id,
      idea: inserted.idea,
      audience: inserted.audience,
      region: inserted.region,
      tree: inserted.tree as unknown as MapTree,
      researchSource: inserted.research_source === "research" ? "research" : "ai",
      researchNote: inserted.research_note,
      createdAt: inserted.created_at,
    };
    return { map };
  });

export const listMaps = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("content_maps")
      .select("id, idea, audience, region, tree, research_source, research_note, created_at")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) {
      console.error("Listing content maps failed:", error);
      return { maps: [] as ContentMapDTO[] };
    }
    const maps: ContentMapDTO[] = (data ?? []).map((row) => ({
      id: row.id,
      idea: row.idea,
      audience: row.audience,
      region: row.region,
      tree: normalizeMapTree(row.tree) ?? { root: { id: "root", label: row.idea, type: "root" }, source: "ai" },
      researchSource: row.research_source === "research" ? "research" : "ai",
      researchNote: row.research_note,
      createdAt: row.created_at,
    }));
    return { maps };
  });

export const getMap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("content_maps")
      .select("id, idea, audience, region, tree, research_source, research_note, created_at")
      .eq("id", data.id)
      .maybeSingle();
    if (error) {
      console.error("Loading content map failed:", error);
      throw new Error("This map could not be loaded.");
    }
    if (!row) throw new Error("This map no longer exists.");
    const map: ContentMapDTO = {
      id: row.id,
      idea: row.idea,
      audience: row.audience,
      region: row.region,
      tree:
        normalizeMapTree(row.tree) ?? { root: { id: "root", label: row.idea, type: "root" }, source: "ai" },
      researchSource: row.research_source === "research" ? "research" : "ai",
      researchNote: row.research_note,
      createdAt: row.created_at,
    };
    return { map };
  });

export const deleteMap = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("content_maps").delete().eq("id", data.id);
    if (error) {
      console.error("Deleting content map failed:", error);
      throw new Error("The map could not be deleted.");
    }
    return { ok: true };
  });

export interface SavedPostDTO {
  id: string;
  mapId: string;
  nodeId: string;
  nodeLabel: string;
  platform: string;
  format: string | null;
  content: string;
  bufferChannelId: string | null;
  bufferUpdateId: string | null;
  status: string;
  createdAt: string;
}

const savePostSchema = z.object({
  mapId: z.string().uuid(),
  nodeId: z.string().min(1).max(80),
  nodeLabel: z.string().min(1).max(200),
  platform: z.enum(["linkedin", "instagram", "facebook", "x", "tiktok"]),
  format: z.enum([
    "carousel",
    "long-form-post",
    "short-form-post",
    "thread",
    "caption",
  ]),
  content: z.string().min(1).max(6000),
});

export const savePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => savePostSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("saved_posts")
      .insert({
        user_id: context.userId,
        map_id: data.mapId,
        node_id: data.nodeId,
        node_label: data.nodeLabel,
       platform: data.platform,
content_format: data.format,
content: data.content,
      })
      .select("id, map_id, node_id, node_label, platform, content_format, content, buffer_channel_id, buffer_update_id, status, created_at")
      .single();
    if (error || !row) {
      console.error("Saving post failed:", error);
      throw new Error("The post could not be saved.");
    }
    const post: SavedPostDTO = {
      id: row.id,
      mapId: row.map_id,
      nodeId: row.node_id,
      nodeLabel: row.node_label,
      platform: row.platform,
      format: row.content_format,
      content: row.content,
      bufferChannelId: row.buffer_channel_id,
      bufferUpdateId: row.buffer_update_id,
      status: row.status,
      createdAt: row.created_at,
    };
    return { post };
  });

export const listPosts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ mapId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("saved_posts")
      .select("id, map_id, node_id, node_label, platform, content_format, content, buffer_channel_id, buffer_update_id, status, created_at")
      .eq("map_id", data.mapId)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("Listing saved posts failed:", error);
      return { posts: [] as SavedPostDTO[] };
    }
    const posts: SavedPostDTO[] = (rows ?? []).map((row) => ({
      id: row.id,
      mapId: row.map_id,
      nodeId: row.node_id,
      nodeLabel: row.node_label,
      platform: row.platform,
format: row.content_format,
content: row.content,
      bufferChannelId: row.buffer_channel_id,
      bufferUpdateId: row.buffer_update_id,
      status: row.status,
      createdAt: row.created_at,
    }));
    return { posts };
  });

export const deletePost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("saved_posts").delete().eq("id", data.id);
    if (error) {
      console.error("Deleting saved post failed:", error);
      throw new Error("The saved post could not be deleted.");
    }
    return { ok: true };
  });
