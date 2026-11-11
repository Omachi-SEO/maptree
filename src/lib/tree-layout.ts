
import type { BranchSource, MapNode, NodeType } from "@/lib/map-schema";

export const NODE_WIDTH: Record<NodeType, number> = {
  root: 300,
  cluster: 252,
  leaf: 230,
};

const CANVAS_PADDING = 60;
const COLUMN_GAP = 90;
const LEAF_GAP = 16;
const GROUP_GAP = 70;
const ROOT_GAP = 90;
const MAX_COLUMNS = 3;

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

function countAll(node: MapNode): number {
  return 1 + (node.children ?? []).reduce(
    (sum, child) => sum + countAll(child),
    0,
  );
}

/**
 * Compact upward-growing layout.
 * Clusters are arranged in up to three columns.
 * Each cluster's leaves stack vertically above it.
 * The root remains centred at the bottom.
 */
export function layoutTree(
  root: MapNode,
  collapsedIds: ReadonlySet<string>,
): TreeLayout {
  const positioned: PositionedNode[] = [];
  const edges: TreeEdge[] = [];

  const clusters = root.children ?? [];
  const columnCount = Math.min(MAX_COLUMNS, Math.max(1, clusters.length));

  const columnWidth = NODE_WIDTH.cluster;
  const canvasWidth =
    columnCount * columnWidth +
    (columnCount - 1) * COLUMN_GAP +
    CANVAS_PADDING * 2;

  const rootHeight = estimateHeight(root.label, "root");
  const rootX = (canvasWidth - NODE_WIDTH.root) / 2;

  const columns: MapNode[][] = Array.from(
    { length: columnCount },
    () => [],
  );

  clusters.forEach((cluster, index) => {
  const column = columns[index % columnCount];

  if (column) {
    column.push(cluster);
  }
});

  function groupHeight(cluster: MapNode): number {
    const collapsed = collapsedIds.has(cluster.id);
    const leaves = collapsed ? [] : cluster.children ?? [];

    const leafHeights = leaves.map((leaf) =>
      estimateHeight(leaf.label, "leaf"),
    );

    const leavesHeight =
      leafHeights.reduce((sum, height) => sum + height, 0) +
      Math.max(0, leaves.length - 1) * LEAF_GAP;

    return (
      estimateHeight(cluster.label, "cluster") +
      (leaves.length > 0 ? LEAF_GAP + leavesHeight : 0)
    );
  }

  const columnHeights = columns.map((column) =>
    column.reduce(
      (sum, cluster) => sum + groupHeight(cluster) + GROUP_GAP,
      0,
    ),
  );

  const tallestColumn = Math.max(0, ...columnHeights);
  const rootY = CANVAS_PADDING + tallestColumn + ROOT_GAP;

  positioned.push({
    id: root.id,
    label: root.label,
    type: "root",
    note: root.note,
    source: root.source,
    x: rootX,
    y: rootY,
    width: NODE_WIDTH.root,
    height: rootHeight,
    parentId: null,
    collapsed: false,
    hiddenChildCount: 0,
  });

  columns.forEach((column, columnIndex) => {
    const columnX =
      CANVAS_PADDING +
      columnIndex * (columnWidth + COLUMN_GAP);

    const centerX = columnX + columnWidth / 2;
    let cursorY = rootY - ROOT_GAP;

    column.forEach((cluster) => {
      const clusterHeight = estimateHeight(cluster.label, "cluster");
      const collapsed = collapsedIds.has(cluster.id);
      const leaves = collapsed ? [] : cluster.children ?? [];

      const clusterY = cursorY - clusterHeight;

      positioned.push({
        id: cluster.id,
        label: cluster.label,
        type: "cluster",
        note: cluster.note,
        source: cluster.source,
        x: centerX - NODE_WIDTH.cluster / 2,
        y: clusterY,
        width: NODE_WIDTH.cluster,
        height: clusterHeight,
        parentId: root.id,
        collapsed,
        hiddenChildCount: collapsed ? countAll(cluster) - 1 : 0,
      });

      let leafCursorY = clusterY - LEAF_GAP;

      for (const leaf of leaves) {
        const leafHeight = estimateHeight(leaf.label, "leaf");
        const leafY = leafCursorY - leafHeight;

        positioned.push({
          id: leaf.id,
          label: leaf.label,
          type: "leaf",
          note: leaf.note,
          source: leaf.source,
          x: centerX - NODE_WIDTH.leaf / 2,
          y: leafY,
          width: NODE_WIDTH.leaf,
          height: leafHeight,
          parentId: cluster.id,
          collapsed: false,
          hiddenChildCount: 0,
        });

        leafCursorY = leafY - LEAF_GAP;
      }

      cursorY =
        (leaves.length > 0 ? leafCursorY : clusterY) - GROUP_GAP;
    });
  });

  const byId = new Map(positioned.map((node) => [node.id, node]));

  for (const node of positioned) {
    if (!node.parentId) continue;

    const parent = byId.get(node.parentId);
    if (!parent) continue;

    const parentX = parent.x + parent.width / 2;
    const childX = node.x + node.width / 2;
    const parentY = parent.y;
    const childY = node.y + node.height;
    const midY = (parentY + childY) / 2;

    edges.push({
      from: node.parentId,
      to: node.id,
      path: `M ${parentX} ${parentY} C ${parentX} ${midY}, ${childX} ${midY}, ${childX} ${childY}`,
    });
  }

  return {
    nodes: positioned,
    edges,
    width: canvasWidth,
    height: rootY + rootHeight + CANVAS_PADDING,
  };
}

export function collectIds(node: MapNode): string[] {
  const ids = [node.id];

  for (const child of node.children ?? []) {
    ids.push(...collectIds(child));
  }

  return ids;
}
