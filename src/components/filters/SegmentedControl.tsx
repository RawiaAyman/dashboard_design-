import { SpButton } from '../common/Button';

interface SegmentedControlProps<T extends string> {
  label: string;
  options: { id: T; name: string; badge?: number }[];
  value: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  return (
    <div className="qc-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <SpButton key={o.id} aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.name}
          {!!o.badge && <span className="qc-alert" title={`${o.badge} new`}>{o.badge}</span>}
        </SpButton>
      ))}
    </div>
  );
}
