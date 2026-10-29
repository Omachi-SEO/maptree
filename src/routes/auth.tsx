import { createFileRoute, redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { useServerFn } from "@tanstack/react-start";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Content Map Tree" },
      { name: "description", content: "Sign in to map your ideas into trees of social content." },
      { property: "og:title", content: "Sign in — Content Map Tree" },
      { property: "og:description", content: "Sign in to map your ideas into trees of social content." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    // Already signed in? Go straight to the tool.
    return null;
  },
  component: AuthPage,
});

function redirectToApp() {
  return createServerFn({ method: "POST" }).handler(() => null);
}

function AuthPage() {
  const goToApp = useServerFn(redirectToApp);
  void goToApp;

  const [mode, setMode] = useReducerish<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const search = Route.useSearch() as { redirect?: string };

  const afterAuth = () => {
    const target = search.redirect?.startsWith("/") ? search.redirect : "/app";
    router.navigate({ to: target, replace: true });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw new Error(signUpError.message);
        if (data.session) {
          afterAuth();
          return;
        }
        setNotice("Check your email — click the confirmation link to activate your account.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw new Error(signInError.message);
        afterAuth();
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <a href="/" className="mb-8 flex items-center justify-center gap-2 no-underline">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-lg">🌱</span>
          <span className="font-display text-xl font-semibold text-foreground">Content Map Tree</span>
        </a>
        <Card className="rounded-3xl border-border shadow-panel">
          <CardHeader>
            <CardTitle className="text-2xl">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </CardTitle>
            <CardDescription>
              {mode === "signin"
                ? "Sign in to keep mapping ideas into social content."
                : "Sign up with email to start mapping ideas into social content."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              {notice ? (
                <p className="rounded-xl bg-green-soft px-3 py-2 text-sm text-green-ink">{notice}</p>
              ) : null}
              <Button type="submit" className="w-full rounded-xl" disabled={busy}>
                {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError(null);
                setNotice(null);
              }}
              className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground"
            >
              {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Small local helper to avoid another dependency import.
function useReducerish<T extends string>(initial: T) {
  return useState<T>(initial);
}
