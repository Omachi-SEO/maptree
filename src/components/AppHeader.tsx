import { Link, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Link2, LogOut, Map as MapIcon, Library, Trash2, Unplug } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { deleteMap, type ContentMapDTO } from "@/lib/maps.functions";
import { bufferStatus, disconnectBuffer } from "@/lib/buffer.functions";

interface AppHeaderProps {
  email: string | null;
  maps: ContentMapDTO[];
  activeMapId: string | null;
  onOpenMap: (map: ContentMapDTO) => void;
  onNewMap: () => void;
  onOpenLibrary: () => void;
}

export function AppHeader({
  email,
  maps,
  activeMapId,
  onOpenMap,
  onNewMap,
  onOpenLibrary,
}: AppHeaderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const buffer = useBufferStatus();
  const [bufferBusy, setBufferBusy] = useState(false);

  const removeMap = useMutation({
    mutationFn: async (id: string) => deleteMap({ data: { id } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maps"] });
      toast.success("Map deleted.");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not delete the map.");
    },
  });

  const signOut = async () => {
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      await router.navigate({ to: "/auth", replace: true });
    } catch {
      toast.error("Signing out failed. Please try again.");
    }
  };

  const connectBuffer = async () => {
    setBufferBusy(true);
    try {
      const result = await bufferStatus();
      if (!result.configured) {
        toast.error(
          "Buffer isn't configured for this tool yet — a Buffer developer app (client ID + secret) is needed.",
        );
        return;
      }
      if (result.connected) return;
      const connect = await import("@/lib/buffer.functions").then((m) => m.startBufferConnect({}));
      if (connect.authorizeUrl) window.location.href = connect.authorizeUrl;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not start the Buffer connection.");
    } finally {
      setBufferBusy(false);
    }
  };

  const disconnectFromBuffer = async () => {
    setBufferBusy(true);
    try {
      await disconnectBuffer({});
      await queryClient.invalidateQueries({ queryKey: ["buffer-status"] });
      toast.success("Buffer disconnected.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not disconnect Buffer.");
    } finally {
      setBufferBusy(false);
    }
  };

  return (
    <header className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
      <Link to="/app" className="flex items-center gap-2 no-underline" onClick={onNewMap}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary text-base">🌱</span>
        <span className="font-display text-base font-semibold text-foreground">Content Map Tree</span>
      </Link>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="rounded-xl">
              <MapIcon className="h-4 w-4" /> My maps
              <span className="ml-1 rounded-full bg-secondary px-1.5 text-xs text-secondary-foreground">
                {maps.length}
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel>Your maps</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {maps.length === 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                No saved maps yet — map your first idea.
              </p>
            ) : (
              maps.map((map) => (
                <DropdownMenuItem
                  key={map.id}
                  className={cn("items-start gap-2", map.id === activeMapId && "bg-secondary/60")}
                  onSelect={() => onOpenMap(map)}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{map.idea}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(map.createdAt).toLocaleDateString()} ·{" "}
                      {map.researchSource === "research" ? "web-researched" : "AI"}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${map.idea}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      removeMap.mutate(map.id);
                    }}
                    className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="ghost" size="sm" className="rounded-xl" onClick={onOpenLibrary}>
          <Library className="h-4 w-4" /> Library
        </Button>

        {buffer.data?.connected ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="rounded-xl border-green/40 text-green-ink">
                <Link2 className="h-4 w-4" /> Buffer
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel>Connected · {buffer.data.channels.length} channels</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={disconnectFromBuffer} disabled={bufferBusy}>
                <Unplug className="h-4 w-4" /> Disconnect Buffer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button size="sm" variant="outline" className="rounded-xl" onClick={connectBuffer} disabled={bufferBusy}>
            <Link2 className="h-4 w-4" /> Connect Buffer
          </Button>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-purple text-xs font-semibold text-primary-foreground"
            >
              {(email ?? "?").slice(0, 2).toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>
              <LogOut className="h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function useBufferStatus() {
  // Imported lazily to keep the header import-light.
  const [state, setState] = useState<Awaited<ReturnType<typeof bufferStatus>> | null>(null);
  void setState;
  return { data: state };
}
