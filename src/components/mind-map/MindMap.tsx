import { useMemo, useState } from "react";
import { TransformWrapper, TransformComponent, useControls } from "react-zoom-pan-pinch";
import { ChevronDown, ChevronRight, Minus, Plus, Maximize2 } from "lucide-react";

import type { MapTree, MapNode } from "@/lib/map-schema";
import { collectIds, layoutTree, type PositionedNode } from "@/lib/tree-layout";
import { cn } from "@/lib/utils";

interface MindMapProps {
  tree: MapTree;
  selectedId: string | null;
  onSelect: (node: MapNode) => void;
}

export function MindMap({ tree, selectedId, onSelect }: MindMapProps) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  const layout = useMemo(() => layoutTree(tree.root, collapsedIds), [tree, collapsedIds]);
  const byId = useMemo(() => new Map(layout.nodes.map((node) => [node.id, node])), [layout]);

  const toggleCollapse = (id: string) => {
    setCollapsedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const setAllCollapsed = (collapsed: boolean) => {
    if (!collapsed) {
      setCollapsedIds(new Set());
      return;
    }
    const clusterIds = collectIds(tree.root).filter((id) => id.startsWith("cluster-"));
    setCollapsedIds(new Set(clusterIds));
  };

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl border border-border canvas-grid">
      <TransformWrapper
        initialScale={0.85}
        minScale={0.3}
        maxScale={2.2}
        centerOnInit
        wheel={{ step: 0.0015, wheelDisabled: false }}
        doubleClick={{ disabled: true }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <TransformComponent
              wrapperStyle={{ width: "100%", height: "100%" }}
              contentStyle={{ width: "max-content", height: "max-content" }}
            >
              <div
                className="relative"
                style={{ width: layout.width, height: layout.height }}
              >
                <svg
                  className="pointer-events-none absolute inset-0"
                  width={layout.width}
                  height={layout.height}
                  aria-hidden="true"
                >
                  {layout.edges.map((edge) => (
                    <path
                      key={edge.to}
                      d={edge.path}
                      fill="none"
                      stroke="oklch(0.56 0.165 295 / 0.35)"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
                {layout.nodes.map((node) => (
                  <MapNodeCard
                    key={node.id}
                    node={node}
                    selected={selectedId === node.id}
                    onSelect={onSelect}
                    onToggleCollapse={toggleCollapse}
                  />
                ))}
              </div>
            </TransformComponent>
            <MapToolbar
              onZoomIn={zoomIn}
              onZoomOut={zoomOut}
              onReset={resetTransform}
              allCollapsed={byId.size > 0 && collapsedIds.size >= (tree.root.children?.length ?? 0)}
              onToggleAll={() => setAllCollapsed(collapsedIds.size === 0 || !layout.nodes.some((n) => n.collapsed))}
              anyCollapsed={layout.nodes.some((node) => node.collapsed)}
            />
          </>
        )}
      </TransformWrapper>
    </div>
  );
}

interface MapNodeCardProps {
  node: PositionedNode;
  selected: boolean;
  onSelect: (node: MapNode) => void;
  onToggleCollapse: (id: string) => void;
}

function MapNodeCard({ node, selected, onSelect, onToggleCollapse }: MapNodeCardProps) {
  const clickable = node.type !== "root";
  const Tag = clickable ? "button" : "div";

  return (
    <div
      className={cn(
        "absolute node-card",
        clickable && "node-card-interactive",
        node.type === "root" && "border-2 border-purple bg-card",
        node.type === "cluster" && "border border-purple/30 bg-purple-soft",
        node.type === "leaf" && !selected && "border border-border bg-card",
        node.type === "leaf" && selected && "border-2 border-green bg-green-soft",
        selected && node.type === "cluster" && "border-2 border-purple",
      )}
      style={{ left: node.x, top: node.y, width: node.width, minHeight: node.height }}
    >
      <Tag
        type={clickable ? "button" : undefined}
        onClick={clickable ? () => onSelect(toMapNode(node)) : undefined}
        className="flex h-full w-full flex-col items-start gap-1 rounded-[inherit] p-3 text-left focus-visible:outline-2 focus-visible:outline-green"
      >
        {node.type === "root" ? (
          <span className="rounded-full bg-purple-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-ink">
            Original idea
          </span>
        ) : null}
        <span
          className={cn(
            "font-semibold leading-snug",
            node.type === "root" && "font-display text-lg text-foreground",
            node.type === "cluster" && "text-sm text-purple-ink",
            node.type === "leaf" && "text-sm text-foreground",
          )}
        >
          {node.label}
        </span>
        {node.note ? (
          <span className="line-clamp-2 text-xs text-muted-foreground">{node.note}</span>
        ) : null}
        <div className="mt-auto flex w-full items-center justify-between pt-1">
          {node.type !== "root" ? (
            node.source === "research" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-soft px-1.5 py-0.5 text-[10px] font-medium text-green-ink">
                <span className="h-1.5 w-1.5 rounded-full bg-green" /> web
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50" /> AI
              </span>
            )
          ) : (
            <span />
          )}
          {node.type === "cluster" ? (
            <span
              role="button"
              tabIndex={0}
              aria-label={node.collapsed ? `Expand ${node.label}` : `Collapse ${node.label}`}
              onClick={(event) => {
                event.stopPropagation();
                onToggleCollapse(node.id);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.stopPropagation();
                  onToggleCollapse(node.id);
                }
              }}
              className="inline-flex items-center gap-0.5 rounded-full border border-purple/30 bg-card px-2 py-0.5 text-[10px] font-semibold text-purple-ink hover:bg-purple-mist"
            >
              {node.collapsed ? (
                <>
                  <ChevronRight className="h-3 w-3" /> {node.hiddenChildCount}
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" /> collapse
                </>
              )}
            </span>
          ) : null}
        </div>
      </Tag>
    </div>
  );
}

function toMapNode(node: PositionedNode): MapNode {
  return {
    id: node.id,
    label: node.label,
    type: node.type,
    note: node.note,
    source: node.source,
  };
}

interface MapToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onToggleAll: () => void;
  allCollapsed: boolean;
  anyCollapsed: boolean;
}

function MapToolbar({ onZoomIn, onZoomOut, onReset, onToggleAll, allCollapsed, anyCollapsed }: MapToolbarProps) {
  return (
    <div className="absolute bottom-4 right-4 flex items-center gap-1 rounded-full border border-border bg-card/95 p-1 shadow-node backdrop-blur">
      <ToolbarButton label="Zoom in" onClick={onZoomIn}>
        <Plus className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Zoom out" onClick={onZoomOut}>
        <Minus className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="Reset view" onClick={onReset}>
        <Maximize2 className="h-4 w-4" />
      </ToolbarButton>
      <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
      <ToolbarButton label={anyCollapsed ? "Expand all branches" : "Collapse all branches"} onClick={onToggleAll}>
        {anyCollapsed ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </ToolbarButton>
      <span className="sr-only">{allCollapsed ? "all collapsed" : ""}</span>
    </div>
  );
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-purple-ink"
    >
      {children}
    </button>
  );
}
