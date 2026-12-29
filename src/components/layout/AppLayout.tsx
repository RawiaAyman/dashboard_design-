import { Outlet } from 'react-router';
import { AppHeader } from './AppHeader';
import { DepartmentNav } from './DepartmentNav';

export function AppLayout() {
  return (
    <div className="app">
      <AppHeader />
      <DepartmentNav />
      <main className="app-main">
        <div className="app-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
