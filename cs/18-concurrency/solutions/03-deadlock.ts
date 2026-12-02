// Reference solution for exercise 03: find a deadlock, and check the lock order.

export type Wait = { thread: string; waitsFor: string };

export function findDeadlock(waits: readonly Wait[]): string[] {
  const next = new Map<string, string>();
  for (const wait of waits) {
    next.set(wait.thread, wait.waitsFor);
  }
  for (const wait of waits) {
    const path: string[] = [];
    let current: string | undefined = wait.thread;
    while (current !== undefined && path.indexOf(current) === -1) {
      path.push(current);
      current = next.get(current);
    }
    if (current !== undefined) {
      const cycle = path.slice(path.indexOf(current));
      let smallest = 0;
      for (let i = 1; i < cycle.length; i++) {
        const candidate = cycle[i];
        const best = cycle[smallest];
        if (candidate !== undefined && best !== undefined && candidate < best) {
          smallest = i;
        }
      }
      return [...cycle.slice(smallest), ...cycle.slice(0, smallest)];
    }
  }
  return [];
}

export type LockPlan = { thread: string; locks: readonly string[] };

export function isSafeOrder(plans: readonly LockPlan[]): boolean {
  for (const plan of plans) {
    for (let i = 1; i < plan.locks.length; i++) {
      const before = plan.locks[i - 1];
      const after = plan.locks[i];
      if (before !== undefined && after !== undefined && !(before < after)) {
        return false;
      }
    }
  }
  return true;
}
