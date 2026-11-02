import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Compass, Library, Sparkles, Trash2, X, Zap } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppHeader } from "@/components/AppHeader";
import { ContentWorkspace, PlatformBadge } from "@/components/ContentWorkspace";
import { MindMap } from "@/components/mind-map/MindMap";
import { findNodeById, type MapNode } from "@/lib/map-schema";
import { generateMap, deletePost, listPosts, listMaps, type ContentMapDTO, type SavedPostDTO } from "@/lib/maps.functions";
import { bufferStatus } from "@/lib/buffer.functions";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({
    meta: [
      { title: "Content Map Tree — turn one idea into a tree of posts" },
      {
        name: "description",
        content: "Map an idea into topic clusters and sub-questions, generate social posts per branch, and save them to Buffer.",
      },
      { property: "og:title", content: "Content Map Tree" },
      {
        property: "og:description",
        content: "Turn one idea into a tree of useful social content, then move the best posts into Buffer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: z
    .object({ buffer: z.enum(["connected", "denied", "error", "notconfigured"]).optional() })
    .parse,
  component: AppPage,
});

function AppPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const search = Route.useSearch();
  const maps = useQuery({ queryKey: ["maps"], queryFn: () => listMaps() });
  const buffer = useQuery({ queryKey: ["buffer-status"], queryFn: () => bufferStatus() });
  const [email, setEmail] = useState<string | null>(null);
  const [activeMap, setActiveMap] = useState<ContentMapDTO | null>(null);
  const [idea, setIdea] = useState("");
  const [audience, setAudience] = useState("");
  const [region, setRegion] = useState("");
  const [selectedNode, setSelectedNode] = useState<MapNode | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  useEffect(() => {
    if (!search.buffer) return;
    const messages: Record<string, { title: string; description?: string }> = {
      connected: { title: "Buffer connected", description: "You can now save drafts and ideas." },
      denied: { title: "Buffer connection cancelled" },
      error: { title: "Buffer connection failed", description: "Please try connecting again." },
      notconfigured: {
        title: "Buffer isn't configured",
        description: "A Buffer developer app (client ID and secret) must be set up first.",
      },
    };
    const message = messages[search.buffer];
    if (message) toast[search.buffer === "connected" ? "success" : "error"](message.title, { description: message.description });
    if (search.buffer === "connected") void queryClient.invalidateQueries({ queryKey: ["buffer-status"] });
    void router.navigate({ to: "/app", search: {}, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search.buffer]);

  const mapMutation = useMutation({
    mutationFn: async (input: { idea: string; audience?: string; region?: string }) => {
      const result = await generateMap({ data: input });
      return result.map;
    },
    onSuccess: (map) => {
      setActiveMap(map);
      setSelectedNode(null);
      queryClient.invalidateQueries({ queryKey: ["maps"] });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Mapping this idea failed. Please try again.");
    },
  });

  const handleMap = () => {
    if (idea.trim().length < 3) {
      toast.error("Give your idea a few more words first.");
      return;
    }
    mapMutation.mutate({
      idea: idea.trim(),
      ...(audience.trim() ? { audience: audience.trim() } : {}),
      ...(region.trim() ? { region: region.trim() } : {}),
    });
  };

  const handleSelectNode = (node: MapNode) => {
    if (node.type === "root") return;
    setSelectedNode(node);
  };

  const tree = activeMap?.tree ?? null;
  const researchBanner =
    tree && activeMap && activeMap.researchSource === "ai" && activeMap.researchNote
      ? activeMap.researchNote
      : null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader
        email={email}
        maps={maps.data?.maps ?? []}
        activeMapId={activeMap?.id ?? null}
        onOpenMap={(map) => {
          setActiveMap(map);
          setSelectedNode(null);
        }}
        onNewMap={() => {
          setActiveMap(null);
          setSelectedNode(null);
        }}
        onOpenLibrary={() => setLibraryOpen(true)}
      />

      {activeMap ? (
        <main className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-4 lg:flex-row">
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-purple bg-card px-3 py-1 font-display text-sm font-semibold text-foreground">
                {activeMap.idea}
              </span>
              {activeMap.audience ? (
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  Audience: {activeMap.audience}
                </span>
              ) : null}
              {activeMap.region ? (
                <span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                  Region: {activeMap.region}
                </span>
              ) : null}
              <span
                className={
                  activeMap.researchSource === "research"
                    ? "inline-flex items-center gap-1 rounded-full bg-green-soft px-2.5 py-1 text-xs font-medium text-green-ink"
                    : "inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
                }
              >
                {activeMap.researchSource === "research" ? "Grounded in web research" : "AI-generated map"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto rounded-xl"
                onClick={() => {
                  setActiveMap(null);
                  setSelectedNode(null);
                }}
              >
                <Compass className="h-4 w-4" /> Map another idea
              </Button>
            </div>
            {researchBanner ? (
              <p className="rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">{researchBanner}</p>
            ) : null}
            <div className="min-h-[70vh] flex-1">
              <MindMap tree={tree!} selectedId={selectedNode?.id ?? null} onSelect={handleSelectNode} />
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Drag to pan · scroll to zoom · click any branch to open its content workspace
            </p>
          </div>

          {selectedNode ? (
            <div className="fixed inset-x-2 bottom-2 top-16 z-40 lg:static lg:inset-auto lg:z-auto lg:h-auto lg:w-[430px] lg:shrink-0">
              <ContentWorkspace
                mapId={activeMap.id}
                idea={activeMap.idea}
                audience={activeMap.audience}
                region={activeMap.region}
                node={selectedNode}
                onClose={() => setSelectedNode(null)}
              />
            </div>
          ) : (
            <aside className="hidden lg:flex lg:w-[320px] lg:shrink-0 lg:flex-col rounded-3xl border border-border bg-card p-5 shadow-node">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-purple" /> Explore the tree
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Click any sub-question or content angle to open its workspace. Every branch gets its own
                AI-drafted post you can edit, then save to your library or straight into Buffer.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
                <li className="rounded-xl bg-purple-mist px-3 py-2">Purple = topic clusters</li>
                <li className="rounded-xl bg-green-soft px-3 py-2">Green = your selected branch</li>
                <li className="rounded-xl bg-muted px-3 py-2">web = grounded in live research</li>
              </ul>
            </aside>
          )}
        </main>
      ) : (
        <main className="flex flex-1 items-start justify-center px-4 pb-10 pt-6 sm:pt-12">
          <div className="w-full max-w-xl">
            <div className="mb-8 text-center">
              <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                What idea do you want to explore?
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                One idea grows into a tree of questions, angles and ready-to-edit social posts.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleMap();
              }}
              className="rounded-3xl border border-border bg-card p-5 shadow-panel sm:p-7"
            >
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Input
                    value={idea}
                    onChange={(event) => setIdea(event.target.value)}
                    placeholder="What idea do you want to explore?"
                    aria-label="Your idea"
                    className="h-12 rounded-2xl border-2 border-purple/25 text-base focus-visible:border-purple focus-visible:ring-purple/25"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="audience" className="text-xs font-medium text-muted-foreground">
                      Audience <span className="normal-case">(optional)</span>
                    </Label>
                    <Input
                      id="audience"
                      value={audience}
                      onChange={(event) => setAudience(event.target.value)}
                      placeholder="e.g. SaaS founders"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="region" className="text-xs font-medium text-muted-foreground">
                      Region <span className="normal-case">(optional)</span>
                    </Label>
                    <Input
                      id="region"
                      value={region}
                      onChange={(event) => setRegion(event.target.value)}
                      placeholder="e.g. United Kingdom"
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-2xl text-base font-semibold"
                  disabled={mapMutation.isPending}
                >
                  <Zap className="h-4.5 w-4.5" />
                  {mapMutation.isPending ? "Mapping…" : "Map"}
                </Button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {[
                "How to write a better LinkedIn post",
                "Turning our product launch into a content series",
                "Talking about sustainability without greenwashing",
              ].map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setIdea(example)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-purple/40 hover:text-purple-ink"
                >
                  {example}
                </button>
              ))}
            </div>

            {(maps.data?.maps.length ?? 0) > 0 ? (
              <section className="mt-10">
                <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Your recent maps
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(maps.data?.maps ?? []).slice(0, 6).map((map) => (
                    <button
                      key={map.id}
                      type="button"
                      onClick={() => setActiveMap(map)}
                      className="rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-purple/40"
                    >
                      <p className="truncate text-sm font-semibold text-foreground">{map.idea}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(map.createdAt).toLocaleDateString()} ·{" "}
                        {map.researchSource === "research" ? "web-researched" : "AI"}
                      </p>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        </main>
      )}

      {mapMutation.isPending ? <MappingOverlay /> : null}
      {libraryOpen && activeMap ? (
        <LibraryDrawer mapId={activeMap.id} onClose={() => setLibraryOpen(false)} />
      ) : null}
    </div>
  );
}

function MappingOverlay() {
  const steps = ["Reading your idea…", "Researching related questions…", "Growing the branches…"];
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((current) => Math.min(current + 1, steps.length - 1)), 1800);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span className="absolute h-20 w-20 animate-ping rounded-full bg-purple/25" />
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-soft text-2xl">
            🌱
          </span>
        </div>
        <p className="font-display text-lg font-semibold text-foreground">{steps[step]}</p>
        <p className="max-w-xs text-sm text-muted-foreground">
          This usually takes 10–20 seconds. Your map is saved automatically when it's ready.
        </p>
      </div>
    </div>
  );
}

