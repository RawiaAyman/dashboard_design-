import ButtonBase from '@mui/material/ButtonBase';
import clsx from 'clsx';
import { useCallback, useState } from 'react';
import { useQcPeriod } from '../../hooks/useQcPeriod';
import { MONTHS } from '../../utils/format';
import { rowsInMonth } from '../../utils/production';
import { Icon } from '../common/Icon';
import { FloatingPanel } from './FloatingPanel';

export function MonthFilter() {
  const { data, year, month, setMonth } = useQcPeriod();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = useCallback(() => setAnchor(null), []);

  return (
    <>
      <ButtonBase className="date-pill" aria-haspopup="dialog" aria-expanded={!!anchor} onClick={(e) => setAnchor(anchor ? null : e.currentTarget)}>
        <Icon name="calendar" />
        <span>{data ? `${MONTHS[month]} ${year}` : '—'}</span>
      </ButtonBase>
      {anchor && data && (
        <FloatingPanel anchor={anchor} className="qc-pop" label="Choose month" left={(rect, width) => rect.right - width} onClose={close} closeOnViewportChange>
          <h4>{year}</h4>
          <div className="qc-months">
            {MONTHS.map((name, i) => {
              const hasData = rowsInMonth(data.rows, year, i).length > 0;
              return (
                <button key={name} type="button" className={clsx(i === month && 'on')} disabled={!hasData} title={hasData ? undefined : 'No data'} onClick={() => { setMonth(i); close(); }}>
                  {name}
                </button>
              );
            })}
          </div>
        </FloatingPanel>
      )}
    </>
  );
}
