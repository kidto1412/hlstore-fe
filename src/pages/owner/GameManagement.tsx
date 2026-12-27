import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { listGamesAdmin, createGame, updateGame, deleteGame } from "@/lib/apiService"
import type { Game, CreateGameDto, UpdateGameDto } from "@/types"

interface GameRow extends Game {
  productCount: number
}

export default function OwnerGameManagement() {
  const navigate = useNavigate()
  const [games, setGames] = useState<GameRow[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [openForm, setOpenForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<{ name: string; code: string; slug: string; isActive: boolean }>({
    name: "",
    code: "MOBILE_LEGENDS",
    slug: "",
    isActive: true,
  })
  const [error, setError] = useState("")

  const codes = [
    { value: "MOBILE_LEGENDS", label: "Mobile Legends" },
    { value: "FREE_FIRE", label: "Free Fire" },
    { value: "PUBG_MOBILE", label: "PUBG Mobile" },
  ]

  useEffect(() => {
    loadGames()
  }, [])

  async function loadGames() {
    setLoading(true)
    try {
      const res = await listGamesAdmin()
      const data = (res.data.data || []) as Game[]
      setGames(
        data.map((g) => ({
          ...g,
          productCount: (g as any).products?.length || 0,
        })),
      )
    } catch {
      setGames([])
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditId(null)
    setForm({ name: "", code: "MOBILE_LEGENDS", slug: "", isActive: true })
    setError("")
    setOpenForm(true)
  }

  function openEdit(game: Game) {
    setEditId(game.id)
    setForm({
      name: game.name,
      code: game.code,
      slug: game.slug || "",
      isActive: game.isActive ?? true,
    })
    setError("")
    setOpenForm(true)
  }

  function closeForm() {
    setOpenForm(false)
    setEditId(null)
    setError("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setSaving(true)
    try {
      const dto: CreateGameDto | UpdateGameDto = {
        name: form.name.trim(),
        ...(editId ? {} : { code: form.code as CreateGameDto["code"] }),
        ...(form.slug.trim() && { slug: form.slug.trim() }),
        isActive: form.isActive,
      }
      if (editId) {
        await updateGame(editId, dto as UpdateGameDto)
      } else {
        await createGame(dto as CreateGameDto)
      }
      closeForm()
      await loadGames()
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Gagal menyimpan game",
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Hapus game "${name}"?`)) return
    setDeletingId(id)
    try {
      await deleteGame(id)
      await loadGames()
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Gagal menghapus game",
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[1024px] flex bg-dark-surface items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-dark-outline-variant">hourglass_empty</span>
      </div>
    )
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-2">
            <a href="/" className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">bolt</span>
              </span>
              <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
            </a>
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-electric text-on-electric">Owner</span>
          </div>
          <nav aria-label="Menu Owner" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">analytics</span> Dashboard Penjualan</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span> Semua Transaksi</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span> Produk & Margin</a>
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">videogame_asset</span> Katalog Game</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">api</span> API & Saldo Supplier</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance</span> Laporan Keuangan</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span> Kelola Reseller & Admin</a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">payments</span> Metode Pembayaran</a>
          </nav>
        </div>
        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">OW</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Pemilik Utama</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Akses Penuh Sistem</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Katalog Game</h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant">Kelola daftar game yang tersedia untuk top up.</p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
            Tambah Game
          </button>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {error && (
            <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
              {error}
            </div>
          )}

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="w-full rounded-md bg-dark-surface-container-low border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Game</TableHead>
                    <TableHead className="text-center">Kode</TableHead>
                    <TableHead className="text-center">Produk</TableHead>
                    <TableHead className="text-center">Aktif</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {games.length === 0 ? (
                    <TableRow>
                      <td colSpan={5} className="px-4 py-3 text-center py-gutter-lg text-dark-on-surface-variant">
                        Belum ada game. Tambah game pertama kali.
                      </td>
                    </TableRow>
                  ) : (
                    games.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-body text-body-md text-dark-on-surface">{g.name}</span>
                            <span className="font-mono text-mono-md text-dark-on-surface-variant">{g.slug}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{g.code}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">{g.productCount}</span>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={g.isActive ? "success" : "error"}>
                            <span className={`w-1.5 h-1.5 rounded-full ${g.isActive ? "bg-success" : "bg-error"}`} aria-hidden="true"></span>
                            {g.isActive ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(g)}
                              className="w-8 h-8 rounded bg-dark-surface-container-high text-dark-on-surface-variant hover:bg-electric hover:text-on-electric flex items-center justify-center"
                              title="Edit"
                            >
                              <span className="material-symbols-outlined text-title-md" aria-hidden="true">edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(g.id, g.name)}
                              disabled={deletingId === g.id}
                              className="w-8 h-8 rounded bg-dark-surface-container-high text-dark-on-surface-variant hover:bg-error hover:text-on-error flex items-center justify-center"
                              title="Hapus"
                            >
                              {deletingId === g.id ? (
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">hourglass_empty</span>
                              ) : (
                                <span className="material-symbols-outlined text-title-md" aria-hidden="true">delete</span>
                              )}
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Form Dialog */}
      {openForm && (
        <>
          <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={closeForm} aria-hidden="true" />
          <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-md p-gutter-md bg-dark-surface-container-low border border-dark-outline-variant rounded-lg shadow-2xl">
            <div className="flex items-center justify-between mb-gutter-lg">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                {editId ? "Edit Game" : "Tambah Game"}
              </h2>
              <button type="button" onClick={closeForm} className="rounded bg-dark-surface-container-high text-dark-on-surface-variant hover:bg-dark-surface-container p-2">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Nama Game</span>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </div>
              {!editId && (
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Kode Game</span>
                  <select
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    className="w-full px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface focus:border-electric focus:ring-1 focus:ring-electric"
                  >
                    {codes.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Slug</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="mobile-legends"
                  className="w-full px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </div>
              <div className="flex items-center gap-gutter-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded bg-dark-surface-container-low border border-dark-outline-variant text-electric focus:ring-electric"
                />
                <span className="font-body text-label-md text-dark-on-surface">Aktif</span>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-gutter-md py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-gutter-md py-2.5 rounded bg-electric text-on-electric hover:bg-navy disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  {saving ? "Menyimpan..." : editId ? "Perbarui" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
