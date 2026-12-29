import type { PlantMetrics } from '../types/qualityControl';
import { mixColors } from './color';
import { isNumber } from './format';

export interface PlantPoint { plant: string; metrics: PlantMetrics | null }
type Plotted = { plant: string; metrics: PlantMetrics & { str: number; cem: number } };

export const isPlottable = (p: PlantPoint): p is Plotted =>
  !!p.metrics && p.metrics.value > 0 && isNumber(p.metrics.str) && isNumber(p.metrics.cem);

const MARGIN = { l: 46, r: 18, t: 18, b: 46 };

function ticks(lo: number, hi: number, base: number, most: number) {
  let step = base;
  while ((hi - lo) / step > most) step *= 2;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
  return out;
}

/** Scales, bubble positions and collision-free label placement for the admixture chart. */
export type BubbleSize = 'value' | 'cost';

export function layoutBubbles(points: Plotted[], width: number, height: number, sizeBy: BubbleSize = 'value') {
  const m = MARGIN;
  const H = Math.max(384, height);
  const rMax = width < 500 ? 24 : 34;
  const values = (k: 'cem' | 'str' | 'value') => points.map((p) => p.metrics[k]);
  const range = (k: 'cem' | 'str', step: number) => {
    const lo = Math.min(...values(k));
    const hi = Math.max(...values(k));
    const pad = Math.max((hi - lo) * 0.18, step / 2);
    return [Math.floor((lo - pad) / step) * step, Math.ceil((hi + pad) / step) * step];
  };
  const [x0, x1] = range('cem', 10);
  const [y0, y1] = range('str', 5);
  const X = (v: number) => m.l + ((v - x0) / (x1 - x0)) * (width - m.l - m.r);
  const Y = (v: number) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);

  const ratios = points.map((p) => p.metrics.ratio ?? 0);
  const rLo = Math.min(...ratios);
  const rHi = Math.max(...ratios);
  const vMax = Math.max(...values('value'));
  const topValue = points.find((p) => p.metrics.value === vMax)?.plant;
  const topRatio = points.find((p) => p.metrics.ratio === rHi)?.plant;

  const sizeMax = Math.max(...points.map((p) => p.metrics[sizeBy] ?? 0)) || 1;
  const bubbles = points
    .map((p) => ({
      ...p,
      x: X(p.metrics.cem),
      y: Y(p.metrics.str),
      r: Math.max(4, rMax * Math.sqrt((p.metrics[sizeBy] ?? 0) / sizeMax)),
      color: mixColors('#2A9D8F', '#1D5079', rHi > rLo ? ((p.metrics.ratio ?? 0) - rLo) / (rHi - rLo) : 1),
      highlighted: p.plant === topValue || p.plant === topRatio,
    }))
    .sort((a, b) => b.r - a.r);

  // Try positions around each bubble and take the first free one.
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  const hit = (b: (typeof placed)[number]) =>
    placed.some((q) => b.x < q.x + q.w && b.x + b.w > q.x && b.y < q.y + q.h && b.y + b.h > q.y);
  const labels = bubbles.map((p) => {
    const w = p.plant.length * 6.3 + 4;
    const h = 13;
    const spots = [[p.x - w / 2, p.y - p.r - h - 2], [p.x - w / 2, p.y + p.r + 2], [p.x + p.r + 3, p.y - h / 2], [p.x - p.r - w - 3, p.y - h / 2]];
    for (let k = 1; k <= 5; k++) {
      spots.push([p.x - w / 2, p.y - p.r - h - 2 - k * 13], [p.x - w / 2, p.y + p.r + 2 + k * 13], [p.x + p.r + 3, p.y - h / 2 + k * 13], [p.x - p.r - w - 3, p.y - h / 2 - k * 13]);
    }
    const boxes = spots.map(([x, y]) => ({ x: Math.min(Math.max(x, m.l), width - w - 2), y: Math.min(Math.max(y, 2), H - m.b - h), w, h }));
    const box = boxes.find((c) => !hit(c)) ?? boxes[0];
    placed.push(box);
    const x = box.x + w / 2;
    const leader = Math.hypot(x - p.x, box.y + h / 2 - p.y) > p.r + 30 ? { x1: p.x, y1: p.y, x2: x, y2: box.y + h / 2 } : null;
    return { plant: p.plant, x, y: box.y + 10, leader };
  });

  return {
    height: H,
    margin: m,
    X,
    Y,
    xTicks: ticks(x0, x1, 10, width < 500 ? 5 : 9),
    yTicks: ticks(y0, y1, 5, 6),
    bubbles,
    labels,
    ratioRange: [rLo, rHi] as const,
  };
}
