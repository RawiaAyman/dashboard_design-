import { useCallback, useEffect, useState } from 'react';
import { useVendorGrades } from '../../hooks/queries';
import { useSessionState } from '../../hooks/useSessionState';
import { formatNumber } from '../../utils/format';
import { GRADES, gradeSummary } from '../../utils/grades';
import { niceGradeMax } from '../../utils/production';
import { SpButton } from '../common/Button';
import { Icon } from '../common/Icon';
import { QueryState } from '../common/QueryState';
import { VendorGradesDialog } from '../dialogs/VendorGradesDialog';
import { SegmentedControl } from '../filters/SegmentedControl';

export function GradeDistribution() {
  const { data, error } = useVendorGrades();
  const [picked, setMaterial] = useSessionState<string | null>('qc.gradeMaterial', null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!data) return;
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, [data]);

  if (!data) return <QueryState error={error} />;

  const material = picked ?? data.materials[0].id;
  const name = data.materials.find((m) => m.id === material)?.name ?? '';
  const { byGrade, sums, total, ungraded, gradedCount } = gradeSummary(data, material);
  const max = niceGradeMax(Math.max(...sums));
  const pending = data.materials.reduce((t, m) => t + gradeSummary(data, m.id).ungraded.length, 0);
  const alert = pending ? `${pending} new vendor${pending > 1 ? 's need' : ' needs'} a grade` : '';

  return (
    <div className="sp-card flex-card">
      <div className="sp-toolbar">
        <h2>Material Grades Distribution</h2>
        <SpButton className="qc-head-btn" aria-haspopup="dialog" title={alert} aria-label={`Manage Vendor Grades${alert ? `, ${alert}` : ''}`} onClick={() => setOpen(true)}>
          <Icon name="sliders" />
          Manage Vendor Grades
          {pending > 0 && <span className="qc-alert">{pending}</span>}
        </SpButton>
      </div>
      <div className="px-card">
        <SegmentedControl label="Material" options={data.materials} value={material} onChange={setMaterial} />
      </div>
      <div className="qc-grade-plot" role="img" aria-label={`${name} purchased quantity: ${GRADES.map(([g], i) => `grade ${g} ${formatNumber(sums[i])} tonnes`).join(', ')}`}>
        <div className="qc-grade-axis">
          {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ bottom: `${i * 25}%` }}>{formatNumber((max * i) / 4)}</span>)}
        </div>
        <div className="qc-grade-area">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="qc-gridline" style={{ bottom: `${i * 25}%` }} />)}
          <div className="qc-grade-cols">
            {GRADES.map(([g, color], i) => (
              <div key={g} className="qc-grade-col" title={`Grade ${g}: ${formatNumber(sums[i])} t\n${byGrade[i].map((v) => `${v.name}: ${formatNumber(v.qty)} t`).join('\n') || 'No vendors assigned'}`}>
                <div className="qc-grade-bar" style={{ height: ready ? `${(sums[i] / max) * 100}%` : 0, background: color }}><b>{formatNumber(sums[i])}</b></div>
                <span>Grade {g}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="qc-note grade-note">
        {name}: {formatNumber(total)} t from {gradedCount} graded vendors.
        {ungraded.length > 0 && ` Not shown (no grade assigned): ${ungraded.map((v) => v.name).join(', ')}.`}
      </p>
      {open && <VendorGradesDialog data={data} initialMaterial={material} onClose={close} onSaved={setMaterial} />}
    </div>
  );
}
