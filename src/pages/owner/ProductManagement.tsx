import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatRupiah } from "@/lib/utils"
import {
  listProducts,
  listGames,
  createProduct,
  updateProduct,
  getGameMargins,
  tokovoucherProdukByCode,
  type GameMarginRule,
} from "@/lib/apiService"

const GAME_CODE_TO_PREFIX: Record<string, string> = {
  MOBILE_LEGENDS: "ML",
  FREE_FIRE: "FF",
  PUBG_MOBILE: "PUBG",
  HONOR_OF_KING: "HOK",
  MAGIC_CHESS: "MC",
  POINT_BLANK: "PB",
  ROBLOX: "ROBUX",
}

export default function OwnerProductMgmt() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<any[]>([])
  const [games, setGames] = useState<any[]>([])
  const [margins, setMargins] = useState<GameMarginRule[]>([])
  const [supplierPrices, setSupplierPrices] = useState<Record<string, number>>({})
  const [selectedGameId, setSelectedGameId] = useState<string>("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [showGuide, setShowGuide] = useState(true)

  // Modal Create / Edit
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any | null>(null)
  const [form, setForm] = useState({
    gameId: "",
    supplierProductId: "",
    name: "",
    type: "DIAMOND" as "DIAMOND" | "MEMBERSHIP" | "UC",
    nominal: "100",
    customerPrice: "0",
    resellerPrice: "0",
    ownerMargin: "0",
    isActive: true,
  })

  const fetchData = () => {
    setLoading(true)
    Promise.all([
      listProducts().catch(() => ({ data: { data: [] } })),
      listGames().catch(() => ({ data: { data: [] } })),
      getGameMargins().catch(() => ({ data: { data: [] } })),
    ])
      .then(([prodRes, gameRes, marginRes]) => {
        setProducts(Array.isArray(prodRes.data?.data) ? prodRes.data.data : [])
        const gameList = Array.isArray(gameRes.data?.data) ? gameRes.data.data : []
        setGames(gameList)
        setMargins(Array.isArray(marginRes.data?.data) ? marginRes.data.data : [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
  }, [])

  const openCreate = () => {
    setEditingProduct(null)
    const defaultGameId = selectedGameId !== "ALL" ? selectedGameId : games[0]?.id || ""
    setForm({
      gameId: defaultGameId,
      supplierProductId: "",
      name: "",
      type: "DIAMOND",
      nominal: "100",
      customerPrice: "0",
      resellerPrice: "0",
      ownerMargin: "0",
      isActive: true,
    })
    setModalOpen(true)
  }

  const openEdit = (p: any) => {
    setEditingProduct(p)
    setForm({
      gameId: p.gameId,
      supplierProductId: p.supplierProductId || "",
      name: p.name || "",
      type: p.type || "DIAMOND",
      nominal: String(p.nominal || 1),
      customerPrice: String(p.customerPrice || 0),
      resellerPrice: String(p.resellerPrice || 0),
      ownerMargin: String(p.ownerMargin || 0),
      isActive: Boolean(p.isActive),
    })
    setModalOpen(true)
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback("")
    try {
      const payload = {
        gameId: form.gameId,
        supplierProductId: form.supplierProductId.trim() || undefined,
        name: form.name.trim(),
        type: form.type,
        nominal: Math.max(1, Number(form.nominal) || 1),
        customerPrice: Math.max(0, Number(form.customerPrice) || 0),
        resellerPrice: Math.max(0, Number(form.resellerPrice) || 0),
        ownerMargin: Math.max(0, Number(form.ownerMargin) || 0),
      }
      if (editingProduct) {
        await updateProduct(editingProduct.id, { ...payload, isActive: form.isActive })
        setFeedback(`Produk "${payload.name}" berhasil diperbarui.`)
      } else {
        await createProduct(payload)
        setFeedback(`Produk baru "${payload.name}" berhasil ditambahkan.`)
      }
      setModalOpen(false)
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal menyimpan produk")
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (p: any) => {
    setSaving(true)
    setFeedback("")
    try {
      await updateProduct(p.id, { isActive: !p.isActive })
      setFeedback(`Produk "${p.name}" berhasil ${p.isActive ? "dinonaktifkan" : "diaktifkan"}.`)
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal mengubah status produk")
    } finally {
      setSaving(false)
    }
  }

  const handleSyncSupplier = async () => {
    const targetGame =
      selectedGameId !== "ALL" ? games.find((g) => g.id === selectedGameId) : games[0]
    if (!targetGame) {
      setFeedback("Pilih game terlebih dahulu untuk sinkronisasi supplier.")
      return
    }
    const prefix = GAME_CODE_TO_PREFIX[targetGame.code] || targetGame.code?.slice(0, 6) || "ML"
    const marginRule = margins.find((m) => m.gameId === targetGame.id)
    const pubPct = marginRule?.publicMarginPct ?? 5
    const resPct = marginRule?.resellerMarginPct ?? 2
    const flatFee = marginRule?.flatFee ?? 0

    setSyncing(true)
    setFeedback("")
    try {
      const res = await tokovoucherProdukByCode(prefix)
      const list = res.data?.data?.data || res.data?.data || []
      if (!Array.isArray(list) || list.length === 0) {
        setFeedback(`Tidak ada produk ditemukan di Tokovoucher untuk kode "${prefix}".`)
        return
      }

      const priceMap: Record<string, number> = { ...supplierPrices }
      let createdCount = 0
      let updatedCount = 0

      for (const item of list.slice(0, 25)) {
        const sku = String(item.code || "")
        if (!sku) continue
        const modal = Number(item.price || 0)
        priceMap[sku] = modal
        const customerPrice = Math.ceil(modal * (1 + pubPct / 100)) + flatFee
        const resellerPrice = Math.ceil(modal * (1 + resPct / 100)) + flatFee
        const ownerMargin = Math.max(0, customerPrice - modal)
        const nominalMatch = String(item.nama_produk || sku).match(/\d+/)
        const nominal = nominalMatch ? Math.max(1, parseInt(nominalMatch[0], 10)) : 1

        const existing = products.find(
          (p) => p.gameId === targetGame.id && p.supplierProductId === sku,
        )
        if (existing) {
          await updateProduct(existing.id, {
            name: item.nama_produk || existing.name,
            customerPrice,
            resellerPrice,
            ownerMargin,
          })
          updatedCount += 1
        } else {
          await createProduct({
            gameId: targetGame.id,
            supplierProductId: sku,
            name: item.nama_produk || sku,
            type: "DIAMOND",
            nominal,
            customerPrice,
            resellerPrice,
            ownerMargin,
          })
          createdCount += 1
        }
      }

      setSupplierPrices(priceMap)
      setFeedback(
        `Sinkronisasi ${targetGame.name} (${prefix}) selesai: ${createdCount} produk baru, ${updatedCount} produk diperbarui sesuai margin (${pubPct}% publik / ${resPct}% reseller).`,
      )
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal sinkronisasi Tokovoucher")
    } finally {
      setSyncing(false)
    }
  }

  const filteredProducts = products.filter((p) => {
    if (selectedGameId !== "ALL" && p.gameId !== selectedGameId) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [p.name, p.supplierProductId, p.game?.name].filter(Boolean).join(" ").toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Produk &amp; Harga</h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Kelola produk (tambah, edit, aktif/nonaktif), sinkronisasi harga Tokovoucher, dan bandingkan margin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowGuide((v) => !v)}>
              {showGuide ? "Sembunyikan Panduan" : "Lihat Panduan"}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/owner/harga")}>
              Atur Margin Game
            </Button>
            <Button type="button" variant="secondary" size="sm" disabled={syncing} onClick={handleSyncSupplier}>
              {syncing ? "Menyinkronkan..." : "Sinkronkan Tokovoucher"}
            </Button>
            <Button type="button" size="sm" onClick={openCreate}>
              + Tambah Produk
            </Button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {feedback && (
            <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
              {feedback}
            </div>
          )}

          {showGuide && (
            <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-electric/50 text-body-sm text-dark-on-surface space-y-2">
              <h2 className="font-headline text-title-md text-dark-primary">
                Cara Penggunaan &amp; Pembanding Harga
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-dark-on-surface-variant">
                <li>
                  <strong>Tambah / Edit Produk:</strong> Klik <em>+ Tambah Produk</em> atau <em>Edit</em> pada baris produk untuk mengatur SKU supplier, Harga Publik, Harga Reseller, dan Margin Owner.
                </li>
                <li>
                  <strong>Sinkronkan Tokovoucher:</strong> Pilih game lalu klik <em>Sinkronkan Tokovoucher</em> untuk menarik harga modal live terbaru dan otomatis menghitung Harga Publik &amp; Harga Reseller berdasarkan aturan di menu <em>Atur Margin Game</em>.
                </li>
                <li>
                  <strong>Pembanding Harga:</strong> Di tabel &amp; form Edit Anda bisa langsung membandingkan <strong>Harga Publik</strong> vs <strong>Harga Reseller</strong> (selisih diskon reseller) serta <strong>Untung Owner</strong>.
                </li>
              </ul>
            </section>
          )}

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSelectedGameId("ALL")}
                  className={
                    selectedGameId === "ALL"
                      ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                      : "px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md"
                  }
                >
                  Semua ({products.length})
                </button>
                {games.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGameId(g.id)}
                    className={
                      selectedGameId === g.id
                        ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                        : "px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md"
                    }
                  >
                    {g.name}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari SKU atau nama produk..."
                className="px-3 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
              />
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU &amp; Produk</TableHead>
                    <TableHead className="text-right">Modal Supplier</TableHead>
                    <TableHead className="text-right">Harga Publik</TableHead>
                    <TableHead className="text-right">Harga Reseller</TableHead>
                    <TableHead className="text-right">Selisih &amp; Untung</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Memuat produk...
                      </td>
                    </TableRow>
                  ) : filteredProducts.length === 0 ? (
                    <TableRow>
                      <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Belum ada produk. Klik "+ Tambah Produk" atau "Sinkronkan Tokovoucher".
                      </td>
                    </TableRow>
                  ) : (
                    filteredProducts.map((p) => {
                      const liveModal = p.supplierProductId ? supplierPrices[p.supplierProductId] : undefined
                      const estimatedModal = liveModal ?? Math.max(0, Number(p.customerPrice || 0) - Number(p.ownerMargin || 0))
                      const resellerDiff = p.resellerPrice ? Math.max(0, Number(p.customerPrice || 0) - Number(p.resellerPrice || 0)) : 0
                      return (
                        <TableRow key={p.id}>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-dark-on-surface">{p.name}</span>
                              <span className="font-mono text-mono-md text-dark-on-surface-variant">
                                {p.supplierProductId || p.id.slice(0, 8)} • {p.game?.name || "-"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-mono text-body-sm text-dark-on-surface-variant tabular-nums">
                              {formatRupiah(estimatedModal)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-body text-body-md text-dark-on-surface tabular-nums">
                              {formatRupiah(p.customerPrice)}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-body text-label-lg text-dark-primary tabular-nums">
                              {p.resellerPrice ? formatRupiah(p.resellerPrice) : "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end">
                              <span className="font-body text-label-md text-success tabular-nums">
                                + {formatRupiah(p.ownerMargin || 0)}
                              </span>
                              {resellerDiff > 0 && (
                                <span className="text-[11px] text-dark-on-surface-variant">
                                  Hemat reseller: {formatRupiah(resellerDiff)}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={p.isActive ? "success" : "error"}>
                              {p.isActive ? "Aktif" : "Nonaktif"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(p)}>
                                Edit
                              </Button>
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={saving}
                                onClick={() => handleToggleActive(p)}
                              >
                                {p.isActive ? "Nonaktifkan" : "Aktifkan"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Tambah / Edit Produk */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveProduct}
            className="w-full max-w-lg rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              {editingProduct ? "Edit Produk & Harga" : "Tambah Produk Baru"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Game</label>
                <select
                  required
                  value={form.gameId}
                  onChange={(e) => setForm({ ...form, gameId: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  {games.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Kode SKU Supplier</label>
                <Input
                  value={form.supplierProductId}
                  onChange={(e) => setForm({ ...form, supplierProductId: e.target.value })}
                  placeholder="Contoh: MLBB86"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nama Produk</label>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Contoh: 86 Diamonds"
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Tipe</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  <option value="DIAMOND">DIAMOND</option>
                  <option value="MEMBERSHIP">MEMBERSHIP</option>
                  <option value="UC">UC</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nominal</label>
                <Input
                  required
                  type="number"
                  min={1}
                  value={form.nominal}
                  onChange={(e) => setForm({ ...form, nominal: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Harga Publik (Rp)</label>
                <Input
                  required
                  type="number"
                  min={0}
                  value={form.customerPrice}
                  onChange={(e) => setForm({ ...form, customerPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Harga Reseller (Rp)</label>
                <Input
                  type="number"
                  min={0}
                  value={form.resellerPrice}
                  onChange={(e) => setForm({ ...form, resellerPrice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Margin Owner (Rp)</label>
                <Input
                  required
                  type="number"
                  min={0}
                  value={form.ownerMargin}
                  onChange={(e) => setForm({ ...form, ownerMargin: e.target.value })}
                />
              </div>
              {editingProduct && (
                <label className="flex items-center gap-2 text-body-sm text-dark-on-surface pt-5">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Produk Aktif
                </label>
              )}
            </div>

            <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant text-body-sm flex flex-wrap justify-between gap-2">
              <span>
                Selisih Publik vs Reseller:{" "}
                <strong className="text-dark-primary">
                  {formatRupiah(Math.max(0, Number(form.customerPrice || 0) - Number(form.resellerPrice || 0)))}
                </strong>
              </span>
              <span>
                Estimasi Modal:{" "}
                <strong className="text-dark-on-surface">
                  {formatRupiah(Math.max(0, Number(form.customerPrice || 0) - Number(form.ownerMargin || 0)))}
                </strong>
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setModalOpen(false)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Produk"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
