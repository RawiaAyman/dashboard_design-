import clsx from 'clsx';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { Icon } from './Icon';
import type { IconName } from './iconPaths';

interface KpiCardProps extends HTMLAttributes<HTMLDivElement> {
  icon: IconName;
  label: string;
  value: string;
  color: string;
  pill?: string;
  wave?: ReactNode;
}

export function KpiCard({ icon, label, value, color, pill, wave, className, ...props }: KpiCardProps) {
  return (
    <div className={clsx('kc', className)} style={{ '--c': color } as CSSProperties} {...props}>
      <div className="kc-top">
        <span className="kc-ic" aria-hidden="true">
          <Icon name={icon} />
        </span>
        <div className="kc-main">
          <p className="kc-t">{label}</p>
          <p className="kc-v">{value}</p>
        </div>
        {pill && <span className="kc-pill">{pill}</span>}
      </div>
      {wave}
    </div>
  );
}
