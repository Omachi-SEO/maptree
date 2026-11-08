import { createFileRoute, Link } from "@tanstack/react-router";
import { Network, PenLine, Send, Leaf } from "lucide-react";
import { useState } from "react";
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

function IdeaJourney() {
  const steps = [
    {
      title: "Start with an idea",
      description: "Begin with a thought, topic, question or problem you want to explore.",
      detail: "Your starting point can be as simple or as specific as you like.",
    },
    {
      title: "Explore the branches",
      description: "Discover related questions, perspectives and directions your idea could take.",
      detail: "See how one idea connects to other useful ideas and possibilities.",
    },
    {
      title: "Develop your ideas",
      description: "Select the branches that interest you and refine them into stronger thoughts.",
      detail: "Build on the angles that matter to you. Keep exploring or narrow your focus.",
    },
    {
      title: "Create your content",
      description: "Turn the ideas you've developed into content in the way you choose.",
      detail: "You decide what to create, which format to use and where it belongs.",
    },
  ];

  const [active, setActive] = useState(0);

  return (
    <section className="mt-20 w-full text-left">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          From one idea to many possibilities
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Explore how an idea takes shape with Map Tree.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((step, index) => (
          <button
            key={step.title}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            className={`rounded-2xl border p-4 text-left transition-all ${
              active === index
                ? "border-purple bg-purple-mist shadow-node"
                : "border-border bg-card hover:border-purple/40"
            }`}
          >
            <span className="text-xs font-semibold text-purple">
              0{index + 1}
            </span>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {step.title}
            </p>
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="mt-4 rounded-3xl border border-border bg-card p-6 shadow-node"
      >
        <h3 className="font-display text-lg font-semibold text-foreground">
          {steps[active].title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {steps[active].description}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-foreground">
          {steps[active].detail}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={active === 0}
            onClick={() => setActive((current) => current - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Step {active + 1} of {steps.length}
          </span>
          <Button
            size="sm"
            disabled={active === steps.length - 1}
            onClick={() => setActive((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
function IdeaJourney() {
  const steps = [
    {
      title: "Start with an idea",
      description: "Begin with a thought, topic, question or problem you want to explore.",
    },
    {
      title: "Explore the branches",
      description: "Discover related questions, perspectives and directions your idea could take.",
    },
    {
      title: "Develop your ideas",
      description: "Follow the branches that interest you and build on the ideas worth exploring.",
    },
    {
      title: "Create your content",
      description: "Turn your developed ideas into content. You decide the format and where it belongs.",
    },
  ];

  const [active, setActive] = useState(0);

  return (
    <section className="mt-20 w-full text-left">
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          How it works
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          One idea can take you in many directions.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((step, index) => (
          <button
            key={step.title}
            type="button"
            onClick={() => setActive(index)}
            aria-pressed={active === index}
            className={`rounded-2xl border p-4 text-left transition-all ${
              active === index
                ? "border-purple bg-purple-mist shadow-node"
                : "border-border bg-card hover:border-purple/40"
            }`}
          >
            <span className="text-xs font-semibold text-purple">
              0{index + 1}
            </span>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {step.title}
            </p>
          </button>
        ))}
      </div>

      <div
        aria-live="polite"
        className="mt-4 rounded-3xl border border-border bg-card p-6 shadow-node"
      >
        <h3 className="font-display text-lg font-semibold text-foreground">
          {steps[active].title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {steps[active].description}
        </p>

        <div className="mt-5 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={active === 0}
            onClick={() => setActive((current) => current - 1)}
          >
            Previous
          </Button>

          <span className="text-xs text-muted-foreground">
            Step {active + 1} of {steps.length}
          </span>

          <Button
            size="sm"
            disabled={active === steps.length - 1}
            onClick={() => setActive((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </section>
  );
}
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
        <section className="mt-20 w-full max-w-3xl text-center">
  <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
    What is Map Tree?
  </h2>

  <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
    Map Tree is a space to explore, organise and develop social content ideas.
    Start with one thought and discover the different directions it can take.
  </p>
</section>
        <section className="mt-12 w-full max-w-3xl text-center">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Why Map Tree?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Good ideas can lead to more ideas, but it is easy to lose track
            of them. Map Tree helps you explore connections, organise your
            thinking and find new directions worth developing.
          </p>
        </section>
        <IdeaJourney />
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        Map Tree · works with your Buffer account
      </footer>
    </div>
  );
}
