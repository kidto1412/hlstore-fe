import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/Pagination"
import { RichTextEditor } from "@/components/ui/RichTextEditor"
import {
  adminListNews,
  adminCreateNews,
  adminUpdateNews,
  adminDeleteNews,
  type NewsArticle,
  type NewsStatus,
  type PaginationMeta,
} from "@/lib/apiService"

const CATEGORIES = ["INFO", "PROMO", "EVENT", "UPDATE", "ESPORTS"]

const STATUS_BADGE: Record<NewsStatus, { label: string; variant: "success" | "secondary" | "default" }> = {
  PUBLISHED: { label: "Tayang", variant: "success" },
  DRAFT: { label: "Draft", variant: "secondary" },
  ARCHIVED: { label: "Arsip", variant: "default" },
}

export default function NewsManagement() {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("ALL")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [page, setPage] = useState(1)

  // Modal / Form state
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null)

  const [title, setTitle] = useState("")
  const [slug, setSlug] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [category, setCategory] = useState("INFO")
  const [status, setStatus] = useState<NewsStatus>("PUBLISHED")
  const [isFeatured, setIsFeatured] = useState(false)
  const [content, setContent] = useState("")

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminListNews({
        page,
        limit: 10,
        search: search.trim() || undefined,
        category: categoryFilter !== "ALL" ? categoryFilter : undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
      })
      const data = res.data.data
      setArticles(data?.items || [])
      setPagination(
        data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
      )
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Gagal memuat daftar berita",
      })
    } finally {
      setLoading(false)
    }
  }, [page, search, categoryFilter, statusFilter])

  useEffect(() => {
    fetchArticles()
  }, [fetchArticles])

  function openCreate() {
    setEditingId(null)
    setTitle("")
    setSlug("")
    setExcerpt("")
    setCoverImage("")
    setCategory("INFO")
    setStatus("PUBLISHED")
    setIsFeatured(false)
    setContent("")
    setIsEditorOpen(true)
  }

  function openEdit(item: NewsArticle) {
    setEditingId(item.id)
    setTitle(item.title)
    setSlug(item.slug)
    setExcerpt(item.excerpt || "")
    setCoverImage(item.coverImage || "")
    setCategory(item.category || "INFO")
    setStatus(item.status)
    setIsFeatured(item.isFeatured)
    setContent(item.content || "")
    setIsEditorOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || title.trim().length < 3) {
      setFeedback({ type: "error", text: "Judul berita minimal 3 karakter" })
      return
    }
    const plainText = content.replace(/<[^>]*>/g, "").trim()
    if (plainText.length < 10) {
      setFeedback({ type: "error", text: "Konten artikel minimal 10 karakter" })
      return
    }

    setSaving(true)
    setFeedback(null)
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim() || null,
        coverImage: coverImage.trim() || null,
        category,
        status,
        isFeatured,
        content,
      }
      if (editingId) {
        await adminUpdateNews(editingId, payload)
        setFeedback({ type: "success", text: "Artikel berita berhasil diperbarui." })
      } else {
        await adminCreateNews(payload)
        setFeedback({ type: "success", text: "Artikel berita berhasil dibuat." })
      }
      setIsEditorOpen(false)
      fetchArticles()
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Gagal menyimpan berita",
      })
    } finally {
      setSaving(false)
    }
  }

  async function handleQuickToggleStatus(item: NewsArticle) {
    const nextStatus: NewsStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
    try {
      await adminUpdateNews(item.id, { status: nextStatus })
      setFeedback({
        type: "success",
        text: nextStatus === "PUBLISHED" ? "Berita ditayangkan." : "Berita dijadikan draft.",
      })
      fetchArticles()
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Gagal mengubah status",
      })
    }
  }

  async function handleDelete(item: NewsArticle) {
    if (!window.confirm(`Hapus artikel "${item.title}" secara permanen?`)) return
    try {
      await adminDeleteNews(item.id)
      setFeedback({ type: "success", text: "Artikel berita dihapus." })
      fetchArticles()
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Gagal menghapus berita",
      })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Manajemen Berita &amp; Artikel
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Tulis, edit, dan kelola artikel promo atau pengumuman yang tampil di halaman Beranda.
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          + Tulis Berita Baru
        </Button>
      </div>

      {feedback && (
        <div
          className={`rounded-md border p-3 text-sm ${
            feedback.type === "error"
              ? "border-dark-error/60 bg-dark-error/10 text-dark-error"
              : "border-electric bg-dark-surface-container-low text-dark-on-surface"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Filters */}
      <Card className="bg-dark-surface-container-low border-dark-outline-variant">
        <CardContent className="pt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <Input
              placeholder="Cari judul, slug, atau ringkasan berita..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
              className="w-full h-10 px-3 rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest text-sm text-dark-on-surface"
            >
              <option value="ALL">Semua Kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="w-full h-10 px-3 rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest text-sm text-dark-on-surface"
            >
              <option value="ALL">Semua Status</option>
              <option value="PUBLISHED">Tayang (Published)</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Arsip</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Article List */}
      <Card className="bg-dark-surface-container-low border-dark-outline-variant">
        <CardHeader className="border-b border-dark-outline-variant pb-3">
          <CardTitle className="text-title-md">
            Daftar Artikel ({pagination.total})
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {loading ? (
            <p className="text-sm text-dark-on-surface-variant py-8 text-center">
              Memuat artikel berita...
            </p>
          ) : articles.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-dark-on-surface-variant mb-3">
                Belum ada artikel berita yang sesuai filter.
              </p>
              <Button variant="primary" size="sm" onClick={openCreate}>
                Buat Artikel Pertama
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-dark-outline-variant">
              {articles.map((item) => {
                const badge = STATUS_BADGE[item.status] || STATUS_BADGE.DRAFT
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {item.coverImage ? (
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          className="w-20 h-14 rounded-lg object-cover border border-dark-outline-variant shrink-0"
                        />
                      ) : (
                        <div className="w-20 h-14 rounded-lg bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center shrink-0">
                          <span className="material-symbols-outlined text-dark-on-surface-variant">
                            newspaper
                          </span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          <Badge variant="default">{item.category}</Badge>
                          {item.isFeatured && <Badge variant="secondary">Unggulan</Badge>}
                        </div>
                        <h3 className="font-body text-sm sm:text-base font-semibold text-dark-on-surface truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-dark-on-surface-variant truncate">
                          /{item.slug} •{" "}
                          {new Date(item.publishedAt || item.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                          {item.author?.name ? ` • oleh ${item.author.name}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleQuickToggleStatus(item)}
                      >
                        {item.status === "PUBLISHED" ? "Jadikan Draft" : "Tayangkan"}
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-dark-error border-dark-error/40 hover:bg-dark-error/10"
                        onClick={() => handleDelete(item)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={setPage} className="mt-4" />
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-xl bg-dark-surface-container border border-dark-outline-variant shadow-2xl overflow-hidden my-6">
            <div className="px-6 py-4 bg-navy border-b border-dark-outline-variant flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-white">
                {editingId ? "Edit Artikel Berita" : "Tulis Artikel Berita Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="text-white/70 hover:text-white text-sm font-semibold"
              >
                Tutup ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                    Judul Berita *
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Promo Diamond MLBB Akhir Tahun"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                    Slug URL (Opsional, otomatis dari judul)
                  </label>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="promo-diamond-mlbb-akhir-tahun"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                    Kategori
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest text-sm text-dark-on-surface"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                    Status Publikasi
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as NewsStatus)}
                    className="w-full h-10 px-3 rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest text-sm text-dark-on-surface"
                  >
                    <option value="PUBLISHED">Tayang (Published)</option>
                    <option value="DRAFT">Draft</option>
                    <option value="ARCHIVED">Arsip</option>
                  </select>
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm text-dark-on-surface cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded border-dark-outline-variant"
                    />
                    Tandai sebagai Berita Unggulan
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                  URL Gambar Sampul (Opsional)
                </label>
                <Input
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://... atau /images/SLIDER1.jpeg"
                />
                {coverImage.trim() && (
                  <img
                    src={coverImage.trim()}
                    alt="Preview sampul"
                    className="mt-2 h-28 rounded-lg object-cover border border-dark-outline-variant"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                  Ringkasan Singkat (Excerpt)
                </label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={2}
                  placeholder="Ringkasan singkat yang tampil di kartu berita halaman Beranda..."
                  className="w-full p-3 rounded-md border border-dark-outline-variant bg-dark-surface-container-lowest text-sm text-dark-on-surface focus:outline-none focus:border-electric"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-on-surface mb-1">
                  Konten Artikel (Editor Teks Lengkap) *
                </label>
                <RichTextEditor value={content} onChange={setContent} />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-dark-outline-variant">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditorOpen(false)}
                >
                  Batal
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Artikel"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
