// Reference solution for exercise 03: walking a folder tree.

export type Folder = { name: string; children: Folder[] };

export function listPaths(root: Folder): string[] {
  const paths: string[] = [root.name];
  for (const child of root.children) {
    for (const path of listPaths(child)) {
      paths.push(`${root.name}/${path}`);
    }
  }
  return paths;
}

export function levels(root: Folder): string[][] {
  const result: string[][] = [];
  let level: Folder[] = [root];
  while (level.length > 0) {
    result.push(level.map((folder) => folder.name));
    const next: Folder[] = [];
    for (const folder of level) {
      for (const child of folder.children) {
        next.push(child);
      }
    }
    level = next;
  }
  return result;
}

export function countFiles(root: Folder): number {
  if (root.children.length === 0) {
    return 1;
  }
  let count = 0;
  for (const child of root.children) {
    count += countFiles(child);
  }
  return count;
}
