import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"
import { getPublicNews, type NewsArticle } from "@/lib/apiService"

export default function NewsDetail() {
  const { slug } = useParams<{ slug: string }>()
  const [article, setArticle] = useState<NewsArticle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError(false)
    getPublicNews(slug)
      .then((res) => setArticle(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [slug])

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface">
      <div className="lg:hidden">
        <MobileHeader title="Detail Berita" showAuthActions />
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-lg py-gutter-xl pb-24 lg:pb-12">
        <Link
          to="/berita"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-electric hover:underline mb-6"
        >
          ← Kembali ke Daftar Berita
        </Link>

        {loading ? (
          <div className="py-16 text-center text-sm text-dark-on-surface-variant">
            Memuat artikel...
          </div>
        ) : error || !article ? (
          <div className="py-16 text-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low">
            <h1 className="font-headline text-title-lg text-dark-on-surface mb-2">
              Berita Tidak Ditemukan
            </h1>
            <p className="text-sm text-dark-on-surface-variant">
              Artikel mungkin sudah dihapus atau belum dipublikasikan.
            </p>
          </div>
        ) : (
          <article className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low overflow-hidden">
            {article.coverImage && (
              <div className="aspect-[16/9] w-full bg-dark-surface-container overflow-hidden">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="default">{article.category}</Badge>
                {article.isFeatured && <Badge variant="secondary">Unggulan</Badge>}
                <span className="text-xs text-dark-on-surface-variant">
                  {new Date(article.publishedAt || article.createdAt).toLocaleDateString("id-ID", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
                {article.author?.name && (
                  <span className="text-xs text-dark-on-surface-variant">
                    • Ditulis oleh <strong className="text-dark-on-surface">{article.author.name}</strong>
                  </span>
                )}
              </div>

              <h1 className="font-headline text-headline-md sm:text-headline-lg text-dark-on-surface">
                {article.title}
              </h1>

              {article.excerpt && (
                <p className="text-base text-dark-on-surface-variant border-l-4 border-electric pl-4 italic">
                  {article.excerpt}
                </p>
              )}

              <div
                className="pt-4 border-t border-dark-outline-variant text-sm sm:text-base text-dark-on-surface leading-relaxed space-y-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-white [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-white [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_blockquote]:border-l-4 [&_blockquote]:border-electric [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-dark-on-surface-variant [&_a]:text-electric [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-4"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />
            </div>
          </article>
        )}
      </main>

      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
