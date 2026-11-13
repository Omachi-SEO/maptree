import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Network,
  PenLine,
  Send,
  Leaf,
  Layers3,
  Search,
  GitBranch,
  Target,
  Lightbulb,
  Workflow,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Map Tree — turn one idea into a tree of posts" },
      {
        name: "description",
        content:
          "Map Tree grows one idea into topic clusters, related questions and ready-to-edit social posts you can save straight to Buffer.",
      },
      { property: "og:title", content: "Map Tree — turn one idea into a tree of posts" },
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

const problems = [
  {
    icon: Layers3,
    title: "Your ideas are scattered",
    description:
      "You have thoughts in your notes app, saved posts, browser tabs, documents and conversations. Some are connected, but the connections are not always obvious. Map Tree gives you a visual space to:",
    helps: [
      "Bring related thoughts together around a starting idea.",
      "See how different topics and questions connect.",
      "Keep your exploration organised in one visual map.",
    ],
  },
  {
    icon: GitBranch,
    title: "You have an idea, but don't know where to take it",
    description:
      "Sometimes you know what you want to talk about, but the first angle that comes to mind is not the only one worth exploring. You might have a topic, a customer problem or an interesting observation without knowing what else it could become.",
    helps: [
      "Explore different perspectives around the same idea.",
      "Discover related questions and possible subtopics.",
      "Move beyond the first angle that comes to mind.",
    ],
  },
  {
    icon: Search,
    title: "Building content clusters feels difficult",
    description:
      "A strong content cluster needs more than a collection of loosely related topics. You need to understand the connections between them. Whether you are planning content around a product, a campaign, a niche or a broader subject, Map Tree helps you to:",
    helps: [
      "Break a broad topic into smaller, connected areas.",
      "Explore supporting questions and subtopics.",
      "Identify different directions for future content.",
    ],
  },
  {
    icon: Target,
    title: "Your content keeps coming from one angle",
    description:
      "You can talk about the same subject in different ways without repeating the same message. A topic can have educational, practical, personal, comparative and problem-solving angles. Map Tree helps you see those possibilities before deciding what to create.",
    helps: [
      "Explore different ways to approach a subject.",
      "Find fresh angles for an existing topic.",
      "Develop multiple content directions from one idea.",
    ],
  },
  {
    icon: Lightbulb,
    title: "You have research, but turning it into content is another task",
    description:
      "Research can give you facts, questions, insights and useful observations. But knowing what to do with all that information is a different challenge. Map Tree gives you room to organise, identify interesting branches and develop selected ideas into content.",
    helps: [
      "Turn interesting observations into ideas worth exploring.",
      "Connect related questions and audience concerns.",
      "Develop selected branches into editable social content.",
    ],
  },
  {
    icon: Workflow,
    title: "You lose track of ideas you want to revisit",
    description:
      "Not every idea needs to become a post immediately. Some need more thought, some belong to another campaign, and others might become useful later. Instead of abandoning your exploration once you finish drafting, Map Tree gives you a workspace where your maps and ideas can remain part of your content development process.",
    helps: [
      "Keep your maps available for future exploration.",
      "Return to branches you have not developed yet.",
      "Build on previous thinking instead of starting from scratch.",
    ],
  },
];