function LibraryDrawer({ mapId, onClose }: { mapId: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const posts = useQuery({ queryKey: ["saved-posts", mapId], queryFn: () => listPosts({ data: { mapId } }) });

  const removePost = useMutation({
    mutationFn: async (id: string) => deletePost({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-posts", mapId] });
      toast.success("Removed from library.");
    },
  });

  const grouped = useMemo(() => groupByNode(posts.data?.posts ?? []), [posts.data?.posts]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-foreground/25 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="h-full w-full max-w-md overflow-y-auto rounded-l-3xl border-l border-border bg-card p-5 shadow-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 font-display text-lg font-semibold">
            <Library className="h-4.5 w-4.5 text-purple" /> Saved content
          </h2>
          <button
            type="button"
            aria-label="Close library"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {posts.isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (posts.data?.posts.length ?? 0) === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing saved yet. Open a branch in the tree and save its draft.
          </p>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).map(([nodeLabel, items]) => (
              <div key={nodeLabel} className="rounded-2xl border border-border p-3">
                <p className="mb-2 text-xs font-semibold text-purple-ink">{nodeLabel}</p>
                <div className="space-y-2">
                  {items.map((post) => (
                    <div key={post.id} className="rounded-xl bg-muted/60 p-3">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <PlatformBadge platform={post.platform} />
                        <div className="flex items-center gap-2">
                          {post.status === "buffered" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-green-ink">
                              <span className="h-1.5 w-1.5 rounded-full bg-green" /> in Buffer
                            </span>
                          ) : null}
                          <button
                            type="button"
                            aria-label="Delete saved post"
                            onClick={() => removePost.mutate(post.id)}
                            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="line-clamp-3 whitespace-pre-wrap text-sm text-foreground">{post.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function groupByNode(posts: SavedPostDTO[]): Record<string, SavedPostDTO[]> {
  const grouped: Record<string, SavedPostDTO[]> = {};
  for (const post of posts) {
    grouped[post.nodeLabel] = grouped[post.nodeLabel] ?? [];
    (grouped[post.nodeLabel] ??= []).push(post);
  }
  return grouped;
}
