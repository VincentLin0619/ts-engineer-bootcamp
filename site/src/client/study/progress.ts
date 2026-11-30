// Decides when a lesson's practice counts as finished in study mode.

/**
 * True when every required exercise has passed its tests. The optional
 * (加練) exercises do not hold a lesson back; a page whose exercises are all
 * optional needs every one of them.
 */
export function requiredExercisesPassed(
  files: readonly string[],
  optional: ReadonlySet<string>,
  passed: ReadonlySet<string>,
): boolean {
  const required = files.filter((file) => !optional.has(file));
  const needed = required.length > 0 ? required : files;
  return needed.length > 0 && needed.every((file) => passed.has(file));
}
