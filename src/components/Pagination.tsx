import { useMemo } from 'react'

type PaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

export const Pagination = ({ page, pageCount, onPageChange }: PaginationProps) => {
  const pages = useMemo(() => {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }, [pageCount])

  if (pageCount <= 1) return null

  return (
    <nav className="pagination" aria-label="Cases pagination">
      <button
        type="button"
        className="pagination-button"
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
      >
        Previous
      </button>
      <div className="pagination-pages" role="list">
        {pages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            role="listitem"
            className={`pagination-page ${pageNumber === page ? 'is-active' : ''}`}
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === page ? 'page' : undefined}
          >
            {pageNumber}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="pagination-button"
        onClick={() => onPageChange(Math.min(pageCount, page + 1))}
        disabled={page === pageCount}
      >
        Next
      </button>
    </nav>
  )
}
