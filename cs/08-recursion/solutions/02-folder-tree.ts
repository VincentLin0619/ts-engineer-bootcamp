// Reference solution for exercise 02: a folder tree.

export type Folder = {
  name: string;
  /** Sizes in KB of the files directly inside this folder. */
  files: number[];
  /** The folders directly inside this folder. */
  folders: Folder[];
};

export function totalSize(folder: Folder): number {
  let total = folder.files.reduce((sum, size) => sum + size, 0);
  for (const child of folder.folders) {
    total += totalSize(child);
  }
  return total;
}

export function countFiles(folder: Folder): number {
  let count = folder.files.length;
  for (const child of folder.folders) {
    count += countFiles(child);
  }
  return count;
}

export function deepestLevel(folder: Folder): number {
  let deepest = 0;
  for (const child of folder.folders) {
    const level = deepestLevel(child);
    if (level > deepest) {
      deepest = level;
    }
  }
  return deepest + 1;
}
