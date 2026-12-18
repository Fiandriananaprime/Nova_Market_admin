import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';

export interface Column<T> {
  key: string;
  header: ReactNode;
  render?: (item: T, index: number) => ReactNode;
  className?: string;
}

interface AdminTableCardProps<T> {
  title: string;
  headerAction?: ReactNode;
  data: T[];
  columns: Column<T>[];
  viewAllHref?: string;
  className?: string;
  rowKey: (item: T, index: number) => string | number;
  rowHref?: (item: T) => string;
  headerOverflowVisible?: boolean;
}

const TableCard = <T,>({
  title,
  headerAction,
  data,
  columns,
  viewAllHref,
  className = '',
  rowKey,
  rowHref,
  headerOverflowVisible = false,
}: AdminTableCardProps<T>) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <div className={`overflow-visible rounded-xl border border-border bg-card ${className}`}>
      {(title || headerAction || viewAllHref) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <h2 className="font-display font-semibold text-secondary-foreground">
            {title}
          </h2>

          {headerAction ? (
            headerAction
          ) : viewAllHref ? (
            <Link to={viewAllHref} className="text-xs text-primary hover:underline">
              {t('View all')}
            </Link>
          ) : null}
        </div>
      )}

      <div className={headerOverflowVisible ? 'overflow-visible' : 'overflow-x-auto'}>
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-b border-border bg-secondary">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-2.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase ${
                    column.className ?? ''
                  }`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  {t('No data available')}
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={rowKey(item, index)}
                  onClick={() => {
                    if (rowHref) navigate(rowHref(item));
                  }}
                  onKeyDown={(event) => {
                    if (rowHref && (event.key === 'Enter' || event.key === ' ')) {
                      event.preventDefault();
                      navigate(rowHref(item));
                    }
                  }}
                  tabIndex={rowHref ? 0 : undefined}
                  className={`transition-colors hover:bg-secondary ${
                    rowHref ? 'cursor-pointer focus-visible:bg-secondary focus-visible:outline-none' : ''
                  }`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`px-4 py-3 ${column.className ?? ''}`}>
                      {column.render
                        ? column.render(item, index)
                        : String(item[column.key as keyof T] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableCard;
