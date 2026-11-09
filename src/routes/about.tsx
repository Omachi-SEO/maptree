
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Network,
  Search,
  Layers3,
  Lightbulb,
  Workflow,
  FolderHeart,
  Send,
  Sparkles,
  Compass,
  BrainCircuit,
  Target,
  PanelsTopLeft,
  GitBranch,
  PenLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Map Tree | Explore ideas, discover possibilities" },
      {
        name: "description",
        content:
          "Discover how Map Tree combines mind mapping and query fan-out thinking to help you explore ideas, build content clusters and develop social content.",
      },
    ],
  }),
  component: AboutPage,
});

const problems = [
  {
    icon: Layers3,
    title: "Your ideas are scattered",
    description:
      "You have thoughts in your notes app, saved posts, browser tabs, documents and conversations. Some are connected, but the connections are not always obvious. Map Tree gives you a visual space to bring an idea together, explore its connections and organise the directions you might want to develop.",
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
      "A strong content cluster needs more than a collection of loosely related topics. You need to understand the connections between them. Whether you are planning content around a product, a campaign, a niche or a broader subject, Map Tree helps you explore the smaller ideas that sit beneath the bigger one.",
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
      "Research can give you facts, questions, insights and useful observations. But knowing what to do with all that information is a different challenge. Map Tree gives you room to organise what you have discovered, identify interesting branches and develop selected ideas into content.",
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

const platforms = ["LinkedIn", "Instagram", "Facebook", "X", "TikTok"];

const formats = [
  {
    name: "Carousel",
    description:
      "Organise an idea into connected slides that take your audience through a topic.",
  },
  {
    name: "Long-form post",
    description:
      "Explore an idea in greater depth, with context, explanation and supporting points.",
  },
  {
    name: "Short-form post",
    description:
      "Communicate one focused thought or takeaway in a concise post.",
  },
  {
    name: "Thread",
    description:
      "Develop a connected sequence of posts that explores an idea step by step.",
  },
  {
    name: "Caption",
    description:
      "Create supporting copy for a visual or video you want to share.",
  },
];

const faqs = [
  {
    question: "What is the difference between a map and a content draft?",
    answer:
      "Your map is the visual space where your original idea, branches, topic clusters and related questions are organised. A content draft is something you develop from a selected idea or branch. You can explore and organise your map without having to turn every branch into a post.",
  },
  {
    question: "Do I have to generate content from every branch?",
    answer:
      "No. Map Tree is first a space for exploring and organising ideas. You choose which branches are worth developing. You can keep exploring your map without generating a single post.",
  },
  {
    question: "Can I edit the content Map Tree generates?",
    answer:
      "Yes. Generated content is a starting point, not a finished piece you must publish as it is. You can edit the draft, regenerate it or copy it before deciding what to do with it.",
  },
  {
    question: "Can I save my work in Map Tree?",
    answer:
      "Yes. You can keep your maps in Map Tree and save developed content to your content library. This gives you a place to return to your ideas and drafts as your content plans evolve.",
  },
  {
    question: "How does the Buffer connection work?",
    answer:
      "When you connect your Buffer account, you can send developed content to Buffer as an idea or draft. You can then continue working on it in Buffer, including editing, scheduling and publishing. Map Tree does not automatically publish your content.",
  },
  {
    question: "Does Map Tree only work for SEO professionals?",
    answer:
      "No. SEO thinking helped shape the way Map Tree explores topics and their connections, but the workspace is for anyone who develops ideas and creates social content. Creators, marketers, founders, strategists and content teams can all use it.",
  },
];

function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-semibold text-foreground no-underline"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-lg">
            🌱
          </span>
          Map Tree
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link
            to="/"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            to="/auth"
            className="text-foreground transition-colors hover:text-purple"
          >
            Sign in
          </Link>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
        {/* Introduction */}
        <section className="mx-auto max-w-3xl pb-16 pt-12 text-center sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-purple/30 bg-purple-mist px-3 py-1 text-xs font-semibold text-purple-ink">
            <Sparkles className="h-3.5 w-3.5" />
            Get to know Map Tree
          </span>

          <h1 className="mt-6 font-display text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Your ideas don't have to grow in just one direction.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            You start with an idea. Then another thought comes up. A related
            question leads to a new topic, which opens up a different
            perspective. Before long, there is much more to explore than the
            original idea suggested.
          </p>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-foreground">
            Map Tree gives those possibilities somewhere to grow. It is a
            mind-mapping and social content development workspace that helps
            you explore connections, organise ideas and develop the directions
            worth sharing.
          </p>

          <Button asChild size="lg" className="mt-8 h-12 rounded-2xl px-8">
            <Link to="/auth" className="no-underline">
              Map my first idea
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </section>

        {/* Product origin */}
        <section className="rounded-3xl border border-purple/20 bg-purple-mist p-6 sm:p-10">
          <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-purple">
                Where it started
              </span>
              <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
                Born from a Buffer Commit 2026 project.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
                Map Tree grew out of a project developed for Buffer Commit
                2026. The original thinking was simple: what if creating
                content did not always have to start with a blank page or end
                with the first idea that came to mind?
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                I wanted to explore a more visual way to develop ideas. A
                space where you could start with one thought, see its
                connections, follow different branches and decide which
                directions were worth turning into content.
              </p>
              <p className="mt-3 text-sm leading-7 text-foreground sm:text-base">
                That exploration became Map Tree: a workspace for thinking
                beyond the first angle and giving ideas room to grow.
              </p>
            </div>

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border border-purple/20 bg-card text-purple shadow-node sm:h-28 sm:w-28">
              <Network className="h-12 w-12" strokeWidth={1.4} />
            </div>
          </div>
        </section>

        {/* Problems */}
        <section className="mt-24">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple">
              Why Map Tree exists
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              More ideas aren't always the problem. Knowing what to do with
              them can be.
            </h2>
            <p className="mt-5 text-base leading-8 text-muted-foreground">
              If you work with content, you probably know the feeling. You
              have a topic to explore, a campaign to plan or a subject you
              want to become known for. But between the initial thought and
              the finished content, there are several decisions to make.
            </p>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              What else can you say about it? Which related questions matter?
              How do you break a broad subject into useful content clusters?
              And how do you keep track of all the directions you discover?
            </p>
            <p className="mt-4 text-base leading-8 text-foreground">
              Map Tree is designed to help with those parts of the process.
              Here are some of the situations where it can come in.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {problems.map((problem, index) => (
              <article
                key={problem.title}
                className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-purple">
                    0{index + 1}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-mist text-purple">
                    <problem.icon className="h-5 w-5" />
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-semibold">
                  {problem.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {problem.description}
                </p>

                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-purple">
                    Where Map Tree helps
                  </p>
                  <ul className="mt-3 space-y-2">
                    {problem.helps.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-sm leading-6 text-foreground"
                      >
                        <span className="mt-1 text-purple">✦</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Query fan-out and mind mapping */}
        <section className="mt-24 grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-purple">
              The thinking behind the map
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Think beyond the seed idea.
            </h2>

            <p className="mt-5 text-base leading-8 text-muted-foreground">
              One of the ideas behind Map Tree comes from query fan-out, a
              concept familiar in modern search and AI search discussions.
              Rather than looking at a search query in isolation, query
              fan-out explores related queries and subtopics to understand
              the wider subject.
            </p>

            <p className="mt-4 text-base leading-8 text-muted-foreground">
              I bring that way of thinking into content exploration, alongside
              mind mapping. Start with a central idea, expand into related
              questions and topics, and make the connections visible.
            </p>

            <p className="mt-4 text-base leading-8 text-muted-foreground">
              My background in SEO has shaped this approach. Content research
              is not just about finding a keyword and writing a page. It also
              involves understanding search intent, related questions,
              supporting topics and the different ways people approach a
              subject.
            </p>

            <p className="mt-4 text-base leading-8 text-foreground">
              Map Tree makes that exploration more visual. Instead of keeping
              every thought in a separate note, you can see how the branches
              connect and decide which ones deserve more attention.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-5 shadow-node sm:p-7">
            <div className="mb-5 flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-purple" />
              <h3 className="font-display text-lg font-semibold">
                One idea. Different directions.
              </h3>
            </div>

            <div className="mx-auto max-w-xs rounded-2xl border border-purple/30 bg-purple-mist p-4 text-center">
              <span className="text-xs font-semibold uppercase tracking-wide text-purple">
                Seed idea
              </span>
              <p className="mt-2 font-semibold">
                Content marketing for SaaS
              </p>
            </div>

            <div className="my-3 flex justify-center">
              <GitBranch className="h-7 w-7 rotate-90 text-purple" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  title: "Audience needs",
                  items: ["Customer questions", "Pain points"],
                },
                {
                  title: "Content clusters",
                  items: ["Topic groups", "Supporting topics"],
                },
                {
                  title: "Search insights",
                  items: ["Search intent", "Related queries"],
                },
                {
                  title: "Content angles",
                  items: ["How-to ideas", "Industry perspectives"],
                },
              ].map((branch) => (
                <div
                  key={branch.title}
                  className="rounded-2xl border border-border bg-background p-3 sm:p-4"
                >
                  <p className="text-sm font-semibold text-purple">
                    {branch.title}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {branch.items.map((item) => (
                      <li
                        key={item}
                        className="rounded-lg bg-card px-2 py-2 text-xs text-muted-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
              An illustration of how one starting topic can open up several
              connected areas to explore.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="mt-24 rounded-3xl border border-border bg-card p-6 shadow-node sm:p-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple">
              From exploration to creation
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              How Map Tree works
            </h2>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              You don't have to figure out every content angle before you
              begin. Map Tree helps you explore the possibilities first, then
              gives you the tools to develop the ideas you choose.
            </p>
          </div>

          <div className="mt-9 space-y-7">
            {[
              {
                number: "01",
                title: "Enter your starting idea",
                text: "Begin with a topic, question, problem or thought you want to explore. This becomes the root of your map.",
              },
              {
                number: "02",
                title: "Grow the branches",
                text: "Explore the related topics, questions, pain points and angles that emerge from your starting idea. Your map gives you a visual overview of how those ideas connect.",
              },
              {
                number: "03",
                title: "Choose a direction",
                text: "Select a branch that interests you. You can keep researching and organising your ideas, or move into content development when you are ready.",
              },
              {
                number: "04",
                title: "Develop your content",
                text: "Choose a platform and a content format. Map Tree generates an editable draft guided by the idea you selected, giving you something to refine rather than another blank page.",
              },
              {
                number: "05",
                title: "Save what you have created",
                text: "Keep your map in Map Tree, save developed posts to your content library or send ideas and drafts to your connected Buffer account.",
              },
            ].map((step, index) => (
              <div
                key={step.number}
                className="grid gap-3 border-b border-border pb-7 last:border-0 last:pb-0 sm:grid-cols-[64px_1fr]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-mist text-sm font-bold text-purple">
                  {step.number}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Platforms and formats */}
        <section className="mt-24">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple">
              Develop content your way
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Different platforms. Different ways to tell the story.
            </h2>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              The same idea can become different kinds of content depending
              on where you want to share it and what you want to communicate.
              Choose your platform and format separately when developing an
              idea in Map Tree.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-mist text-purple">
                <PanelsTopLeft className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">
                Choose your platform
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Select the social platform you are creating content for.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {platforms.map((platform) => (
                  <span
                    key={platform}
                    className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-mist text-purple">
                <PenLine className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold">
                Choose your content format
              </h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Decide how you want to express the selected idea.
              </p>
              <div className="mt-5 space-y-3">
                {formats.map((format) => (
                  <div
                    key={format.name}
                    className="rounded-xl border border-border bg-background p-3"
                  >
                    <h4 className="text-sm font-semibold">{format.name}</h4>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {format.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Saving and Buffer */}
        <section className="mt-24 grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-purple/20 bg-purple-mist p-6 sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-purple">
              <FolderHeart className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">
              Your map stays part of your workspace.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Your map is more than a temporary brainstorming exercise. It
              brings your starting idea, branches and discoveries together
              in one place. Save your maps in Map Tree, return to them and
              continue exploring as new ideas come up.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              You can also save the content you develop to your content
              library, keeping your exploration and your drafts connected.
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-mist text-purple">
              <Send className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-bold">
              From Map Tree to Buffer.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              When you connect your Buffer account, you can send selected
              ideas and developed drafts from Map Tree to Buffer. That way,
              you can move from exploring and creating to managing your
              content workflow without having to start all over again.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Buffer remains where you continue editing, scheduling and
              publishing your content.
            </p>
          </div>
        </section>

        {/* FAQs */}
        <section className="mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple">
              A few things you might be wondering
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              A little more about exploring, developing and managing your
              ideas with Map Tree.
            </p>
          </div>

          <div className="mx-auto mt-9 max-w-3xl space-y-3">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-border bg-card p-5 shadow-node"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  <span>{faq.question}</span>
                  <span className="text-xl text-purple transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 border-t border-border pt-4 text-sm leading-7 text-muted-foreground">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mt-24 rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-node sm:px-12">
          <Compass className="mx-auto h-9 w-9 text-purple" />
          <h2 className="mt-5 font-display text-2xl font-bold sm:text-3xl">
            Ready to see where your next idea goes?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
            Your next idea doesn't have to stay in one lane. Explore its
            branches, discover new possibilities and develop the directions
            worth sharing.
          </p>
          <Button asChild size="lg" className="mt-7 h-12 rounded-2xl px-8">
            <Link to="/auth" className="no-underline">
              Start mapping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-8 text-center">
        <Link
          to="/"
          className="font-display text-sm font-semibold text-foreground no-underline"
        >
          Map Tree
        </Link>
        <p className="mt-2 text-xs text-muted-foreground">
          Explore ideas. Discover possibilities. Create your way.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Map Tree
        </p>
      </footer>
    </div>
  );
}
