// Reference solution for exercise 02: higher-order functions.

export type NumberFunction = (value: number) => number;

export function applyTwice(fn: NumberFunction, value: number): number {
  return fn(fn(value));
}

export function compose(f: NumberFunction, g: NumberFunction): NumberFunction {
  // Nothing runs yet: f and g are only called when the new function is.
  return (value) => f(g(value));
}

export function makeMultiplier(factor: number): NumberFunction {
  // The returned function keeps `factor` alive: a closure.
  return (value) => value * factor;
}

export function pipeline(
  value: number,
  steps: readonly NumberFunction[],
): number {
  // reduce carries the current result from one step to the next, starting
  // from `value`; with no steps it gives back `value` itself.
  return steps.reduce((current, step) => step(current), value);
}
