const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Linear blend of two #rrggbb colours. */
export function mixColors(a: string, b: string, t: number): string {
  const to = channels(b);
  return '#' + channels(a).map((c, i) => Math.round(c * (1 - t) + to[i] * t).toString(16).padStart(2, '0')).join('');
}

/** Relative luminance (WCAG). */
export const luminance = (hex: string): number =>
  channels(hex)
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
