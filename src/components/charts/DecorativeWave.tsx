/** Static ornament along the bottom of the vendor and material KPI cards. */
export function DecorativeWave({ color, line, fill }: { color: string; line: string; fill: string }) {
  return (
    <div className="kc-wave" aria-hidden="true">
      <svg viewBox="0 0 400 72" preserveAspectRatio="none">
        <path d={`${line} L400,72 L0,72 Z`} fill={color} opacity="0.14" />
        <path d={`${fill} L400,72 L0,72 Z`} fill={color} opacity="0.22" />
        <path d={line} fill="none" stroke={color} strokeWidth="2" opacity="0.45" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
