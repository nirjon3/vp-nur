/** Compute signed shortest circular offset from current active index. */
export function getCircularOffset(index: number, current: number, total: number): number {
  let diff = index - current;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}
