import { Link, type LinkProps } from '@tanstack/react-router';

export type SearchUpdater = NonNullable<LinkProps['search']>;

export type PaginatorProps = {
  currentPage: number;
  totalPages: number;
  to?: LinkProps['to'];
  search?: (page: number) => SearchUpdater;
  className?: string;
};

const defaultSearch =
  (page: number): SearchUpdater =>
  (prev) => ({ ...prev, page });

const range = (start: number, end: number) =>
  Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

function getItems(current: number, total: number): Array<number | '…'> {
  if (total <= 10) return range(1, total);

  const pages = new Set(
    [
      1,
      2,
      current - 2,
      current - 1,
      current,
      current + 1,
      current + 2,
      total - 2,
      total - 1,
      total,
    ].filter((p) => p >= 1 && p <= total),
  );

  return [...pages]
    .sort((a, b) => a - b)
    .flatMap((p, i, arr) => {
      const prev = arr[i - 1];
      if (!prev || p - prev === 1) return [p];
      return p - prev === 2 ? [prev + 1, p] : ['…', p];
    });
}

export function Paginator({
  currentPage,
  totalPages,
  to = '.',
  search = defaultSearch,
  className = '',
}: PaginatorProps) {
  if (totalPages <= 1) return null;

  const cur = Math.min(Math.max(currentPage, 1), totalPages);
  const nav = (label: string, page: number, disabled: boolean) =>
    disabled ? (
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="paginator-btn paginator-btn--disabled"
      >
        {label}
      </button>
    ) : (
      <Link to={to} search={search(page)} className="paginator-btn" aria-label={`${label} page`}>
        {label}
      </Link>
    );

  return (
    <nav aria-label="Pagination" className={`flex items-center gap-1 ${className}`}>
      {nav('Prev', cur - 1, cur <= 1)}
      {getItems(cur, totalPages).map((item, i) =>
        item === '…' ? (
          <span key={`e${i}`} className="px-2">
            …
          </span>
        ) : (
          <Link
            key={item}
            to={to}
            search={search(item)}
            aria-current={item === cur ? 'page' : undefined}
            className={item === cur ? 'paginator-link paginator-link--active' : 'paginator-link'}
          >
            {item}
          </Link>
        ),
      )}
      {nav('Next', cur + 1, cur >= totalPages)}
    </nav>
  );
}
