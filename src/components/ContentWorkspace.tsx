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

export type Platform =
  | "linkedin"
  | "instagram"
  | "facebook"
  | "x"
  | "tiktok";

export type ContentFormat =
  | "carousel"
  | "long-form-post"
  | "short-form-post"
  | "thread"
  | "caption";

const PLATFORMS: Array<{ value: Platform; label: string }> = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "x", label: "X" },
  { value: "tiktok", label: "TikTok" },
];

const FORMATS: Array<{ value: ContentFormat; label: string }> = [
  { value: "carousel", label: "Carousel" },
  { value: "long-form-post", label: "Long-form post" },
  { value: "short-form-post", label: "Short-form post" },
  { value: "thread", label: "Thread" },
  { value: "caption", label: "Caption" },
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
  const [platform, setPlatform] = useState<Platform | "">("");
const [format, setFormat] = useState<ContentFormat | "">("");
const [content, setContent] = useState("");
const [isGenerating, setIsGenerating] = useState(false);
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

  const generate = useCallback(async (): Promise<boolean> => {
    if (!platform || !format) {
      toast.error("Choose a platform and content format first.");
      return false;
    }

    const key = `${node.id}:${platform}:${format}`;
    const cached = generationCache.current.get(key);

    if (cached !== undefined) {
      setContent(cached);
      return true;
    }

    setIsGenerating(true);
    setContent("");

    try {
      const result = await generatePost({
        data: {
          idea,
          nodeLabel: node.label,
          nodeNote: node.note,
          platform,
          format,
          audience: audience ?? undefined,
          region: region ?? undefined,
        },
      });

      generationCache.current.set(key, result.content);
      setContent(result.content);
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not draft this content.",
      );
      setContent("");
      return false;
    } finally {
      setIsGenerating(false);
    }
  }, [node.id, node.label, node.note, platform, format, idea, audience, region]);

  useEffect(() => {
    setContent("");
    setSavedPost(null);
  }, [node.id]);

  const regenerate = async () => {
    if (!platform || !format) return;

    const key = `${node.id}:${platform}:${format}`;
    generationCache.current.delete(key);

    const success = await generate();

    if (success) {
      toast.success("Fresh draft ready.");
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const result = await savePost({
        data: {
  mapId,
  nodeId: node.id,
  nodeLabel: node.label,
  platform,
  format,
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
  data: {
    mapId,
    nodeId: node.id,
    nodeLabel: node.label,
    platform,
    format,
    content,
  },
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

  const generating = isGenerating;
  const channels = buffer.data?.channels ?? [];
  const connected = buffer.data?.connected ?? false;
  const configured = buffer.data?.configured ?? false;

  return (
    <aside className="flex h-full w-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-panel">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-purple-mist px-5 py-4">
  <div className="min-w-0">
    <p className="text-[11px] font-semibold uppercase tracking-wide text-purple-ink">
      Develop this idea
    </p>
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
        <div className="space-y-3">
  <div className="rounded-xl border border-border bg-purple-mist/50 p-3">
    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-purple-ink">
      Working idea
    </p>
    <p className="text-sm font-medium leading-relaxed text-foreground">
      {node.label}
    </p>
    {node.note ? (
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        {node.note}
      </p>
    ) : null}
  </div>

  <div className="rounded-xl border border-border bg-muted/40 p-3">
    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
      Original seed idea
    </p>
    <p className="text-sm leading-relaxed text-foreground">
      {idea}
    </p>
  </div>

  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
    {audience ? (
      <span className="rounded-full bg-muted px-2.5 py-1">
        Audience: {audience}
      </span>
    ) : null}

    {region ? (
      <span className="rounded-full bg-muted px-2.5 py-1">
        Region: {region}
      </span>
    ) : null}
  </div>
</div>

        <div className="space-y-1.5">
  <Label className="text-xs font-medium text-muted-foreground">
    Which platform are you creating for?
  </Label>
  <Select
    value={platform}
    onValueChange={(value) => {
      setPlatform(value as Platform);
      setContent("");
      setSavedPost(null);
    }}
    disabled={isGenerating}
  >
    <SelectTrigger className="w-full rounded-xl">
      <SelectValue placeholder="Choose a platform" />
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
  <Label className="text-xs font-medium text-muted-foreground">
    What content format do you have in mind?
  </Label>
  <Select
    value={format}
    onValueChange={(value) => {
      setFormat(value as ContentFormat);
      setContent("");
      setSavedPost(null);
    }}
    disabled={isGenerating}
  >
    <SelectTrigger className="w-full rounded-xl">
      <SelectValue placeholder="Choose a content format" />
    </SelectTrigger>
    <SelectContent>
      {FORMATS.map((item) => (
        <SelectItem key={item.value} value={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
<Button
  className="w-full rounded-xl"
  onClick={() => generate()}
  disabled={!platform || !format || isGenerating}
>
  <Sparkles className="mr-2 h-4 w-4" />
  {isGenerating ? "Growing your idea..." : "Grow this idea"}
</Button>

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
              placeholder="Your post draft appears here. You ca edit it freely before saving."
              rows={12}
              className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors focus:border-green focus:ring-2 focus:ring-green/30"
            />
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="rounded-xl" onClick={regenerate} disabled={generating || !content.trim()}>
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={copyContent} disabled={generating || !content.trim()}>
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
              Buffer isn't connected to this tool yet. A Buffer developer app Client ID must be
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
                Drafts and ideas land in Buffer. Scheduling and publishing stay in Buffer.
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
