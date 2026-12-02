// Reference solution for exercise 01: a binary search tree.

export type TreeNode = {
  value: number;
  left: TreeNode | undefined;
  right: TreeNode | undefined;
};

export function insert(root: TreeNode | undefined, value: number): TreeNode {
  if (root === undefined) {
    return { value, left: undefined, right: undefined };
  }
  if (value < root.value) {
    root.left = insert(root.left, value);
  } else if (value > root.value) {
    root.right = insert(root.right, value);
  }
  return root;
}

export function contains(root: TreeNode | undefined, value: number): boolean {
  let node = root;
  while (node !== undefined) {
    if (value === node.value) {
      return true;
    }
    node = value < node.value ? node.left : node.right;
  }
  return false;
}

export function inOrder(root: TreeNode | undefined): number[] {
  if (root === undefined) {
    return [];
  }
  return [...inOrder(root.left), root.value, ...inOrder(root.right)];
}

export function height(root: TreeNode | undefined): number {
  if (root === undefined) {
    return 0;
  }
  const leftHeight = height(root.left);
  const rightHeight = height(root.right);
  if (leftHeight > rightHeight) {
    return leftHeight + 1;
  }
  return rightHeight + 1;
}
