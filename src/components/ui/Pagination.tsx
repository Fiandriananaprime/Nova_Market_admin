import { useTranslation } from 'react-i18next';

interface PaginationProps {
  current: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ current, total, onChange }: PaginationProps) {
  const { t } = useTranslation();

  const getPages = () => {
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | 'ellipsis')[] = [];
    pages.push(1);

    if (current > 4) {
      pages.push('ellipsis');
    }
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    if (current < total - 3) {
      pages.push('ellipsis');
    }
    pages.push(total);

    return pages;
  };

  if (total <= 1) return null;
  const pages = getPages();

  return (
    <nav
      aria-label={t('Pagination')}
      className="flex flex-wrap items-center gap-1"
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(1, current - 1))}
        disabled={current <= 1}
        className="rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:bg-secondary disabled:opacity-40"
      >
        {t('Previous')}
      </button>

      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="flex h-8 w-8 items-center justify-center text-sm text-muted-foreground"
          >
            ...
          </span>
        ) : (
          <button
            key={page}
            type="button"
            onClick={() => onChange(page)}
            aria-current={page === current ? 'page' : undefined}
            className={`h-8 w-8 rounded-lg border text-sm transition-colors ${
              page === current
                ? 'border-primary bg-primary text-white'
                : 'border-border hover:bg-secondary'
            }`}
          >
            {page}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(Math.min(total, current + 1))}
        disabled={current >= total}
        className="rounded-lg border border-border px-3 py-1.5 text-sm transition-colors hover:bg-secondary disabled:opacity-40"
      >
        {t('Next')}
      </button>
    </nav>
  );
}
