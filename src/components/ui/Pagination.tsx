import { cn } from "@/lib/utils"
import type { PaginationMeta } from "@/lib/apiService"

interface PaginationProps {
  pagination: PaginationMeta
  onPageChange: (page: number) => void
  className?: string
}

export function Pagination({ pagination, onPageChange, className }: PaginationProps) {
  const { page, limit, total, totalPages } = pagination

  if (total === 0) return null

  const start = (page - 1) * limit + 1
  const end = Math.min(page * limit, total)

  const pages: (number | "...")[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push("...")
    const lo = Math.max(2, page - 1)
    const hi = Math.min(totalPages - 1, page + 1)
    for (let i = lo; i <= hi; i++) pages.push(i)
    if (page < totalPages - 2) pages.push("...")
    pages.push(totalPages)
  }

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant",
        className,
      )}
    >
      <p className="font-body text-xs sm:text-body-sm text-dark-on-surface-variant">
        Menampilkan <span className="font-semibold text-dark-on-surface">{start}–{end}</span> dari{" "}
        <span className="font-semibold text-dark-on-surface">{total}</span> data
      </p>

      {totalPages > 1 && (
        <nav aria-label="Navigasi halaman" className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-electric disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            Sebelumnya
          </button>

          {pages.map((p, idx) =>
            p === "..." ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-xs text-dark-on-surface-variant">
                ...
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={cn(
                  "min-w-[32px] h-8 px-2 rounded-md text-xs font-semibold border transition-colors",
                  p === page
                    ? "bg-electric text-on-electric border-electric"
                    : "bg-dark-surface-container-low text-dark-on-surface border-dark-outline-variant hover:border-electric",
                )}
              >
                {p}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-electric disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            Berikutnya
          </button>
        </nav>
      )}
    </div>
  )
}
