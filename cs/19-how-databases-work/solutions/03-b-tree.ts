// Reference solution for exercise 03 (extra): walk through a B-tree.

export type BTreeNode = { keys: number[]; children: BTreeNode[] };

export function search(
  node: BTreeNode,
  key: number,
): { found: boolean; nodesVisited: number } {
  // Which child to go down into when `key` is not in this node: the first
  // key larger than `key`, or the last child when no key is larger.
  let next = node.keys.length;
  for (let i = 0; i < node.keys.length; i++) {
    const k = node.keys[i];
    if (k === key) {
      return { found: true, nodesVisited: 1 };
    }
    if (k !== undefined && k > key && next === node.keys.length) {
      next = i;
    }
  }
  // A leaf has no children, so `child` is undefined and we stop.
  const child = node.children[next];
  if (child === undefined) {
    return { found: false, nodesVisited: 1 };
  }
  const below = search(child, key);
  return { found: below.found, nodesVisited: below.nodesVisited + 1 };
}

export function inOrderKeys(node: BTreeNode): number[] {
  const result: number[] = [];
  for (let i = 0; i < node.keys.length; i++) {
    const child = node.children[i];
    if (child !== undefined) {
      result.push(...inOrderKeys(child));
    }
    const key = node.keys[i];
    if (key !== undefined) {
      result.push(key);
    }
  }
  const last = node.children[node.keys.length];
  if (last !== undefined) {
    result.push(...inOrderKeys(last));
  }
  return result;
}

export function rangeCount(node: BTreeNode, low: number, high: number): number {
  return inOrderKeys(node).filter((key) => low <= key && key <= high).length;
}
