// Reference solution for exercise 03: check ownership rules, the way the
// Rust compiler does.

export type Step = {
  action: "create" | "move" | "use" | "end";
  name: string;
  to?: string;
};

// Replays the steps once and records both answers.
function replay(steps: readonly Step[]): {
  errors: string[];
  released: string[];
} {
  // Variables that still own their value.
  const owners = new Set<string>();
  // Variables still in scope whose value moved away, and where it went.
  const movedTo = new Map<string, string>();
  // Every variable in the order it was created.
  const created: string[] = [];
  const errors: string[] = [];
  const released: string[] = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (step !== undefined) {
      const number = i + 1;
      const name = step.name;
      const exists = owners.has(name) || movedTo.has(name);
      const target = movedTo.get(name);
      if (step.action === "create") {
        owners.add(name);
        created.push(name);
      } else if (!exists) {
        errors.push(`第 ${number} 步：找不到變數 ${name}`);
      } else if (step.action === "end") {
        if (owners.has(name)) {
          released.push(name);
        }
        owners.delete(name);
        movedTo.delete(name);
      } else if (target !== undefined) {
        errors.push(
          `第 ${number} 步：${name} 的值已經移交給 ${target}，不能再使用`,
        );
      } else if (step.action === "move" && step.to !== undefined) {
        owners.delete(name);
        movedTo.set(name, step.to);
        owners.add(step.to);
        created.push(step.to);
      }
    }
  }

  for (let i = created.length - 1; i >= 0; i--) {
    const name = created[i];
    if (name !== undefined && owners.has(name)) {
      released.push(name);
    }
  }
  return { errors, released };
}

export function checkOwnership(steps: readonly Step[]): string[] {
  return replay(steps).errors;
}

export function dropOrder(steps: readonly Step[]): string[] {
  return replay(steps).released;
}
