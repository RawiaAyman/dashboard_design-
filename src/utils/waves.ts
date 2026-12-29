/** Smooth sparkline path in a 200x60 box. */
export function sparklinePath(points: number[]): string {
  const lo = Math.min(...points);
  const hi = Math.max(...points);
  const xy = points.map((v, i) => [(i * 200) / (points.length - 1), 52 - ((v - lo) / (hi - lo || 1)) * 40]);
  let d = `M${xy[0]}`;
  for (let i = 1; i < xy.length; i++) {
    const mid = (xy[i - 1][0] + xy[i][0]) / 2;
    d += `C${mid},${xy[i - 1][1]} ${mid},${xy[i][1]} ${xy[i]}`;
  }
  return d;
}
