import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/Pagination"
import {
  listAdminTransactions,
  updateAdminTransactionStatus,
  extractPaginated,
  type PaginationMeta,
} from "@/lib/apiService"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"

const STATUS_OPTIONS = [
  "PENDING",
  "PAYMENT_PENDING",
  "PROCESSING",
  "SUCCESS",
  "FAILED",
  "REFUNDED",
] as const

function getStatusVariant(status: string): "success" | "error" | "warning" {
  if (status === "SUCCESS") return "success"
  if (status === "FAILED" || status === "REFUNDED") return "error"
  return "warning"
}

export default function AdminTransactions() {
  const { user } = useAuthStore()
  const [txs, setTxs] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [gameFilter, setGameFilter] = useState("ALL")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [selectedTx, setSelectedTx] = useState<any | null>(null)
  const [feedback, setFeedback] = useState("")

  const fetchTxs = (targetPage = page) => {
    setLoading(true)
    listAdminTransactions({
      page: targetPage,
      limit: 20,
      search: searchQuery.trim() || undefined,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
    })
      .then((res) => {
        const { items, pagination: meta } = extractPaginated<any>(res.data?.data)
        setTxs(items)
        setPagination(meta)
        if (selectedTx) {
          const updated = items.find((item: any) => item.id === selectedTx.id)
          if (updated) setSelectedTx(updated)
        }
      })
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTxs(page)
  }, [page, searchQuery, statusFilter])

  const handleStatusChange = async (id: string, status: string) => {
    if (!user?.id) return
    setFeedback("")
    try {
      await updateAdminTransactionStatus(id, { status, adminId: user.id })
      setFeedback(`Status transaksi berhasil diperbarui menjadi ${status}.`)
      fetchTxs()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui status transaksi")
    }
  }

  const uniqueGames = Array.from(
    new Set(txs.map((tx) => tx.game?.name).filter(Boolean)),
  ).sort() as string[]

  const filteredTxs = txs.filter((tx) => {
    if (statusFilter !== "ALL" && tx.status !== statusFilter) return false
    if (gameFilter !== "ALL" && tx.game?.name !== gameFilter) return false
    if (startDate || endDate) {
      const ts = new Date(tx.createdAt).getTime()
      if (Number.isNaN(ts)) return false
      if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false
      if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) return false
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [
        tx.orderNumber,
        tx.userGameId,
        tx.user?.name,
        tx.user?.email,
        tx.product?.name,
        tx.game?.name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Transaksi Pelanggan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cari, filter, lihat detail pesanan, dan perbarui status transaksi pelanggan.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => fetchTxs(page)}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

      {/* Search & Filter Bar */}
      <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-5 gap-gutter-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari invoice, ID tujuan, nama/email..."
          className="md:col-span-2 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        />
        <select
          aria-label="Filter status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        >
          <option value="ALL">Semua Status ({txs.length})</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter game"
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value)}
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        >
          <option value="ALL">Semua Game</option>
          {uniqueGames.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="Dari tanggal"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-2 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
          />
          <input
            type="date"
            aria-label="Sampai tanggal"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-2 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
          />
        </div>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-dark-on-surface">
            Daftar Pesanan Masuk ({filteredTxs.length})
          </h2>
          {(searchQuery || statusFilter !== "ALL" || gameFilter !== "ALL" || startDate || endDate) && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery("")
                setStatusFilter("ALL")
                setGameFilter("ALL")
                setStartDate("")
                setEndDate("")
              }}
            >
              Reset Filter
            </Button>
          )}
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Tujuan</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat transaksi...</td>
                </TableRow>
              ) : filteredTxs.length === 0 ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Tidak ada transaksi yang cocok.</td>
                </TableRow>
              ) : (
                filteredTxs.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => setSelectedTx(tx)}
                        className="font-mono text-mono-md text-dark-primary hover:underline text-left"
                      >
                        {tx.orderNumber}
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-dark-on-surface">{tx.user?.name || "Guest"}</span>
                        <span className="font-body text-[11px] text-dark-on-surface-variant">{tx.user?.email || "—"}</span>
                      </div>
                    </TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}{tx.userServerId ? ` (${tx.userServerId})` : ""}</span></TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                        <span className="font-body text-[11px] text-dark-on-surface-variant">{tx.game?.name || "—"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span></TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(tx.status)}>
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedTx(tx)}>
                          Detail
                        </Button>
                        <select
                          aria-label={`Ubah status ${tx.orderNumber}`}
                          value={tx.status}
                          onChange={(e) => handleStatusChange(tx.id, e.target.value)}
                          className="px-2 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
        <div className="p-4">
          <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
        </div>
      </section>

      {/* Detail Transaksi Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Detail Transaksi Pelanggan</h2>
                <p className="font-mono text-mono-md text-dark-primary">{selectedTx.orderNumber}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedTx(null)}>
                Tutup
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-body-sm">
              <div>
                <span className="text-dark-on-surface-variant block">Waktu Order</span>
                <span className="text-dark-on-surface">{new Date(selectedTx.createdAt).toLocaleString("id-ID")}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Pelanggan</span>
                <span className="text-dark-on-surface">
                  {selectedTx.user?.name || "Guest"} ({selectedTx.user?.email || "—"})
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Game &amp; Produk</span>
                <span className="text-dark-on-surface">
                  {selectedTx.game?.name || "—"} • {selectedTx.product?.name || selectedTx.productId}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">ID Tujuan</span>
                <span className="font-mono text-dark-on-surface">
                  {selectedTx.userGameId}
                  {selectedTx.userServerId ? ` (${selectedTx.userServerId})` : ""}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Total Bayar</span>
                <span className="font-semibold text-dark-on-surface tabular-nums">
                  {formatRupiah(selectedTx.customerPrice || 0)}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Metode Pembayaran</span>
                <span className="text-dark-on-surface">
                  {selectedTx.payments?.[0]?.methodDetail || "—"} ({selectedTx.paymentStatus})
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Status Top-Up</span>
                <Badge variant={getStatusVariant(selectedTx.status)}>{selectedTx.status}</Badge>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">ID Transaksi Supplier</span>
                <span className="font-mono text-dark-on-surface">{selectedTx.supplierTransactionId || "—"}</span>
              </div>
              {selectedTx.failedReason && (
                <div className="col-span-2">
                  <span className="text-dark-on-surface-variant block">Catatan / Alasan Gagal</span>
                  <span className="text-dark-error">{selectedTx.failedReason}</span>
                </div>
              )}
            </div>

            <div className="border-t border-dark-outline-variant pt-3 flex items-center justify-between gap-2">
              <span className="text-body-sm text-dark-on-surface-variant">Ubah Status:</span>
              <select
                value={selectedTx.status}
                onChange={(e) => handleStatusChange(selectedTx.id, e.target.value)}
                className="px-3 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
