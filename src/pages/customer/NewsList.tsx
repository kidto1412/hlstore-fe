import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/Pagination"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"
import {
  listPublicNews,
  type NewsArticle,
  type PaginationMeta,
} from "@/lib/apiService"
import { cn } from "@/lib/utils"

const CATEGORIES = ["ALL", "INFO", "PROMO", "EVENT", "UPDATE", "ESPORTS"]

export default function NewsList() {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("ALL")
  const [page, setPage] = useState(1)

  const fetchNews = useCallback(async () => {
    setLoading(true)
    try {
      const res = await listPublicNews({
        page,
        limit: 9,
        search: search.trim() || undefined,
        category: category !== "ALL" ? category : undefined,
      })
      const data = res.data.data
      setArticles(data?.items || [])
      setPagination(
        data?.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 },
      )
    } catch {
      setArticles([])
    } finally {
      setLoading(false)
    }
  }, [page, search, category])

  useEffect(() => {
    fetchNews()
  }, [fetchNews])

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface">
      <div className="lg:hidden">
        <MobileHeader title="Berita & Promo" showAuthActions />
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl pb-24 lg:pb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-headline text-headline-lg text-dark-on-surface">
              Berita, Promo &amp; Info Terbaru
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
              Ikuti kabar promo diamond, update patch game, dan pengumuman resmi HLSTORE.
            </p>
          </div>
          <div className="w-full md:w-72">
            <Input
              placeholder="Cari berita atau promo..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCategory(c)
                setPage(1)
              }}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                category === c
                  ? "bg-electric text-on-electric border-electric"
                  : "bg-dark-surface-container-low text-dark-on-surface-variant border-dark-outline-variant hover:border-electric hover:text-white",
              )}
            >
              {c === "ALL" ? "Semua" : c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 text-center text-dark-on-surface-variant text-sm">
            Memuat daftar berita...
          </div>
        ) : articles.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low">
            <p className="text-sm text-dark-on-surface-variant">
              Belum ada berita atau promo yang ditemukan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((item) => (
              <Link
                key={item.id}
                to={`/berita/${item.slug}`}
                className="group rounded-xl border border-dark-outline-variant bg-dark-surface-container-low hover:border-electric transition-all overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] w-full bg-dark-surface-container overflow-hidden">
                  <img
                    src={item.coverImage || "/images/SLIDER1.jpeg"}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex flex-col flex-1 gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="default">{item.category}</Badge>
                    <span className="text-xs text-dark-on-surface-variant">
                      {new Date(item.publishedAt || item.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h2 className="font-headline text-title-md text-dark-on-surface group-hover:text-electric transition-colors line-clamp-2">
                    {item.title}
                  </h2>
                  {item.excerpt && (
                    <p className="font-body text-body-sm text-dark-on-surface-variant line-clamp-3">
                      {item.excerpt}
                    </p>
                  )}
                  <span className="mt-auto pt-2 text-xs font-semibold text-electric">
                    Baca Selengkapnya →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={setPage} className="mt-8" />
      </main>

      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
