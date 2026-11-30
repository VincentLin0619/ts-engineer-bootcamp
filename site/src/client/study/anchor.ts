// Finds where the practice tools go on a lesson or LeetCode page.
//
// The 「練習」 section starts with an overview (a table or a paragraph) that
// links to the exercise files. A lesson then has one 「練習 N」 subsection for
// each file, saying in Chinese what to write; each editor goes right under
// its own subsection, so the task sits above the code.

export type PracticeSpot = {
  /**
   * Insert the shared introduction after this element: the end of the
   * overview, so it never lands between a sentence and its command.
   */
  after: Element;
  /** Repository paths of the exercise files, in page order, without duplicates. */
  files: string[];
  /**
   * Files a lesson does not need for "finished": the ones marked 加練 in the
   * overview table, and a second file of an exercise, linked outside it.
   */
  optional: Set<string>;
  /** For a file with its own subsection: the last element of that subsection. */
  taskEnds: Map<string, Element>;
};

const isHeading = (node: Element, levels: string[]): boolean =>
  levels.includes(node.tagName);

export function findPracticeSpot(
  root: ParentNode = document,
): PracticeSpot | undefined {
  const heading = Array.from(root.querySelectorAll(".prose h2")).find((h2) =>
    (h2.textContent ?? "").trim().startsWith("練習"),
  );
  // Everything in the section, and the part before its first subsection.
  const section: Element[] = [];
  const overview: Element[] = [];
  let overviewEnd: Element | undefined;
  if (heading) {
    let inOverview = true;
    for (
      let node = heading.nextElementSibling;
      node && node.tagName !== "H2";
      node = node.nextElementSibling
    ) {
      section.push(node);
      if (node.tagName === "H3") inOverview = false;
      if (!inOverview) continue;
      overviewEnd = node;
      if (node.querySelector("a[data-exercise]")) overview.push(node);
    }
  }
  const links = Array.from(
    (overview.length > 0
      ? overview
      : Array.from(root.querySelectorAll(".prose"))
    ).flatMap((block) =>
      Array.from(block.querySelectorAll<HTMLAnchorElement>("a[data-exercise]")),
    ),
  );
  const files = [
    ...new Set(
      links.map((link) => link.dataset.exercise ?? "").filter(Boolean),
    ),
  ];
  const after =
    (overview.length > 0 ? overviewEnd : undefined) ??
    links.at(-1)?.closest("p, .table-wrap, ul, ol");
  if (!after || files.length === 0) return undefined;

  // A file counts through its table row; a link elsewhere does not change it.
  const optional = new Set<string>();
  const inTable = new Set<string>();
  for (const link of links) {
    const row = link.closest("tr");
    if (!row) continue;
    const file = link.dataset.exercise ?? "";
    inTable.add(file);
    if (row.textContent?.includes("加練")) optional.add(file);
  }
  if (inTable.size > 0) {
    for (const file of files) {
      if (!inTable.has(file)) optional.add(file);
    }
  }

  // A subsection belongs to the file whose name its heading shows.
  const taskEnds = new Map<string, Element>();
  section.forEach((node, index) => {
    if (node.tagName !== "H3") return;
    const title = node.textContent ?? "";
    const file = files.find((path) =>
      title.includes(path.split("/").at(-1) ?? path),
    );
    if (!file || taskEnds.has(file)) return;
    let end = node;
    for (const next of section.slice(index + 1)) {
      if (isHeading(next, ["H2", "H3"])) break;
      end = next;
    }
    taskEnds.set(file, end);
  });

  return { after, files, optional, taskEnds };
}
