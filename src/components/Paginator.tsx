// src/components/Paginator
import type { ReactNode } from 'react';

export type PaginatorProps = {
  currentPage: number;
  totalPages: number;
  renderLink: (args: { page: number; isCurrent: boolean; className: string }) => ReactNode;
};

export function Paginator({ currentPage, totalPages, renderLink }: PaginatorProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label="Pagination" className="flex gap-2">
      {pages.map((page) => {
        const isCurrent = page === currentPage;
        const className = isCurrent ? 'pager-link pager-link--active' : 'pager-link';

        return <span key={page}>{renderLink({ page, isCurrent, className })}</span>;
      })}
    </nav>
  );
}
