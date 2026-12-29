import ButtonBase from '@mui/material/ButtonBase';
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { Icon } from './components/common/Icon';
import { QueryState } from './components/common/QueryState';
import { useToast } from './components/common/Toast';
import { MonthFilter } from './components/filters/MonthFilter';
import { AppLayout } from './components/layout/AppLayout';
import { DepartmentLayout } from './components/layout/DepartmentLayout';
import { FISCAL_PERIOD_MESSAGE } from './data/config/kpis';
import { DEPARTMENTS } from './data/config/navigation';

const OverviewPage = lazy(() => import('./pages/procurement/OverviewPage'));
const DetailsPage = lazy(() => import('./pages/procurement/DetailsPage'));
const VendorMaterialPage = lazy(() => import('./pages/procurement/VendorMaterialPage'));
const SummaryPage = lazy(() => import('./pages/quality-control/SummaryPage'));
const ProductionPage = lazy(() => import('./pages/quality-control/ProductionPage'));

const department = (id: string) => DEPARTMENTS.find((d) => d.id === id)!;
const page = (element: React.ReactNode) => <Suspense fallback={<QueryState error={null} />}>{element}</Suspense>;

function FiscalPeriodButton() {
  const toast = useToast();
  return (
    <ButtonBase className="date-pill" onClick={() => toast(FISCAL_PERIOD_MESSAGE)}>
      <Icon name="calendar" />
      <span>Date Filter</span>
    </ButtonBase>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="procurement" element={<DepartmentLayout key="procurement" department={department('procurement')} icon="gear" aside={<FiscalPeriodButton />} />}>
          <Route index element={<Navigate to="vendor-material" replace />} />
          <Route path="overview" element={page(<OverviewPage />)} />
          <Route path="details" element={page(<DetailsPage />)} />
          <Route path="vendor-material" element={page(<VendorMaterialPage />)} />
        </Route>
        <Route path="quality-control" element={<DepartmentLayout key="qc" department={department('qc')} icon="clipboard" aside={<MonthFilter />} />}>
          <Route index element={<Navigate to="summary" replace />} />
          <Route path="summary" element={page(<SummaryPage />)} />
          <Route path="production" element={page(<ProductionPage />)} />
        </Route>
        <Route path="*" element={<Navigate to="/procurement/vendor-material" replace />} />
      </Route>
    </Routes>
  );
}
