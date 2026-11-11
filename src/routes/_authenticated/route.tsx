
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw new Error(`Could not check your session: ${error.message}`);
    }

    if (!data.session) {
      const { error: anonymousError } =
        await supabase.auth.signInAnonymously();

      if (anonymousError) {
        throw new Error(
          `Could not start a guest session: ${anonymousError.message}`
        );
      }
    }
  },
  component: () => <Outlet />,
});
