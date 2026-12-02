// Warnings for story scenes that pass validateStory but would look wrong:
// a beat a phone cannot show at a readable size, text that spills out of its
// box, an actor that leaves the stage. Run by `bun site/check-scenes.ts`;
// the outlines are approximate (outline.ts), so a warning is worth a look in
// the browser rather than a hard rule.

import { CLOSE_UP_ASPECT, SHOT_PADDING, union } from "./camera.ts";
import { placed, textRooms, textWidth } from "./outline.ts";
import { resolveFrames, STAGE } from "./timeline.ts";
import type { StoryScene } from "./types.ts";

/**
 * The widest shot, in stage units, that a 390px phone still shows with
 * 13-unit text at about 12px (stage box ≈ 330px wide, 330 / 12 × 13).
 */
export const PHONE_SHOT = 360;

export function storyWarnings(scene: StoryScene): string[] {
  const warnings: string[] = [];
  const width = scene.width ?? STAGE.width;
  const height = scene.height ?? STAGE.height;
  const specs = new Map(scene.actors.map((spec) => [spec.id, spec]));
  const frames = resolveFrames(scene);

  frames.forEach((frame, at) => {
    const when = at === 0 ? "開始時" : `第 ${at} 拍結束時`;
    for (const [id, state] of frame) {
      const spec = specs.get(id);
      if (!spec || state.opacity < 0.05) continue;
      const box = placed(spec, state);
      if (
        box.x < -2 ||
        box.y < -2 ||
        box.x + box.w > width + 2 ||
        box.y + box.h > height + 2
      ) {
        warnings.push(`${when}：角色「${id}」超出舞台（${width} × ${height}）`);
      }
      for (const [slot, size, mono, room] of textRooms(spec)) {
        const text = state.text[slot]?.text ?? "";
        const used = textWidth(text, size, mono);
        if (used > room + 2) {
          warnings.push(
            `${when}：角色「${id}」的「${slot}」約 ${Math.round(used)} 單位寬，框裡只有 ${Math.round(room)}：縮短文字或加寬 w`,
          );
        }
      }
    }
  });

  scene.beats.forEach((beat, index) => {
    const before = frames[index];
    const after = frames[index + 1];
    if (!before || !after) return;
    const picked = beat.focus !== undefined;
    const ids = beat.focus ?? beat.changes.map((change) => change.actor);
    let box: ReturnType<typeof union>;
    for (const id of new Set(ids)) {
      const spec = specs.get(id);
      const end = after.get(id);
      if (!spec || !end) continue;
      const start = before.get(id);
      const travels = start && (start.x !== end.x || start.y !== end.y);
      for (const state of travels ? [end, start] : [end]) {
        if (!state || (!picked && state.opacity < 0.05)) continue;
        box = union(box, placed(spec, state));
      }
    }
    if (!box) return;
    const needed = Math.max(
      box.w + 2 * SHOT_PADDING,
      (box.h + 2 * SHOT_PADDING) * CLOSE_UP_ASPECT,
    );
    if (needed > PHONE_SHOT) {
      warnings.push(
        `第 ${index + 1} 拍：有變化的角色分散約 ${Math.round(needed)} 單位，手機上超過 ${PHONE_SHOT}，字會小於 12px。把它們放近一點，或用 focus 指定說明講的那一兩個角色`,
      );
    }
  });
  return warnings;
}
