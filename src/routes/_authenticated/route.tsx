
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      throw new Error(`Could not check your session: ${error.message}`);
    }

    if (!data.session) {
      throw redirect({ to: "/auth" });
    }
  },
  component: () => <Outlet />,
});
