export type Rng = () => number;

export function createRng(seed?: number): Rng {
  let state = (seed ?? Math.floor(Math.random() * 0x7fffffff)) >>> 0;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function pickInt(rng: Rng, maxExclusive: number): number {
  return Math.floor(rng() * maxExclusive);
}

export function pickOne<T>(rng: Rng, items: readonly T[]): T {
  return items[pickInt(rng, items.length)];
}

export function pickWeighted<T extends { weight?: number }>(
  rng: Rng,
  items: readonly T[],
): T {
  const total = items.reduce((sum, item) => sum + (item.weight ?? 1), 0);
  const threshold = rng() * total;
  let cumulative = 0;

  for (const item of items) {
    cumulative += item.weight ?? 1;
    if (threshold < cumulative) {
      return item;
    }
  }

  return items[items.length - 1];
}
