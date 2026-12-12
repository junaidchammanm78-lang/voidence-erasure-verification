import React from 'react';
import { DashboardLayout } from './DashboardLayout';

export type NavigationModule =
  | 'overview'
  | 'inventory'
  | 'deletion'
  | 'residual'
  | 'retrieval'
  | 'resurrection'
  | 'evidence'
  | 'analytics'
  | 'settings';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <DashboardLayout>{children}</DashboardLayout>;
};
