import type { BranchSource, MapNode, NodeType } from "@/lib/map-schema";

export const NODE_WIDTH: Record<NodeType, number> = { root: 300, cluster: 252, leaf: 230 };
export const COLUMN_X = [0, NODE_WIDTH.root + 88, NODE_WIDTH.root + 88 + NODE_WIDTH.cluster + 88];
const ROW_GAP = 14;
const CANVAS_PADDING = 60;

export interface PositionedNode {
  id: string;
  label: string;
  type: NodeType;
  note?: string | undefined;
  source?: BranchSource | undefined;
  x: number;
  y: number;
  width: number;
  height: number;
  parentId: string | null;
  collapsed: boolean;
  hiddenChildCount: number;
}

export interface TreeEdge {
  from: string;
  to: string;
  path: string;
}

export interface TreeLayout {
  nodes: PositionedNode[];
  edges: TreeEdge[];
  width: number;
  height: number;
}

function estimateHeight(label: string, type: NodeType): number {
  const textWidth = NODE_WIDTH[type] - 36;
  const charsPerLine = Math.max(12, Math.floor(textWidth / 7.4));
  const lines = Math.max(1, Math.ceil(label.length / charsPerLine));
  const base = type === "root" ? 74 : type === "cluster" ? 56 : 44;
  const perLine = type === "root" ? 24 : 19;
  return Math.min(160, base + (lines - 1) * perLine);
}

/**
 * Left-to-right tidy tree layout. Children stack vertically; each parent is
 * centred on its visible children. Collapsed branches contribute nothing.
 */
export function layoutTree(root: MapNode, collapsedIds: ReadonlySet<string>): TreeLayout {
  const positioned: PositionedNode[] = [];
  const tops = new Map<string, { top: number; height: number }>();
  let cursor = CANVAS_PADDING;

  function walk(node: MapNode, depth: number, parentId: string | null): void {
    const type = node.type;
    const width = NODE_WIDTH[type];
    const height = estimateHeight(node.label, type);
    const x = COLUMN_X[Math.min(depth, COLUMN_X.length - 1)] ?? 0;
    const children = node.children ?? [];
    const collapsed = collapsedIds.has(node.id) && children.length > 0;
    const visibleChildren = collapsed ? [] : children;

    if (visibleChildren.length === 0) {
      const top = cursor;
      cursor += height + ROW_GAP;
      tops.set(node.id, { top, height });
      positioned.push({
        id: node.id,
        label: node.label,
        type,
        note: node.note,
        source: node.source,
        x,
        y: top,
        width,
        height,
        parentId,
        collapsed: false,
        hiddenChildCount: 0,
      });
    } else {
      for (const child of visibleChildren) walk(child, depth + 1, node.id);
      const childTop = tops.get(visibleChildren[0]!.id)!.top;
      const lastChild = tops.get(visibleChildren[visibleChildren.length - 1]!.id)!;
      const centerY = (childTop + lastChild.top + lastChild.height) / 2;
      const top = Math.max(CANVAS_PADDING * 0.4, centerY - height / 2);
      tops.set(node.id, { top, height });
      positioned.push({
        id: node.id,
        label: node.label,
        type,
        note: node.note,
        source: node.source,
        x,
        y: top,
        width,
        height,
        parentId,
        collapsed,
        hiddenChildCount: collapsed ? countAll(node) - 1 : 0,
      });
    }
  }

  walk(root, 0, null);

  const byId = new Map(positioned.map((node) => [node.id, node]));
  const edges: TreeEdge[] = [];
  for (const node of positioned) {
    if (!node.parentId) continue;
    const parent = byId.get(node.parentId);
    if (!parent) continue;
    const x1 = parent.x + parent.width;
    const y1 = parent.y + parent.height / 2;
    const x2 = node.x;
    const y2 = node.y + node.height / 2;
    const midX = (x1 + x2) / 2;
    edges.push({
      from: node.parentId,
      to: node.id,
      path: `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`,
    });
  }

  return {
    nodes: positioned,
    edges,
    width: (COLUMN_X[2] ?? 0) + NODE_WIDTH.leaf + CANVAS_PADDING * 2,
    height: cursor - ROW_GAP + CANVAS_PADDING,
  };
}

function countAll(node: MapNode): number {
  return 1 + (node.children ?? []).reduce((sum, child) => sum + countAll(child), 0);
}

export function collectIds(node: MapNode): string[] {
  const ids = [node.id];
  for (const child of node.children ?? []) ids.push(...collectIds(child));
  return ids;
}
