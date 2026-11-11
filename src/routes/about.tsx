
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
  "Understand the Map Tree model. How it combines query fan-out, mind mapping and AI-assisted research to help you understand your audience, explore ideas and develop social content.",
      },
    ],
  }),
  component: AboutPage,
});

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


        {/* The model behind the map */}
<section className="mt-24 grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
  <div>
    <span className="text-xs font-semibold uppercase tracking-wider text-purple">
      The model behind the map
    </span>

    <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
      Think beyond the idea you started with.
    </h2>

    <p className="mt-5 text-base leading-8 text-muted-foreground">
      One of the models that shaped the structure of Map Tree is query
      fan-out. It starts with an initial query or idea and expands into
      related questions, subtopics and perspectives. Instead of exploring
      only the starting point, it opens up the wider subject and the
      different directions worth investigating.
    </p>

    <p className="mt-4 text-base leading-8 text-muted-foreground">
      Alongside that is mind mapping, a visual way of organising thoughts
      around a central idea. It helps you see how different topics connect,
      group related thoughts and follow branches without losing sight of
      the bigger picture.
    </p>

    <p className="mt-4 text-base leading-8 text-muted-foreground">
      These two approaches work together in Map Tree. Query fan-out informs
      how an idea can expand, while mind mapping gives those connections
      a visual structure you can explore.
    </p>

    <p className="mt-4 text-base leading-8 text-foreground">
      The result is a space where you can move beyond your first thought,
      make connections visible and explore different possibilities before
      deciding what to create.
    </p>
  </div>

  <div className="rounded-3xl border border-border bg-card p-5 shadow-node sm:p-7">
    <div className="mb-5 flex items-center gap-2">
      <BrainCircuit className="h-5 w-5 text-purple" />
      <h3 className="font-display text-lg font-semibold">
        Two approaches. One expanding map.
      </h3>
    </div>

    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl border border-purple/20 bg-purple-mist p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-card text-purple">
          <Search className="h-5 w-5" />
        </div>
        <h4 className="mt-4 font-semibold">Query fan-out</h4>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Expands a starting idea into related queries, questions,
          subtopics and perspectives.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-background p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-mist text-purple">
          <Network className="h-5 w-5" />
        </div>
        <h4 className="mt-4 font-semibold">Mind mapping</h4>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Organises those thoughts visually so you can see relationships
          and explore different branches.
        </p>
      </div>
    </div>

    <div className="my-5 flex justify-center">
      <GitBranch className="h-7 w-7 rotate-90 text-purple" />
    </div>

    <div className="rounded-2xl border border-purple/30 bg-purple-mist p-4 text-center">
      <span className="text-xs font-semibold uppercase tracking-wide text-purple">
        Starting idea
      </span>
      <p className="mt-2 font-semibold">Content marketing for SaaS</p>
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
          title: "Topic clusters",
          items: ["Related subjects", "Supporting topics"],
        },
        {
          title: "Search insights",
          items: ["Search intent", "Related queries"],
        },
        {
          title: "Content angles",
          items: ["How-to ideas", "Different perspectives"],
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
      Query fan-out helps expand the exploration. Mind mapping helps
      organise the connections.
    </p>
  </div>
</section>

        {/* Research and AI */}
<section className="mt-24">
  <div className="max-w-3xl">
    <span className="text-xs font-semibold uppercase tracking-wider text-purple">
      Research and AI behind Map Tree
    </span>

    <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
      Understand the conversation before you create for it.
    </h2>

    <p className="mt-5 text-base leading-8 text-muted-foreground">
      Creating useful content starts with understanding the environment
      you are creating it for. What are people talking about? What
      questions keep coming up? What are customers struggling with?
      Which problems are they trying to solve?
    </p>

    <p className="mt-4 text-base leading-8 text-muted-foreground">
      These conversations can reveal much more than a list of topics.
      They offer context about your audience, their interests, their
      frustrations and the things they want to understand better.
      Map Tree brings research into the idea exploration process so
      you have more context to work with than the idea you started with.
    </p>
  </div>

  <div className="mt-10 grid gap-4 sm:grid-cols-2">
    <article className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-7">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-mist text-purple">
        <Search className="h-6 w-6" />
      </div>

      <h3 className="mt-5 font-display text-xl font-semibold">
        Research what is happening around your audience
      </h3>

      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        Explore relevant information, public discussions and conversations
        across the web, including social content where available. Look
        beyond the subject itself to understand what people are asking,
        discussing and experiencing.
      </p>

      <ul className="mt-5 space-y-3">
        {[
          "Questions people are asking",
          "Customer pain points and frustrations",
          "Topics and conversations gaining attention",
          "The language people use to describe their problems",
        ].map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6">
            <span className="mt-1 text-purple">✦</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>

    <article className="rounded-3xl border border-border bg-card p-6 shadow-node sm:p-7">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-mist text-purple">
        <Sparkles className="h-6 w-6" />
      </div>

      <h3 className="mt-5 font-display text-xl font-semibold">
        Use AI to explore and connect the insights
      </h3>

      <p className="mt-3 text-sm leading-7 text-muted-foreground">
        Map Tree uses a Perplexity-powered research environment to help
        explore relevant information and uncover useful directions.
        AI supports the process by helping interpret the research,
        connect related ideas and expand the possibilities around
        your starting topic.
      </p>

      <ul className="mt-5 space-y-3">
        {[
          "Bring related information and questions together",
          "Explore different perspectives on a subject",
          "Identify possible content opportunities",
          "Develop selected ideas into social content",
        ].map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-6">
            <span className="mt-1 text-purple">✦</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </article>
  </div>

  <div className="mt-5 rounded-3xl border border-purple/20 bg-purple-mist p-6 sm:p-8">
    <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-start">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card text-purple">
        <Lightbulb className="h-6 w-6" />
      </div>

      <div>
        <h3 className="font-display text-xl font-semibold">
          AI is part of the process. It isn't the whole process.
        </h3>

        <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
          Research gives your ideas context. AI helps you explore and
          connect what you discover. Mind mapping gives those connections
          a structure you can work with. But you still decide what matters,
          which direction is relevant to your audience and what is worth
          creating.
        </p>

        <p className="mt-3 text-sm leading-7 text-foreground sm:text-base">
          Map Tree is built to support your thinking, not replace it.
          The aim is to help you create with a better understanding of
          the conversations and needs surrounding your subject.
        </p>
      </div>
    </div>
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
  <nav className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
    <Link to="/" className="transition-colors hover:text-foreground">
      Home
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
