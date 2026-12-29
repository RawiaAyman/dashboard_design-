import type { DataSource } from './dataSource';
import { createHttpDataSource } from './httpDataSource';
import { mockDataSource } from './mockDataSource';

export const isMockData = import.meta.env.VITE_DATA_SOURCE !== 'api';

export const dataSource: DataSource = isMockData
  ? mockDataSource
  : createHttpDataSource(import.meta.env.VITE_API_BASE_URL ?? '/api');
