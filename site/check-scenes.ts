// Validates animation scenes and story illustrations without building the
// whole site.
//
//   bun site/check-scenes.ts                    check every scene
//   bun site/check-scenes.ts day05-crud-update  check only these ids
//
// For scenes with inputs, the default inputs are checked, plus any extra
// cases listed in the scene file's `testInputs` export. Story illustrations
// (site/src/client/story/scenes) are checked with validateStory.

import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { defaultInputs, validateScene } from "./src/client/player/snapshots.ts";
import type { InputValues, Scene } from "./src/client/player/types.ts";
import { storyWarnings } from "./src/client/story/lint.ts";
import { validateStory } from "./src/client/story/timeline.ts";
import type { StoryScene } from "./src/client/story/types.ts";

const dir = join(import.meta.dir, "src/client/player/scenes");
const storyDir = join(import.meta.dir, "src/client/story/scenes");
// --strict also fails on story warnings (framing on phones, text that
// spills out of its box, actors off the stage).
const strict = process.argv.includes("--strict");
const wanted = process.argv.slice(2).filter((arg) => arg !== "--strict");

async function sceneFiles(folder: string): Promise<string[]> {
  return (await readdir(folder))
    .filter((name) => name.endsWith(".ts") && name !== "registry.generated.ts")
    .filter(
      (name) =>
        wanted.length === 0 || wanted.includes(name.replace(/\.ts$/, "")),
    );
}

const files = await sceneFiles(dir);
const storyFiles = await sceneFiles(storyDir);

if (wanted.length > 0 && files.length + storyFiles.length !== wanted.length) {
  const found = new Set(
    [...files, ...storyFiles].map((name) => name.replace(/\.ts$/, "")),
  );
  console.error(
    `找不到這些場景檔：${wanted.filter((id) => !found.has(id)).join("、")}`,
  );
  process.exit(1);
}

let failed = 0;

function report(id: string, problems: string[]): void {
  if (problems.length === 0) {
    console.log(`ok    ${id}`);
  } else {
    failed += 1;
    console.log(`FAIL  ${id}\n      ${problems.join("\n      ")}`);
  }
}

for (const file of files) {
  const module: { default?: Scene; testInputs?: InputValues[] } = await import(
    join(dir, file)
  );
  const scene = module.default;
  const id = file.replace(/\.ts$/, "");
  if (!scene) {
    console.log(`FAIL  ${id}：沒有 export default`);
    failed += 1;
    continue;
  }
  const problems =
    scene.id === id ? [] : [`id 是「${scene.id}」，要和檔名「${id}」相同`];
  const cases = [defaultInputs(scene), ...(module.testInputs ?? [])];
  for (const input of cases) {
    try {
      problems.push(...validateScene(scene, input));
    } catch (error) {
      problems.push(`輸入 ${JSON.stringify(input)} 執行失敗：${String(error)}`);
    }
  }
  report(id, problems);
}

for (const file of storyFiles) {
  const module: { default?: StoryScene } = await import(join(storyDir, file));
  const story = module.default;
  const id = file.replace(/\.ts$/, "");
  if (!story) {
    console.log(`FAIL  ${id}：沒有 export default`);
    failed += 1;
    continue;
  }
  const problems =
    story.id === id ? [] : [`id 是「${story.id}」，要和檔名「${id}」相同`];
  problems.push(...validateStory(story));
  const warnings = problems.length === 0 ? storyWarnings(story) : [];
  if (strict) problems.push(...warnings);
  report(`${id}（插畫）`, problems);
  if (!strict && warnings.length > 0) {
    console.log(`      警告：${warnings.join("\n      警告：")}`);
  }
}

const total = files.length + storyFiles.length;
console.log(`\n${total} 個場景，${failed} 個有問題`);
process.exit(failed === 0 ? 0 : 1);
