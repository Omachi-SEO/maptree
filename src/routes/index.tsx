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



function TreeBackground() {
  return (
    <div className="map-tree-background" aria-hidden="true">
      <svg
        viewBox="0 0 1200 1800"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className="tree-branches">

          {/* Central trunk */}
          <path pathLength="1" d="M600 1800 C565 1540 635 1390 590 1160 C550 960 645 800 600 610 C565 430 625 230 600 40" />

          {/* Main branches */}
          <path pathLength="1" d="M590 1160 C500 1100 410 1030 310 900" />
          <path pathLength="1" d="M580 930 C480 880 390 810 300 690" />
          <path pathLength="1" d="M600 700 C510 650 440 570 390 460" />
          <path pathLength="1" d="M600 450 C520 410 470 340 420 250" />

          <path pathLength="1" d="M600 1080 C700 1020 800 940 900 820" />
          <path pathLength="1" d="M610 850 C710 800 810 720 900 600" />
          <path pathLength="1" d="M600 620 C700 570 770 490 820 380" />
          <path pathLength="1" d="M610 380 C690 330 750 260 790 170" />

          {/* Smaller offshoots */}
          <path pathLength="1" d="M420 1035 C370 1000 330 960 290 900" />
          <path pathLength="1" d="M410 1025 C360 1030 310 1010 265 980" />
          <path pathLength="1" d="M390 810 C330 780 290 740 250 680" />
          <path pathLength="1" d="M390 810 C330 820 270 800 215 760" />
          <path pathLength="1" d="M440 570 C390 540 350 490 330 430" />
          <path pathLength="1" d="M440 570 C380 580 330 550 285 510" />

          <path pathLength="1" d="M800 940 C850 900 900 850 940 790" />
          <path pathLength="1" d="M800 940 C860 950 920 925 975 890" />
          <path pathLength="1" d="M810 720 C870 680 910 630 950 570" />
          <path pathLength="1" d="M810 720 C875 735 930 710 985 675" />
          <path pathLength="1" d="M770 490 C820 460 855 410 875 350" />
          <path pathLength="1" d="M770 490 C830 500 875 475 920 440" />

          {/* Fine twigs */}
          <path pathLength="1" d="M310 900 C275 875 255 845 240 810" />
          <path pathLength="1" d="M300 690 C270 655 250 620 240 580" />
          <path pathLength="1" d="M900 820 C935 790 955 755 970 715" />
          <path pathLength="1" d="M900 600 C935 565 955 530 965 490" />

          {/* Roots */}
          <path pathLength="1" d="M600 1500 C520 1540 450 1620 380 1730" />
          <path pathLength="1" d="M610 1510 C700 1550 770 1640 830 1740" />
          <path pathLength="1" d="M570 1620 C510 1660 470 1710 440 1780" />
          <path pathLength="1" d="M640 1620 C700 1660 740 1710 770 1780" />

          {/* Leaves */}
          <g className="tree-leaves">
            <path pathLength="1" d="M290 900 C260 895 245 875 240 850 C270 850 290 870 290 900 Z" />
            <path pathLength="1" d="M265 980 C235 970 220 950 215 925 C245 930 265 950 265 980 Z" />
            <path pathLength="1" d="M250 680 C220 675 205 655 200 630 C230 635 250 655 250 680 Z" />
            <path pathLength="1" d="M215 760 C185 750 170 730 165 705 C195 710 215 735 215 760 Z" />
            <path pathLength="1" d="M330 430 C300 425 285 405 280 380 C310 385 330 405 330 430 Z" />
            <path pathLength="1" d="M285 510 C255 500 240 480 235 455 C265 460 285 485 285 510 Z" />

            <path pathLength="1" d="M940 790 C970 785 985 765 990 740 C960 745 940 765 940 790 Z" />
            <path pathLength="1" d="M975 890 C1005 880 1020 860 1025 835 C995 840 975 865 975 890 Z" />
            <path pathLength="1" d="M950 570 C980 565 995 545 1000 520 C970 525 950 545 950 570 Z" />
            <path pathLength="1" d="M985 675 C1015 665 1030 645 1035 620 C1005 625 985 650 985 675 Z" />
            <path pathLength="1" d="M875 350 C905 345 920 325 925 300 C895 305 875 325 875 350 Z" />
            <path pathLength="1" d="M920 440 C950 430 965 410 970 385 C940 390 920 415 920 440 Z" />

            <path pathLength="1" d="M420 250 C390 245 375 225 370 200 C400 205 420 225 420 250 Z" />
            <path pathLength="1" d="M790 170 C820 165 835 145 840 120 C810 125 790 145 790 170 Z" />
          </g>

        </g>
      </svg>
    </div>
  );
}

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

const currentStep = steps[active];

if (!currentStep) return null;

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
  {currentStep.title}
</h3>
<p className="mt-2 text-sm leading-relaxed text-muted-foreground">
  {currentStep.description}
</p>
<p className="mt-2 text-sm leading-relaxed text-foreground">
  {currentStep.detail}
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
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background">
  <TreeBackground />
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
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
                <nav className="flex items-center gap-5 text-sm font-medium">
          <a
            href="/about"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            About
          </a>

          <Link
            to="/auth"
            className="text-foreground transition-colors hover:text-purple"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-16 pt-10 text-center sm:px-6 sm:pt-16">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple/30 bg-purple-mist px-3 py-1 text-xs font-semibold text-purple-ink">
          <Network className="h-3.5 w-3.5" /> For creators who never want to run out of content angles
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
              body: "Your idea becomes the root of an interactive mind map. Expand clusters of questions, pain points, how-tos and fresh angles. Pan and zoom freely.",
            },
            {
              icon: PenLine,
              title: "Draft per branch",
              body: "Click any sub-question to open a workspace with a post written for that exact angle, in LinkedIn, X, Facebook, Tik Tok or Instagram format. Edit everything before saving.",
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
                <section className="mt-20 w-full rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-node sm:px-12">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Give your next idea room to grow.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Start with one thought. Explore the possibilities and develop different 
            ideas angles worth sharing. Then, ship to Buffer.
          </p>

          <Button asChild size="lg" className="mt-6 h-12 rounded-2xl px-8">
            <Link to="/auth" className="no-underline">
              Start mapping
            </Link>
          </Button>
        </section>
      </main>

            
<footer className="relative z-10 border-t border-border px-4 py-8 text-center">
  <p className="font-display text-sm font-semibold text-foreground">
    Map Tree
  </p>

  <p className="mt-2 text-xs text-muted-foreground">
    Explore ideas. Discover possibilities. Create your way.
  </p>

  <nav className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
    <Link to="/about" className="transition-colors hover:text-foreground">
      About
    </Link>

    <Link to="/privacy-policy" className="transition-colors hover:text-foreground">
      Privacy Policy
    </Link>

    <Link to="/auth" className="transition-colors hover:text-foreground">
      Sign in
    </Link>
  </nav>

  <p className="mt-5 text-xs text-muted-foreground">
    © {new Date().getFullYear()} Map Tree
  </p>
</footer>
    </div>
  );
}
