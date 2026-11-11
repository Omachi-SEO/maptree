
import type { BranchSource, MapNode, NodeType } from "@/lib/map-schema";

export const NODE_WIDTH: Record<NodeType, number> = {
  root: 300,
  cluster: 252,
  leaf: 230,
};

const CANVAS_PADDING = 80;
const GROUP_GAP = 100;
const LEAF_GAP = 24;
const ROOT_GAP = 190;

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

function estimateHeight(
  label: string,
  type: NodeType,
  note?: string,
): number {
  const textWidth = NODE_WIDTH[type] - 36;
  const charsPerLine = Math.max(12, Math.floor(textWidth / 7.4));

  const labelLines = Math.max(
    1,
    Math.ceil(label.length / charsPerLine),
  );

  const noteLines = note
    ? Math.min(2, Math.ceil(note.length / charsPerLine))
    : 0;

  const base =
    type === "root" ? 84 :
    type === "cluster" ? 72 :
    68;

  const perLine = 20;
  const noteHeight = noteLines > 0 ? 12 + noteLines * 15 : 0;

  return Math.min(
    180,
    base + (labelLines - 1) * perLine + noteHeight,
  );
}

function countAll(node: MapNode): number {
  return (
    1 +
    (node.children ?? []).reduce(
      (sum, child) => sum + countAll(child),
      0,
    )
  );
}

interface ClusterGroup {
  cluster: MapNode;
  leaves: MapNode[];
  width: number;
  clusterHeight: number;
  maxLeafHeight: number;
}

/**
 * Upward-growing mind-map layout.
 *
 * Root idea sits at the bottom.
 * Sub-queries spread horizontally above it.
 * Supporting questions fan out horizontally above each sub-query.
 * A shared trunk and branch line connects the root to the sub-queries.
 */
export function layoutTree(
  root: MapNode,
  collapsedIds: ReadonlySet<string>,
): TreeLayout {
  const positioned: PositionedNode[] = [];
  const edges: TreeEdge[] = [];

  const clusters = root.children ?? [];

  const groups: ClusterGroup[] = clusters.map((cluster) => {
    const collapsed = collapsedIds.has(cluster.id);
    const leaves = collapsed ? [] : cluster.children ?? [];

    const questionRowWidth =
      leaves.length * NODE_WIDTH.leaf +
      Math.max(0, leaves.length - 1) * LEAF_GAP;

    return {
      cluster,
      leaves,
      width: Math.max(NODE_WIDTH.cluster, questionRowWidth),
      clusterHeight: estimateHeight(
        cluster.label,
        "cluster",
        cluster.note,
      ),
      maxLeafHeight: Math.max(
        0,
        ...leaves.map((leaf) =>
          estimateHeight(leaf.label, "leaf", leaf.note),
        ),
      ),
    };
  });

  const totalGroupsWidth =
    groups.reduce((sum, group) => sum + group.width, 0) +
    Math.max(0, groups.length - 1) * GROUP_GAP;

  const canvasWidth = Math.max(
    NODE_WIDTH.root + CANVAS_PADDING * 2,
    totalGroupsWidth + CANVAS_PADDING * 2,
  );

  const rootHeight = estimateHeight(
    root.label,
    "root",
    root.note,
  );

  const tallestGroup = Math.max(
    0,
    ...groups.map(
      (group) =>
        group.clusterHeight +
        (group.leaves.length > 0
          ? LEAF_GAP + group.maxLeafHeight
          : 0),
    ),
  );

  const rootY = CANVAS_PADDING + tallestGroup + ROOT_GAP;
  const rootX = (canvasWidth - NODE_WIDTH.root) / 2;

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

  let groupCursorX =
    (canvasWidth - totalGroupsWidth) / 2;

  const clusterCenters: {
    id: string;
    centerX: number;
    bottomY: number;
  }[] = [];

  for (const group of groups) {
    const { cluster, leaves, width } = group;

    const centerX = groupCursorX + width / 2;

    const clusterY =
      rootY - ROOT_GAP - group.clusterHeight;

    const clusterX =
      centerX - NODE_WIDTH.cluster / 2;

    const collapsed = collapsedIds.has(cluster.id);

    positioned.push({
      id: cluster.id,
      label: cluster.label,
      type: "cluster",
      note: cluster.note,
      source: cluster.source,
      x: clusterX,
      y: clusterY,
      width: NODE_WIDTH.cluster,
      height: group.clusterHeight,
      parentId: root.id,
      collapsed,
      hiddenChildCount: collapsed
        ? countAll(cluster) - 1
        : 0,
    });

    clusterCenters.push({
      id: cluster.id,
      centerX,
      bottomY: clusterY + group.clusterHeight,
    });

    const questionRowWidth =
      leaves.length * NODE_WIDTH.leaf +
      Math.max(0, leaves.length - 1) * LEAF_GAP;

    let leafCursorX =
      centerX - questionRowWidth / 2;

    for (const leaf of leaves) {
      const leafHeight = estimateHeight(
        leaf.label,
        "leaf",
        leaf.note,
      );

      const leafY = clusterY - LEAF_GAP - leafHeight;

      positioned.push({
        id: leaf.id,
        label: leaf.label,
        type: "leaf",
        note: leaf.note,
        source: leaf.source,
        x: leafCursorX,
        y: leafY,
        width: NODE_WIDTH.leaf,
        height: leafHeight,
        parentId: cluster.id,
        collapsed: false,
        hiddenChildCount: 0,
      });

      const leafCenterX =
        leafCursorX + NODE_WIDTH.leaf / 2;

      const clusterTopY = clusterY;
      const leafBottomY = leafY + leafHeight;
      const midY = (clusterTopY + leafBottomY) / 2;

      edges.push({
        from: cluster.id,
        to: leaf.id,
        path: `M ${centerX} ${clusterTopY} C ${centerX} ${midY}, ${leafCenterX} ${midY}, ${leafCenterX} ${leafBottomY}`,
      });

      leafCursorX += NODE_WIDTH.leaf + LEAF_GAP;
    }

    groupCursorX += width + GROUP_GAP;
  }

  // Draw one shared trunk and horizontal branch line for the root.
  if (clusterCenters.length > 0) {
    const rootCenterX = rootX + NODE_WIDTH.root / 2;
    const busY = rootY - ROOT_GAP / 2;

    const first = clusterCenters[0];
    const last = clusterCenters[clusterCenters.length - 1];

    if (first && last) {
      const firstPath = [
        `M ${rootCenterX} ${rootY}`,
        `L ${rootCenterX} ${busY}`,
        `L ${last.centerX} ${busY}`,
        `M ${first.centerX} ${busY}`,
        `L ${first.centerX} ${first.bottomY}`,
      ].join(" ");

      edges.push({
        from: root.id,
        to: first.id,
        path: firstPath,
      });

      for (const cluster of clusterCenters.slice(1)) {
        edges.push({
          from: root.id,
          to: cluster.id,
          path: `M ${cluster.centerX} ${busY} L ${cluster.centerX} ${cluster.bottomY}`,
        });
      }
    }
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
