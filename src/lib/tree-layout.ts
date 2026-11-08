
import type { BranchSource, MapNode, NodeType } from "@/lib/map-schema";

export const NODE_WIDTH: Record<NodeType, number> = { root: 300, cluster: 252, leaf: 230 };
export const COLUMN_X = [0, NODE_WIDTH.root + 88, NODE_WIDTH.root + 88 + NODE_WIDTH.cluster + 88];
const ROW_GAP = 14;
const CANVAS_PADDING = 60;
const BRANCH_GAP = 64;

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
 * Bottom-to-top tidy tree layout. Children spread horizontally; each parent
 * is centred over its visible children. Collapsed branches contribute nothing.
 */
export function layoutTree(root: MapNode, collapsedIds: ReadonlySet<string>): TreeLayout {
  const positioned: PositionedNode[] = [];
  const subtreeWidths = new Map<string, number>();
  const levelHeights = new Map<number, number>();

  function calculateWidth(node: MapNode, depth: number): number {
    const children = collapsedIds.has(node.id) ? [] : node.children ?? [];
    const width = NODE_WIDTH[node.type];
    const height = estimateHeight(node.label, node.type);

    levelHeights.set(depth, Math.max(levelHeights.get(depth) ?? 0, height));

    if (children.length === 0) {
      subtreeWidths.set(node.id, width);
      return width;
    }

    const childrenWidth =
      children.reduce((sum, child) => sum + calculateWidth(child, depth + 1), 0) +
      BRANCH_GAP * (children.length - 1);

    const totalWidth = Math.max(width, childrenWidth);
    subtreeWidths.set(node.id, totalWidth);
    return totalWidth;
  }

  const treeWidth = calculateWidth(root, 0);
  const maxDepth = Math.max(...levelHeights.keys());

  const levelY = new Map<number, number>();
  let y = CANVAS_PADDING;

  for (let depth = maxDepth; depth >= 0; depth--) {
    levelY.set(depth, y);
    y += (levelHeights.get(depth) ?? 0) + ROW_GAP + 58;
  }

  function walk(node: MapNode, depth: number, parentId: string | null, centerX: number): void {
    const type = node.type;
    const width = NODE_WIDTH[type];
    const height = estimateHeight(node.label, type);
    const children = node.children ?? [];
    const collapsed = collapsedIds.has(node.id) && children.length > 0;
    const visibleChildren = collapsed ? [] : children;
    const top = levelY.get(depth) ?? CANVAS_PADDING;

    positioned.push({
      id: node.id,
      label: node.label,
      type,
      note: node.note,
      source: node.source,
      x: centerX - width / 2,
      y: top,
      width,
      height,
      parentId,
      collapsed,
      hiddenChildCount: collapsed ? countAll(node) - 1 : 0,
    });

    if (visibleChildren.length === 0) return;

    const totalChildrenWidth =
      visibleChildren.reduce((sum, child) => sum + (subtreeWidths.get(child.id) ?? NODE_WIDTH[child.type]), 0) +
      BRANCH_GAP * (visibleChildren.length - 1);

    let childLeft = centerX - totalChildrenWidth / 2;

    for (const child of visibleChildren) {
      const childWidth = subtreeWidths.get(child.id) ?? NODE_WIDTH[child.type];
      const childCenter = childLeft + childWidth / 2;

      walk(child, depth + 1, node.id, childCenter);
      childLeft += childWidth + BRANCH_GAP;
    }
  }

  const canvasWidth = treeWidth + CANVAS_PADDING * 2;
  walk(root, 0, null, canvasWidth / 2);

  const byId = new Map(positioned.map((node) => [node.id, node]));
  const edges: TreeEdge[] = [];

  for (const node of positioned) {
    if (!node.parentId) continue;
    const parent = byId.get(node.parentId);
    if (!parent) continue;

    const x1 = parent.x + parent.width / 2;
    const y1 = parent.y;
    const x2 = node.x + node.width / 2;
    const y2 = node.y + node.height;
    const midY = (y1 + y2) / 2;

    edges.push({
      from: node.parentId,
      to: node.id,
      path: `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`,
    });
  }

  return {
    nodes: positioned,
    edges,
    width: canvasWidth,
    height: y - ROW_GAP + CANVAS_PADDING,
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
