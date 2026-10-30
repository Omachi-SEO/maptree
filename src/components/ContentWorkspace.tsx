import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Copy, Link2, RefreshCw, Save, Sparkles, X, Zap } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { MapNode } from "@/lib/map-schema";
import { generatePost } from "@/lib/posts.functions";
import { savePost, type SavedPostDTO } from "@/lib/maps.functions";
import {
  bufferStatus,
  sendIdeaToBuffer,
  sendPostToBuffer,
  startBufferConnect,
} from "@/lib/buffer.functions";

export type Platform = "linkedin" | "x" | "instagram";

const PLATFORMS: Array<{ value: Platform; label: string }> = [
  { value: "linkedin", label: "LinkedIn post" },
  { value: "x", label: "X post" },
  { value: "instagram", label: "Instagram caption" },
];

interface ContentWorkspaceProps {
  mapId: string;
  idea: string;
  audience: string | null;
  region: string | null;
  node: MapNode;
  onClose: () => void;
}

export function ContentWorkspace({ mapId, idea, audience, region, node, onClose }: ContentWorkspaceProps) {
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [content, setContent] = useState("");
  const [savedPost, setSavedPost] = useState<SavedPostDTO | null>(null);
  const [bufferChannelId, setBufferChannelId] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [bufferBusy, setBufferBusy] = useState(false);

  const queryClient = useQueryClient();
  const buffer = useQuery({
    queryKey: ["buffer-status"],
    queryFn: () => bufferStatus(),
  });

  const generationCache = useRef(new Map<string, string>());

  const generate = useCallback(async () => {
    const key = `${node.id}:${platform}`;
    const cached = generationCache.current.get(key);
    if (cached !== undefined) {
      setContent(cached);
      return;
    }
    setContent("");
    try {
      const result = await generatePost({
        data: {
          idea,
          nodeLabel: node.label,
          nodeNote: node.note,
          platform,
          audience: audience ?? undefined,
          region: region ?? undefined,
        },
      });
      generationCache.current.set(key, result.content);
      setContent(result.content);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not draft this post.");
      setContent("");
    }
  }, [node.id, node.label, node.note, platform, idea, audience, region]);

  useEffect(() => {
    setSavedPost(null);
    void generate();
  }, [generate]);

  const regenerate = async () => {
    generationCache.current.delete(`${node.id}:${platform}`);
    await generate();
    toast.success("Fresh draft ready.");
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const result = await savePost({
        data: {
          mapId,
          nodeId: node.id,
          nodeLabel: node.label,
          platform,
          content,
        },
      });
      return result.post;
    },
    onSuccess: (post) => {
      setSavedPost(post);
      queryClient.invalidateQueries({ queryKey: ["saved-posts", mapId] });
      toast.success("Saved to your content library.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not save the post.");
    },
  });

  const connectBuffer = async () => {
    try {
      const result = await startBufferConnect({});
      if (!result.configured || !result.authorizeUrl) {
        toast.error(result.missing ?? "Buffer is not configured yet.");
        return;
      }
      window.location.href = result.authorizeUrl;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start the Buffer connection.");
    }
  };

  const sendToBuffer = async (mode: "draft" | "idea") => {
    if (!content.trim()) {
      toast.error("Write or generate content first.");
      return;
    }
    if (mode === "draft" && !bufferChannelId) {
      toast.error("Choose a Buffer channel first.");
      return;
    }
    setBufferBusy(true);
    try {
      // Ensure the post is in the library first, then link the Buffer save to it.
      let postId = savedPost?.id ?? null;
      if (!postId) {
        const result = await savePost({
          data: { mapId, nodeId: node.id, nodeLabel: node.label, platform, content },
        });
        postId = result.post.id;
        setSavedPost(result.post);
        queryClient.invalidateQueries({ queryKey: ["saved-posts", mapId] });
      }
      if (mode === "draft") {
        await sendPostToBuffer({ data: { content, channelId: bufferChannelId, postId } });
        toast.success("Draft saved in Buffer — schedule it from Buffer any time.");
      } else {
        await sendIdeaToBuffer({ data: { content, postId } });
        toast.success("Idea saved to Buffer.");
      }
      await queryClient.invalidateQueries({ queryKey: ["buffer-status"] });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Buffer could not save this.");
    } finally {
      setBufferBusy(false);
    }
  };

  const copyContent = async () => {
    if (!content.trim()) return;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Copying failed — select the text and copy manually.");
    }
  };

  const generating = content === "" && !generationCache.current.has(`${node.id}:${platform}`);
  const channels = buffer.data?.channels ?? [];
  const connected = buffer.data?.connected ?? false;
  const configured = buffer.data?.configured ?? false;

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-panel">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-purple-mist px-5 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-ink">Content workspace</p>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-foreground">{node.label}</h3>
          {node.source ? (
            <p className="mt-1 text-[11px] text-muted-foreground">
              {node.source === "research" ? "Grounded in web research" : "AI suggestion"}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          aria-label="Close workspace"
          onClick={onClose}
          className="rounded-full p-1.5 text-muted-foreground hover:bg-card hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-secondary px-2.5 py-1 font-medium text-secondary-foreground">
            Idea: {idea.length > 34 ? `${idea.slice(0, 34)}…` : idea}
          </span>
          {audience ? (
            <span className="rounded-full bg-muted px-2.5 py-1">Audience: {audience}</span>
          ) : null}
          {region ? <span className="rounded-full bg-muted px-2.5 py-1">Region: {region}</span> : null}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground">Format</Label>
          <Select value={platform} onValueChange={(value) => setPlatform(value as Platform)}>
            <SelectTrigger className="w-full rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PLATFORMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-muted-foreground">Draft</Label>
            {generating ? (
              <span className="inline-flex items-center gap-1.5 text-xs text-purple-ink">
                <Sparkles className="h-3 w-3 animate-pulse" /> Writing…
              </span>
            ) : null}
          </div>
          {generating ? (
            <div className="space-y-2 rounded-xl border border-border bg-muted/60 p-4">
              {[80, 96, 64, 90, 40].map((width, index) => (
                <div
                  key={index}
                  className="h-3.5 animate-pulse rounded bg-border"
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
          ) : (
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Your post draft appears here — edit it freely before saving."
              rows={12}
              className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors focus:border-green focus:ring-2 focus:ring-green/30"
            />
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="rounded-xl" onClick={regenerate} disabled={generating}>
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={copyContent} disabled={generating}>
            {copied ? <Check className="h-3.5 w-3.5 text-green" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl"
            onClick={() => saveMutation.mutate()}
            disabled={generating || saveMutation.isPending || !content.trim()}
          >
            <Save className="h-3.5 w-3.5" />
            {savedPost ? "Saved ✓" : "Save"}
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-muted/40 p-4">
          <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <Zap className="h-3.5 w-3.5 text-green" /> Send to Buffer
          </p>
          {!configured ? (
            <p className="text-sm text-muted-foreground">
              Buffer isn't connected to this tool yet. A Buffer developer app (client ID and secret) must be
              configured before accounts can be linked.
            </p>
          ) : !connected ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Link your Buffer account to save this content as a draft or idea.
              </p>
              <Button size="sm" className="rounded-xl" onClick={connectBuffer}>
                <Link2 className="h-3.5 w-3.5" /> Connect Buffer
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Select value={bufferChannelId} onValueChange={setBufferChannelId}>
                <SelectTrigger className="w-full rounded-xl">
                  <SelectValue placeholder="Choose a channel" />
                </SelectTrigger>
                <SelectContent>
                  {channels.map((channel) => (
                    <SelectItem key={channel.id} value={channel.id}>
                      {channel.name} · {friendlyService(channel.service)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  className="rounded-xl"
                  onClick={() => sendToBuffer("draft")}
                  disabled={bufferBusy || !content.trim()}
                >
                  Save as Buffer draft
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => sendToBuffer("idea")}
                  disabled={bufferBusy || !content.trim()}
                >
                  Save as Buffer idea
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Drafts and ideas land in Buffer — scheduling and publishing stay in Buffer.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function friendlyService(service: string): string {
  const map: Record<string, string> = {
    twitter: "X",
    instagramBusiness: "Instagram",
    linkedin: "LinkedIn",
    linkedinOrganization: "LinkedIn Page",
    facebook: "Facebook",
    facebookGroup: "Facebook Group",
    gmb: "Google Business",
    pinterest: "Pinterest",
    tiktok: "TikTok",
    threads: "Threads",
    youtube: "YouTube",
    bluesky: "Bluesky",
    mastodon: "Mastodon",
  };
  return map[service] ?? service;
}

export function PlatformBadge({ platform }: { platform: string }) {
  const label = PLATFORMS.find((item) => item.value === platform)?.label ?? platform;
  return (
    <span className={cn("rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground")}>
      {label}
    </span>
  );
}
