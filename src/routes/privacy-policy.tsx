
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Map Tree" },
      {
        name: "description",
        content:
          "Learn how Map Tree handles your account, ideas, generated content, AI and web research services, and Buffer connection.",
      },
      { property: "og:title", content: "Privacy Policy — Map Tree" },
      {
        property: "og:description",
        content:
          "How Map Tree collects, uses and stores your information, and the choices available to you.",
      },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/privacy-policy" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/privacy-policy" }],
  }),
  component: PrivacyPolicyPage,
});

const sections: { title: string; body: string[] }[] = [
  {
    title: "Your account",
    body: [
      "To use Map Tree, you create an account with your email address and a password. Your email address is used for sign-in, account confirmation and account-related messages such as password resets.",
      "Authentication is handled through our authentication provider. Passwords are not stored in readable form by Map Tree.",
    ],
  },
  {
    title: "Ideas, maps and generated content",
    body: [
      "When you use Map Tree, we process the information you provide, including your starting idea and any optional audience or region details. The app uses this information to explore related topics, questions and content angles.",
      "If you generate social content, the information processed can also include the selected topic or angle, any additional notes, your chosen platform and content format, and the audience or region details you provide.",
      "Your maps, generated content and posts you choose to save are stored in your account so you can return to them later. This information is associated with your account.",
    ],
  },
  {
    title: "AI and web research services",
    body: [
      "Map Tree uses an AI service through the Lovable AI gateway to help generate topic maps and social content. When you create a map, your starting idea and any audience or region details you provide are sent to the AI service, together with relevant research findings.",
      "For web research, Map Tree uses Perplexity Search through the Lovable connector gateway. The search query is based on your starting idea and optional audience information. Perplexity returns relevant web page titles, which are passed to the AI service to help inform the generated topic map.",
      "When you generate a social post, the information sent to the AI service includes your starting idea, selected topic or angle, optional notes, audience and region details, and your chosen platform and content format.",
      "These services process the information they receive to provide their respective features. Their handling of that information is also subject to their own privacy policies and service terms.",
    ],
  },
  {
    title: "Connecting Buffer",
    body: [
      "Connecting Buffer is optional. If you choose to connect your account, you are redirected to Buffer to authorise access. Map Tree uses Buffer's OAuth authorisation process to establish the connection.",
      "After authorisation, Map Tree stores your Buffer access token, refresh token, token expiry information, organisation ID and relevant channel details in its database. These credentials are accessed through server-side operations and are not stored in your browser.",
      "Map Tree uses the access token to retrieve your Buffer organisations and channels and to save content when you choose to send a draft or Idea to Buffer. Access tokens are refreshed when necessary.",
      "You can disconnect Buffer from within Map Tree. Disconnecting deletes the stored Buffer connection from Map Tree's database. If a connection can no longer be refreshed, the app also deletes the expired connection so you can reconnect.",
      "Disconnecting Buffer from Map Tree does not delete content already sent to Buffer or necessarily revoke the app's authorisation within Buffer. You can also manage or revoke connected applications through your Buffer account settings.",
    ],
  },
  {
    title: "Information sent to Buffer",
    body: [
      "When you choose to save a post as a draft, Map Tree sends the selected content and Buffer channel information to Buffer. When you choose to save an Idea, the selected content and your Buffer organisation information are sent to Buffer.",
      "Map Tree may also store the Buffer content identifier, selected channel identifier and save status alongside the corresponding saved post in your Map Tree account.",
      "Once content has been sent to Buffer, its storage and handling are governed by Buffer's own privacy policy and terms. Buffer manages its own drafting, scheduling and publishing features. Map Tree does not publish posts directly.",
    ],
  },
  {
    title: "Third-party services",
    body: [
      "Map Tree relies on third-party services to operate. These include Supabase for account authentication and database storage, the Lovable AI gateway for AI-powered generation, Perplexity Search through the Lovable connector gateway for web research, and Buffer if you choose to connect your account.",
      "Information is shared with these services only as needed to provide the features you use. Each provider processes information under its own privacy policy and applicable terms.",
    ],
  },
  {
    title: "Storage and security",
    body: [
      "Map Tree stores account information, saved maps, posts and Buffer connection details in its cloud database. Access to Buffer credentials is restricted to server-side operations using a privileged database connection.",
      "We take steps to limit access to stored information and protect the data used to operate the app. However, no online service or method of electronic storage can guarantee complete security.",
    ],
  },
  {
    title: "Deleting your data",
    body: [
      "You can delete individual maps and saved posts within Map Tree where those options are available. You can also disconnect Buffer to delete the Buffer connection details stored by Map Tree.",
      "To request deletion of your account and associated information, contact the app owner and request account deletion. Content already sent to Buffer is managed separately and must be deleted through Buffer.",
      "Deleting information from Map Tree does not automatically delete copies held by third-party services or content you have already saved to Buffer.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "This Privacy Policy may be updated as Map Tree develops or its services change. Any updates will be published on this page with a revised date.",
    ],
  },
];

function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-lg">
            🌱
          </span>
          <span className="font-display text-lg font-semibold text-foreground">
            Map Tree
          </span>
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">
          Privacy Policy
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Last updated: 9 November 2026
        </p>

        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          This Privacy Policy explains what information Map Tree collects,
          how it is used and stored, which third-party services are involved,
          and the choices available to you.
        </p>

        <div className="mt-8 space-y-4">
          {sections.map((s) => (
            <section
              key={s.title}
              className="rounded-3xl border border-border bg-card p-6 shadow-node"
            >
              <h2 className="font-display text-xl font-semibold text-foreground">
                {s.title}
              </h2>

              {s.body.map((p) => (
                <p
                  key={p.slice(0, 24)}
                  className="mt-3 text-sm leading-relaxed text-muted-foreground"
                >
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>

      
<footer className="border-t border-border py-6 text-center">
  <nav className="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground">
    <Link to="/" className="transition-colors hover:text-foreground">
      Home
    </Link>

    <Link to="/about" className="transition-colors hover:text-foreground">
      About
    </Link>

    <Link to="/auth" className="transition-colors hover:text-foreground">
      Sign in
    </Link>
  </nav>

  <p className="mt-4 text-xs text-muted-foreground">
    © {new Date().getFullYear()} Map Tree
  </p>
</footer>
    </div>
  );
}