function ProblemDeck() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<"next" | "previous" | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const activeProblem = problems[activeIndex];

  if (!activeProblem) return null;

  const navigateCard = (direction: "next" | "previous") => {
    if (isAnimating) return;

    if (direction === "next" && activeIndex === problems.length - 1) return;
    if (direction === "previous" && activeIndex === 0) return;

    setExitDirection(direction);
    setIsAnimating(true);

    setTimeout(() => {
      setActiveIndex((current) =>
        direction === "next" ? current + 1 : current - 1
      );

      setExitDirection(null);
      setIsAnimating(false);
    }, 400);
  };

  return (
    <section className="mt-20 w-full text-left">
      {/* Introduction */}
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-purple">
          Why Map Tree exists
        </span>

        <h2 className="mt-3 font-display text-2xl font-bold text-foreground sm:text-3xl">
          More ideas aren't always the problem. Knowing what to do with them can be.
        </h2>

        <div className="mt-5 space-y-4 text-base leading-8">
          <p className="text-muted-foreground">
            If you work with content, you probably know the feeling. You
            have a topic to explore, a campaign to plan or a subject you
            want to become known for. But between the initial thought and
            the finished content, there are several decisions to make.
          </p>

          <p className="text-muted-foreground">
            What else can you say about it? Which related questions matter?
            How do you break a broad subject into useful content clusters?
            And how do you keep track of all the directions you discover?
          </p>

          <p className="text-foreground">
            Map Tree is designed to help with those parts of the process.
            Here are some of the situations where it can come in.
          </p>
        </div>
      </div>

      {/* Stacked problem cards */}
      <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1">
        {problems.map((problem, index) => {
          const offset = index - activeIndex;
          const isFront = offset === 0;
          const isVisible = offset >= 0 && offset <= 2;

          let transform = isFront
            ? "translateY(0) scale(1)"
            : `translateY(${offset * 14}px) scale(${1 - offset * 0.04})`;

          let opacity = isVisible ? 1 : 0;

          if (isFront && exitDirection === "next") {
            transform = "translateX(115%) translateY(-25px) rotate(12deg) scale(0.9)";
            opacity = 0;
          }

          if (isFront && exitDirection === "previous") {
            transform = "translateX(-115%) translateY(-25px) rotate(-12deg) scale(0.9)";
            opacity = 0;
          }

          return (
            <article
              key={problem.title}
              className="col-start-1 row-start-1"
              aria-label={`Situation ${index + 1} of ${problems.length}`}
              aria-hidden={!isFront}
              style={{
                transform,
                opacity,
                zIndex: problems.length - offset,
                transition: isFront && isAnimating
                  ? "transform 400ms ease, opacity 350ms ease"
                  : "transform 400ms ease, opacity 350ms ease",
                pointerEvents: isFront && !isAnimating ? "auto" : "none",
              }}
            >
              <div className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-9">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple">
                    SITUATION 0{index + 1} / 06
                  </span>

                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-mist text-purple">
                    <problem.icon className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="mt-6 font-display text-xl font-bold text-foreground sm:text-2xl">
                  {problem.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                  {problem.description}
                </p>

                <div className="mt-6 rounded-2xl bg-purple-mist/70 p-5">
                  <p className="text-sm font-semibold text-foreground">
                    Where Map Tree helps
                  </p>

                  <ul className="mt-3 space-y-2">
                    {problem.helps.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-6 text-foreground"
                      >
                        <span className="text-purple">✓</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card navigation */}
                <div className="mt-7 flex items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={activeIndex === 0 || isAnimating}
                    onClick={() => navigateCard("previous")}
                  >
                    <ArrowLeft className="mr-1 h-4 w-4" />
                    Previous
                  </Button>

                  <span className="text-xs text-muted-foreground">
                    {activeIndex + 1} of {problems.length}
                  </span>

                  <Button
                    size="sm"
                    disabled={activeIndex === problems.length - 1 || isAnimating}
                    onClick={() => navigateCard("next")}
                  >
                    Next
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>
          );
        })}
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
            <Link to="/app" className="no-underline">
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
        
        
        <ProblemDeck />

        <section className="mx-auto mt-20 w-full max-w-5xl px-4 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            See Map Tree in action
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Take a look at how one idea can grow into multiple content angles, ready to develop and share.
          </p>

          <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-black shadow-node">
            <video
              controls
              preload="auto"
              playsInline
              className="block aspect-video w-full object-contain"
            >
              <source src="/map-tree-demo.mp4.mp4" type="video/mp4" />
              Your browser does not support the video element.
            </video>
          </div>
        </section>

        <section className="mt-20 w-full rounded-3xl border border-border bg-card px-6 py-12 text-center shadow-node sm:px-12">
          <h2 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            Give your next idea room to grow.
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Start with one thought. Explore the possibilities and develop different
            ideas angles worth sharing. Then, ship to Buffer.
          </p>

          <Button asChild size="lg" className="mt-6 h-12 rounded-2xl px-8">
            <Link to="/app" className="no-underline">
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
