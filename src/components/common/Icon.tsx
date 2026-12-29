import type { SVGProps } from 'react';
import { ICON_PATHS, type IconName } from './iconPaths';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, strokeWidth = 2, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {ICON_PATHS[name]}
    </svg>
  );
}
