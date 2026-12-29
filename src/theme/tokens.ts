export const colors = {
  page: '#f7f5f0',
  card: '#ffffff',
  line: '#e8e3da',
  ink: '#1f2d3d',
  muted: '#5f6b7a',
  navy: '#1d5079',
  'table-head': '#eaead7',
  'table-total': '#e2e8ee',
  completed: '#17a673',
  'completed-soft': '#e3f4ea',
  'completed-text': '#0c6b47',
  'pending-po': '#ee5a45',
  'pending-po-soft': '#fceae5',
  'pending-po-text': '#ad3523',
  'partial-po': '#e9a100',
  'partial-po-soft': '#fdf1dc',
  'partial-po-text': '#835800',
  'pending-pr': '#2d9ce8',
  'pending-pr-soft': '#e5f2fb',
  'pending-pr-text': '#17649a',
} as const;

export const fonts = {
  sans: "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  brand: "'M PLUS Rounded 1c', 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
} as const;

/** The stylesheets read these custom properties, so this file is the single source of truth. */
export const cssVariables: Record<string, string> = {
  '--font-sans': fonts.sans,
  '--font-brand': fonts.brand,
  ...Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--color-${name}`, value])),
};
