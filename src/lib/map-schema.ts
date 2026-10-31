/**
 * Shared mind-map tree data model. Client-safe: used by server generation,
 * the database JSON column, the mind-map layout and tests.
 */

export type NodeType = "root" | "cluster" | "leaf";

/** Where a branch's evidence came from. */
export type BranchSource = "research" | "ai";

export interface MapNode {
  id: string;
  label: string;
  type: NodeType;
  /** One-line angle summary for clusters/leaves. */
  note?: string | undefined;
  source?: BranchSource | undefined;
  children?: MapNode[];
}

export interface MapTree {
  root: MapNode;
  /** How the tree was produced: live web research or AI suggestions. */
  source: "research" | "ai";
  /** Short human note when research was unavailable. */
  sourceNote?: string | undefined;
}

export interface ContentMap {
  id: string;
  idea: string;
  audience: string | null;
  region: string | null;
  tree: MapTree;
  researchSource: "research" | "ai";
  researchNote?: string | null;
  createdAt: string;
}

const MAX_CLUSTERS = 6;
const MIN_CLUSTERS = 3;
const MAX_CHILDREN_PER_CLUSTER = 4;
const MIN_CHILDREN_PER_CLUSTER = 2;
const MAX_LABEL_LENGTH = 140;
const MAX_NOTE_LENGTH = 220;

let idCounter = 0;

function freshId(prefix: string): string {
  idCounter = (idCounter + 1) % 100000;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}`;
}

function cleanText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return undefined;
  return trimmed.length > maxLength ? `${trimmed.slice(0, maxLength - 1)}…` : trimmed;
}

function normalizeNode(raw: unknown, type: NodeType, depth: number): MapNode | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const label = cleanText(record["label"], MAX_LABEL_LENGTH);
  if (!label) return null;

  const node: MapNode = {
    id: typeof record["id"] === "string" && record["id"] ? record["id"] : freshId(type),
    label,
    type,
  };
  const note = cleanText(record["note"], MAX_NOTE_LENGTH);
  if (note) node.note = note;
  if (record["source"] === "research" || record["source"] === "ai") {
    node.source = record["source"] as BranchSource;
  }

  const rawChildren = Array.isArray(record["children"]) ? record["children"] : [];
  if (type === "root") {
    const clusters = rawChildren
      .map((child) => normalizeNode(child, "cluster", depth + 1))
      .filter((child): child is MapNode => child !== null)
      .slice(0, MAX_CLUSTERS);
    if (clusters.length < MIN_CLUSTERS && clusters.length === 0) return null;
    node.children = clusters;
  } else if (type === "cluster") {
    const leaves = rawChildren
      .map((child) => normalizeNode(child, "leaf", depth + 1))
      .filter((child): child is MapNode => child !== null)
      .slice(0, MAX_CHILDREN_PER_CLUSTER);
    if (leaves.length < MIN_CHILDREN_PER_CLUSTER) {
      // A cluster with too few leaves still renders, but never an empty one.
      if (leaves.length === 0) return null;
    }
    node.children = leaves;
  }
  return node;
}

/**
 * Validate and normalize an untrusted tree (AI output) into a guaranteed
 * MapTree. Returns null when nothing usable came back.
 */
export function normalizeMapTree(raw: unknown): MapTree | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const root = normalizeNode(record["root"] ?? record, "root", 0);
  if (!root) return null;
  const source = record["source"] === "research" ? "research" : "ai";
  const tree: MapTree = { root, source };
  const sourceNote = cleanText(record["sourceNote"], 200);
  if (sourceNote) tree.sourceNote = sourceNote;
  return tree;
}

export function countNodes(node: MapNode): number {
  return 1 + (node.children ?? []).reduce((sum, child) => sum + countNodes(child), 0);
}

/** Depth-first lookup for a node by id within a tree. */
export function findNodeById(node: MapNode, id: string): MapNode | null {
  if (node.id === id) return node;
  for (const child of node.children ?? []) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}
