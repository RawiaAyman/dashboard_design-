import ButtonBase from '@mui/material/ButtonBase';
import clsx from 'clsx';
import { useLocation, useNavigate } from 'react-router';
import { DEPARTMENTS, type Department } from '../../data/config/navigation';
import { useSessionState } from '../../hooks/useSessionState';

export function DepartmentNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Each department reopens on the page you last used.
  const [lastPages, setLastPages] = useSessionState<Record<string, string>>('nav.lastPages', {});
  const current = DEPARTMENTS.find((d) => d.path && pathname.startsWith(d.path));

  const open = (department: Department) => {
    if (!department.path || department === current) return;
    if (current) setLastPages((pages) => ({ ...pages, [current.id]: pathname }));
    navigate(lastPages[department.id] ?? `${department.path}/${department.defaultPage}`);
  };

  return (
    <nav aria-label="Departments" className="dept-nav">
      <ul>
        {DEPARTMENTS.map((department, i) => (
          <li key={department.id}>
            {i > 0 && <span className="dept-sep" aria-hidden="true" />}
            <ButtonBase className={clsx('dept-btn', department === current && 'active')} aria-current={department === current ? 'page' : undefined} onClick={() => open(department)}>
              <span>{department.label}</span>
              {department === current && <span className="dept-underline" aria-hidden="true" />}
            </ButtonBase>
          </li>
        ))}
      </ul>
    </nav>
  );
}
