import Button from './Button'

type PaginationProps = {
  page: number
  totalPages: number
  totalCount: number
  onPageChange: (page: number) => void
}

function Pagination({ page, totalPages, totalCount, onPageChange }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-soft">
        Page {page} of {Math.max(totalPages, 1)} ({totalCount} {totalCount === 1 ? 'result' : 'results'})
      </p>

      <div className="flex gap-2">
        <Button variant="ghost" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button variant="ghost" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  )
}

export default Pagination