import React from 'react';
import { LoadingState, EmptyState } from './StateViews';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyTitle = 'No records available',
  emptyDescription = 'No items match the current filter criteria.',
  emptyAction,
}: DataTableProps<T>) {
  if (loading && data.length === 0) {
    return <LoadingState />;
  }

  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-void-border text-[11px] font-mono uppercase tracking-wider text-void-muted">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`pb-3 px-2 first:pl-0 last:pr-0 font-medium whitespace-nowrap ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-void-border/50 text-xs">
          {data.map((row) => (
            <tr key={rowKey(row)} className="hover:bg-void-secondary/60 transition-colors duration-150">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3.5 px-2 first:pl-0 last:pr-0 align-middle ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
