import { createFileRoute, Link } from "@tanstack/react-router";
import { Network, PenLine, Send, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Map Tree — turn one idea into a tree of posts" },
      {
        name: "description",
        content:
          "Content Map Tree grows one idea into topic clusters, related questions and ready-to-edit social posts you can save straight to Buffer.",
      },
      { property: "og:title", content: "Content Map Tree — turn one idea into a tree of posts" },
      {
        property: "og:description",
        content:
          "Map an idea, explore its branches, generate posts per branch and move the best ones into Buffer.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2">
  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-lg">
    🌱
  </span>
  <span className="font-display text-lg font-semibold text-foreground">
    Map Tr
    <span className="relative inline-block">
      ee
      <Leaf
        className="absolute -bottom-1 -right-1 h-3 w-3 rotate-[-35deg] text-green-700"
        aria-hidden="true"
      />
    </span>
  </span>
</div>
        <Button asChild className="rounded-xl">
          <Link to="/auth" className="no-underline">
            Start mapping
          </Link>
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-16 pt-10 text-center sm:px-6 sm:pt-16">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple/30 bg-purple-mist px-3 py-1 text-xs font-semibold text-purple-ink">
          <Network className="h-3.5 w-3.5" /> For creators who never want to run out of angles
        </span>
        <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-6xl">
          Turn one idea into a whole tree of social content
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Enter an idea and watch it grow into topic clusters, related questions and content angles. Pick a
          branch, get an AI-drafted post, edit it, and save it straight into Buffer.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="h-12 rounded-2xl px-8 text-base font-semibold">
            <Link to="/auth" className="no-underline">
              Map my first idea
            </Link>
          </Button>
        </div>

        <div className="mt-16 grid w-full gap-4 text-left sm:grid-cols-3">
          {[
            {
              icon: Network,
              title: "See the whole idea",
              body: "Your idea becomes the root of an interactive mind map. Expand clusters of questions, pain points, how-tos and fresh angles — pan and zoom freely.",
            },
            {
              icon: PenLine,
              title: "Draft per branch",
              body: "Click any sub-question to open a workspace with a post written for that exact angle, in LinkedIn, X or Instagram format. Edit everything before saving.",
            },
            {
              icon: Send,
              title: "Ship it through Buffer",
              body: "Save drafts or ideas straight into your Buffer account and pick up scheduling and publishing right where you left off.",
            },
          ].map((feature) => (
            <div key={feature.title} className="rounded-3xl border border-border bg-card p-6 shadow-node">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-mist text-purple">
                <feature.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-semibold text-foreground">{feature.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Map Tree · works with your Buffer account
      </footer>
    </div>
  );
}
