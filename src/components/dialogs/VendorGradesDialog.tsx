import Dialog from '@mui/material/Dialog';
import clsx from 'clsx';
import { useRef, useState } from 'react';
import { useSaveVendorGrades } from '../../hooks/queries';
import type { Grade, VendorGradeData, VendorGrades } from '../../types/qualityControl';
import { GRADES, gradeSummary, isGrade } from '../../utils/grades';
import { SpButton } from '../common/Button';
import { useToast } from '../common/Toast';
import { SegmentedControl } from '../filters/SegmentedControl';

interface VendorGradesDialogProps {
  data: VendorGradeData;
  initialMaterial: string;
  onClose: () => void;
  onSaved: (material: string) => void;
}

export function VendorGradesDialog({ data, initialMaterial, onClose, onSaved }: VendorGradesDialogProps) {
  const newCount = (id: string) => gradeSummary(data, id).ungraded.length;
  const [draft, setDraft] = useState<VendorGrades>(() => structuredClone(data.grades));
  // Start on the current material, unless only another one has new vendors.
  const [tab, setTab] = useState(() => (newCount(initialMaterial) ? initialMaterial : (data.materials.find((m) => newCount(m.id))?.id ?? initialMaterial)));
  const listRef = useRef<HTMLUListElement>(null);
  const save = useSaveVendorGrades();
  const toast = useToast();

  const changes = data.materials.reduce((n, m) => n + data.vendors[m.id].filter((v) => draft[m.id][v.id] !== data.grades[m.id][v.id]).length, 0);
  const isNew = (id: string) => !isGrade(data.grades[tab]?.[id]);
  const vendors = [...data.vendors[tab]].sort((a, b) => Number(isNew(b.id)) - Number(isNew(a.id))); // new vendors first

  const setGrade = (vendor: string, grade: Grade) => setDraft((d) => ({ ...d, [tab]: { ...d[tab], [vendor]: grade } }));

  const submit = () =>
    save.mutate(draft, {
      onSuccess: () => {
        onSaved(tab);
        onClose();
        toast('Vendor grades saved.');
      },
    });

  const status = save.isError ? 'Could not save. Please try again.' : changes ? `${changes} unsaved change${changes > 1 ? 's' : ''}` : 'No changes yet';

  return (
    <Dialog
      open
      className="qc-dialog-root"
      aria-labelledby="qc-vg-title"
      onClose={(_, reason) => reason === 'escapeKeyDown' && onClose()}
      transitionDuration={180}
      slotProps={{ paper: { className: 'qc-modal' }, backdrop: { className: 'qc-backdrop' } }}
    >
      <header>
        <h3 id="qc-vg-title">Manage Vendor Grades</h3>
        <SpButton aria-label="Close" onClick={onClose}>✕</SpButton>
      </header>
      <SegmentedControl
        label="Material to configure"
        options={data.materials.map((m) => ({ ...m, badge: newCount(m.id) }))}
        value={tab}
        onChange={(id) => {
          setTab(id);
          listRef.current?.scrollTo(0, 0);
        }}
      />
      <ul ref={listRef} className="qc-vendors">
        {vendors.map((v) => (
          <li key={v.id} className={clsx(isNew(v.id) && 'new')}>
            <div>
              <span dir="auto">{v.name}</span>
              {isNew(v.id) && <span className="qc-new-tag">{draft[tab][v.id] ? 'New · save to confirm' : 'New · choose a grade'}</span>}
            </div>
            <div className="qc-grades" role="radiogroup" aria-label={`Grade for ${v.name}`}>
              {GRADES.map(([g]) => (
                <label key={g}>
                  <input type="radio" name={`vg-${v.id}`} value={g} checked={draft[tab][v.id] === g} onChange={() => setGrade(v.id, g)} />
                  <span>{g}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <footer>
        <span className="qc-sub" aria-live="polite">{status}</span>
        <div className="gap-row">
          <SpButton onClick={onClose}>Cancel</SpButton>
          <SpButton primary disabled={!changes || save.isPending} onClick={submit}>Save changes</SpButton>
        </div>
      </footer>
    </Dialog>
  );
}
