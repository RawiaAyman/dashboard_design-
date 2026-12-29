import { useEffect, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import type { Department } from '../../data/config/navigation';
import { useSessionState } from '../../hooks/useSessionState';
import { Icon } from '../common/Icon';
import type { IconName } from '../common/iconPaths';

interface DepartmentLayoutProps {
  department: Department;
  icon: IconName;
  /** Control on the right of the tab bar, e.g. the date filter. */
  aside: ReactNode;
}

export function DepartmentLayout({ department, icon, aside }: DepartmentLayoutProps) {
  const { pathname } = useLocation();
  const page = department.pages?.find((p) => pathname.endsWith(`/${p.path}`));

  // The tab reads "Reliance Hub" on first load and names the department after a switch.
  const [switched, setSwitched] = useSessionState<string | null>('nav.title', null);
  useEffect(() => {
    if (switched === null) setSwitched(department.id);
    else if (switched !== department.id || document.title !== 'Reliance Hub') {
      setSwitched(department.id);
      document.title = department.documentTitle ?? 'Reliance Hub';
    }
  }, [department, switched, setSwitched]);

  return (
    <div className="stack-4">
      <div className="stack-3">
        <div className="page-head">
          <span className="page-icon">
            <Icon name={icon} />
          </span>
          <div>
            <h1 className="page-title">{department.title}</h1>
            <p className="page-subtitle">{page?.subtitle}</p>
          </div>
        </div>
        <div className="tab-bar">
          <nav aria-label={`${department.title} pages`} className="tabs">
            {department.pages?.map((p) => (
              <NavLink key={p.path} to={`${department.path}/${p.path}`} className="tab">
                {p.label}
              </NavLink>
            ))}
          </nav>
          <div className="tab-aside">{aside}</div>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
