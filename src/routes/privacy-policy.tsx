import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Content Map Tree" },
      {
        name: "description",
        content:
          "How Content Map Tree handles your account, generated ideas, Buffer connection and the data you send to Buffer.",
      },
      { property: "og:title", content: "Privacy Policy — Content Map Tree" },
      {
        property: "og:description",
        content: "What data Content Map Tree stores, which services it uses and how to delete your data.",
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
      "To use Content Map Tree you create an account with your email address and a password. We use your email to sign you in, confirm your account and send account-related messages such as password resets.",
      "Passwords are handled by our authentication provider and are never stored in readable form by the app.",
    ],
  },
  {
    title: "Ideas, maps and generated content",
    body: [
      "When you map an idea, we store the idea, any optional audience and region you enter, the resulting tree of topics and questions, and any posts you generate, edit or save. This lets you revisit your maps later.",
      "This content is linked to your account and is only visible to you while signed in.",
    ],
  },
  {
    title: "Connecting Buffer",
    body: [
      "Connecting Buffer is optional. When you connect, you are sent to Buffer to approve access. Buffer then gives the app an access token that lets it read your Buffer organisations and channels, and create drafts and Ideas on your behalf.",
      "We store this token on our servers, never in your browser, together with the list of channels needed to let you choose where to save. We only use it when you choose to save content to Buffer.",
      "You can disconnect Buffer at any time from the app header. You can also revoke access from your Buffer account settings.",
    ],
  },
  {
    title: "Information sent to Buffer",
    body: [
      "When you click save, the post text you edited and the channel you selected are sent to Buffer as a draft or an Idea. Once in Buffer, that content is handled under Buffer's own privacy policy. Content Map Tree does not schedule or publish posts itself.",
    ],
  },
  {
    title: "Third-party services",
    body: [
      "We rely on a small number of providers to run the app: a cloud hosting and database provider that stores your account and saved content, an AI service that generates topic trees and post drafts from the text you submit, a web research service that may receive your idea, audience and region to find related questions, and Buffer, only if you connect it.",
      "Text you submit for mapping or post generation is sent to these AI and research services so they can produce results. We do not sell your data or use it for advertising.",
    ],
  },
  {
    title: "Storage and security",
    body: [
      "Your data is stored in our cloud database. Access rules ensure each signed-in user can only read and change their own maps, posts and Buffer connection. Buffer tokens are only used on the server.",
      "No online service can guarantee complete security, but we limit what we collect to what the app needs to work.",
    ],
  },
  {
    title: "Deleting your data",
    body: [
      "You can delete individual maps and saved posts inside the app at any time, and disconnect Buffer to remove the stored connection.",
      "To delete your whole account and all associated data, contact the app owner using the email address you signed up with and ask for account deletion. Content already saved to Buffer must be deleted in Buffer.",
    ],
  },
  {
    title: "Changes to this policy",
    body: ["If this policy changes, we will update this page and the date below."],
  },
];

function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
        <Link to="/" className="flex items-center gap-2 no-underline">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-lg">🌱</span>
          <span className="font-display text-lg font-semibold text-foreground">Content Map Tree</span>
        </Link>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: 1 November 2026</p>
        <p className="mt-6 text-base leading-relaxed text-muted-foreground">
          This page explains what information Content Map Tree collects, how it is used, and the choices you have.
        </p>

        <div className="mt-8 space-y-4">
          {sections.map((s) => (
            <section key={s.title} className="rounded-3xl border border-border bg-card p-6 shadow-node">
              <h2 className="font-display text-xl font-semibold text-foreground">{s.title}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 24)} className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Content Map Tree</Link> · Privacy Policy
      </footer>
    </div>
  );
}
