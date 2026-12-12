import { ChevronLeft, ChevronRight } from 'lucide-react';

function getPageNumbers(currentPage, lastPage) {
  if (lastPage <= 5) {
    return Array.from({ length: lastPage }, (_, index) => index + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(lastPage - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis-left');
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  if (end < lastPage - 1) pages.push('ellipsis-right');
  pages.push(lastPage);

  return pages;
}

export function Pagination({
  currentPage,
  lastPage,
  total,
  from,
  to,
  itemLabel = 'roles',
  onPageChange,
}) {
  if (total === 0) return null;

  const pages = getPageNumbers(currentPage, Math.max(1, lastPage));

  return (
    <div className="flex flex-col gap-3 border-t border-[#E9DED2] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-[#85786E]">
        Showing <span className="font-medium text-[#252525]">{from}</span>–
        <span className="font-medium text-[#252525]">{to}</span> of{' '}
        <span className="font-medium text-[#252525]">{total}</span> {itemLabel}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-[#E9DED2] bg-white px-2.5 text-xs font-medium text-[#333333] transition-colors hover:bg-[#FBF6F0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((item) =>
          typeof item === 'string' ? (
            <span
              key={item}
              className="px-1.5 text-xs text-[#85786E] select-none"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              className={`h-8 min-w-8 rounded-[10px] px-2.5 text-xs font-medium transition-colors cursor-pointer ${
                item === currentPage
                  ? 'bg-[#252525] text-white border border-[#252525]'
                  : 'bg-white text-[#333333] border border-[#E9DED2] hover:bg-[#FBF6F0]'
              }`}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= lastPage}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-[10px] border border-[#E9DED2] bg-white px-2.5 text-xs font-medium text-[#333333] transition-colors hover:bg-[#FBF6F0] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
