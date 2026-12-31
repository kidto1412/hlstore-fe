import { useState, useEffect } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/Pagination"
import {
  listTransactions,
  confirmAndProcessTransaction,
  syncSupplierTransactionStatus,
  updateTransactionStatus,
  extractPaginated,
  type PaginationMeta,
} from "@/lib/apiService"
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

export default function OwnerTransactionMgmt() {
  const [txs, setTxs] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [savingStatus, setSavingStatus] = useState(false)
  const [feedback, setFeedback] = useState("")

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [gameFilter, setGameFilter] = useState("ALL")
  const [userFilter, setUserFilter] = useState("ALL")

  // Detail & manual action modal
  const [selectedTx, setSelectedTx] = useState<any | null>(null)
  const [manualStatus, setManualStatus] = useState<string>("SUCCESS")
  const [manualNote, setManualNote] = useState<string>("")

  const fetchTransactions = (targetPage = page) => {
    setLoading(true)
    listTransactions({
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
    fetchTransactions(page)
  }, [page, searchQuery, statusFilter])

  const openDetail = (tx: any) => {
    setSelectedTx(tx)
    setManualStatus(tx.status || "PENDING")
    setManualNote(tx.failedReason || "")
  }

  const handleRetry = async (tx: any) => {
    setRetryingId(tx.id)
    setFeedback("")
    try {
      await confirmAndProcessTransaction(tx.id)
      setFeedback(`Transaksi ${tx.orderNumber} berhasil diproses ulang ke Tokovoucher.`)
      fetchTransactions()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || `Gagal memproses ulang ${tx.orderNumber}`)
    } finally {
      setRetryingId(null)
    }
  }

  const handleSyncSupplier = async (tx: any) => {
    setRetryingId(tx.id)
    setFeedback("")
    try {
      const res = await syncSupplierTransactionStatus(tx.id)
      const updatedStatus = res.data?.data?.status || tx.status
      setFeedback(`Status Tokovoucher untuk ${tx.orderNumber} disinkronkan: ${updatedStatus}.`)
      fetchTransactions()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || `Gagal cek status supplier ${tx.orderNumber}`)
    } finally {
      setRetryingId(null)
    }
  }

  const handleUpdateStatus = async (tx: any, status: string, note?: string) => {
    setSavingStatus(true)
    setFeedback("")
    try {
      await updateTransactionStatus(tx.id, {
        status,
        failedReason: note?.trim() || undefined,
      })
      setFeedback(`Status transaksi ${tx.orderNumber} berhasil diubah menjadi ${status}.`)
      fetchTransactions()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || `Gagal mengubah status ${tx.orderNumber}`)
    } finally {
      setSavingStatus(false)
    }
  }

  const uniqueGames = Array.from(
    new Set(txs.map((tx) => tx.game?.name).filter(Boolean)),
  ).sort() as string[]

  const uniqueUsers = Array.from(
    new Map(
      txs
        .filter((tx) => tx.user?.id || tx.user?.email)
        .map((tx) => [
          tx.user.id || tx.user.email,
          `${tx.user.name || tx.user.email} (${tx.user.role || "CUSTOMER"})`,
        ]),
    ).entries(),
  )

  const filteredTxs = txs.filter((tx) => {
    if (statusFilter !== "ALL" && tx.status !== statusFilter) return false
    if (gameFilter !== "ALL" && tx.game?.name !== gameFilter) return false
    if (userFilter !== "ALL" && (tx.user?.id || tx.user?.email) !== userFilter) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [
        tx.orderNumber,
        tx.product?.name,
        tx.game?.name,
        tx.userGameId,
        tx.user?.name,
        tx.user?.email,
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
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Semua Transaksi</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau seluruh transaksi, filter berdasarkan status/user/game, lihat detail order, dan lakukan aksi manual.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => fetchTransactions(page)}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

      {/* Filter Bar */}
      <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-4 gap-gutter-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari invoice, ID tujuan, atau user..."
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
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
        <select
          aria-label="Filter user"
          value={userFilter}
          onChange={(e) => setUserFilter(e.target.value)}
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        >
          <option value="ALL">Semua User</option>
          {uniqueUsers.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        {loading ? (
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
            <p className="font-body text-body-md text-dark-on-surface-variant">Memuat transaksi...</p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Game &amp; Produk</TableHead>
                  <TableHead>Tujuan</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Pembayaran</TableHead>
                  <TableHead>Status Top-Up</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTxs.length === 0 ? (
                  <TableRow>
                    <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                      Tidak ada transaksi yang cocok dengan filter.
                    </td>
                  </TableRow>
                ) : (
                  filteredTxs.map((tx) => {
                    const txVariant = getStatusVariant(tx.status)
                    const payVariant =
                      tx.paymentStatus === "SUCCESS" ? "success" : tx.paymentStatus === "FAILED" ? "error" : "warning"
                    const canRetry = tx.status === "FAILED" || (tx.paymentStatus === "SUCCESS" && tx.status !== "SUCCESS" && tx.status !== "REFUNDED")
                    const targetId = tx.userServerId ? `${tx.userGameId} (${tx.userServerId})` : tx.userGameId
                    return (
                      <TableRow key={tx.id}>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => openDetail(tx)}
                            className="font-mono text-mono-md text-dark-primary hover:underline text-left"
                          >
                            {tx.orderNumber}
                          </button>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-body text-body-sm text-dark-on-surface">{tx.user?.name || "Guest"}</span>
                            <span className="font-body text-[11px] text-dark-on-surface-variant">{tx.user?.email || "—"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                            <span className="font-body text-[11px] text-dark-on-surface-variant">{tx.game?.name || "—"}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{targetId}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={payVariant}>{tx.paymentStatus}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={txVariant}>{tx.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button type="button" variant="secondary" size="sm" onClick={() => openDetail(tx)}>
                              Detail
                            </Button>
                            {tx.status === "PROCESSING" && tx.supplierTransactionId && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => handleSyncSupplier(tx)}
                                disabled={retryingId === tx.id}
                              >
                                {retryingId === tx.id ? "..." : "Cek Status"}
                              </Button>
                            )}
                            {canRetry && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleRetry(tx)}
                                disabled={retryingId === tx.id}
                              >
                                {retryingId === tx.id ? "..." : "Retry"}
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </table>
          </div>
        )}
        <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} className="mt-4" />
      </section>

      {/* Detail Order & Manual Action Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Detail Order</h2>
                <p className="font-mono text-mono-md text-dark-primary">{selectedTx.orderNumber}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedTx(null)}>
                Tutup
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-body-sm">
              <div>
                <span className="text-dark-on-surface-variant block">Tanggal</span>
                <span className="text-dark-on-surface">{new Date(selectedTx.createdAt).toLocaleString("id-ID")}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Pelanggan &amp; Kontak</span>
                <span className="text-dark-on-surface">{selectedTx.user?.name || "Guest"} ({selectedTx.user?.role || "CUSTOMER"})</span>
                <span className="text-[11px] text-dark-on-surface-variant block">
                  {selectedTx.user?.email || "—"} • WA: {selectedTx.user?.phone || "—"}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Game / Produk</span>
                <span className="text-dark-on-surface">{selectedTx.game?.name || "—"} • {selectedTx.product?.name || selectedTx.productId}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">ID Tujuan</span>
                <span className="font-mono text-dark-on-surface">{selectedTx.userGameId}{selectedTx.userServerId ? ` (${selectedTx.userServerId})` : ""}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Total Bayar</span>
                <span className="font-semibold text-dark-on-surface tabular-nums">{formatRupiah(selectedTx.customerPrice || 0)}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Keuntungan Owner</span>
                <span className="font-semibold text-success tabular-nums">{formatRupiah(selectedTx.ownerProfit || 0)}</span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Status Pembayaran</span>
                <Badge variant={selectedTx.paymentStatus === "SUCCESS" ? "success" : "warning"}>{selectedTx.paymentStatus}</Badge>
                <span className="text-[11px] text-dark-on-surface-variant block mt-0.5">
                  {selectedTx.payments?.[0]?.methodDetail || "—"}
                </span>
              </div>
              <div>
                <span className="text-dark-on-surface-variant block">Status Top-Up</span>
                <Badge variant={getStatusVariant(selectedTx.status)}>{selectedTx.status}</Badge>
              </div>
              {selectedTx.supplierTransactionId && (
                <div className="col-span-2">
                  <span className="text-dark-on-surface-variant block">ID Transaksi Supplier</span>
                  <span className="font-mono text-dark-on-surface">{selectedTx.supplierTransactionId}</span>
                </div>
              )}
              {selectedTx.failedReason && (
                <div className="col-span-2">
                  <span className="text-dark-on-surface-variant block">Catatan / Alasan Gagal</span>
                  <span className="text-dark-error">{selectedTx.failedReason}</span>
                </div>
              )}
            </div>

            <div className="border-t border-dark-outline-variant pt-4 flex flex-col gap-3">
              <h3 className="font-body text-label-lg text-dark-on-surface">Aksi Manual Owner</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-dark-on-surface-variant">Ubah Status</span>
                  <select
                    value={manualStatus}
                    onChange={(e) => setManualStatus(e.target.value)}
                    className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-sm text-dark-on-surface-variant">Catatan (Opsional)</span>
                  <input
                    type="text"
                    value={manualNote}
                    onChange={(e) => setManualNote(e.target.value)}
                    placeholder="Contoh: Refund ke BCA 123456 a.n. Budi"
                    className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={savingStatus}
                  onClick={() =>
                    handleUpdateStatus(
                      selectedTx,
                      "REFUNDED",
                      manualNote || "Refund manual oleh Owner",
                    )
                  }
                >
                  Refund
                </Button>
                {selectedTx.supplierTransactionId && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={retryingId === selectedTx.id}
                    onClick={() => handleSyncSupplier(selectedTx)}
                  >
                    {retryingId === selectedTx.id ? "Mengecek..." : "Cek Status Supplier"}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={retryingId === selectedTx.id}
                  onClick={() => handleRetry(selectedTx)}
                >
                  {retryingId === selectedTx.id ? "Memproses..." : "Retry Top-Up"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={savingStatus}
                  onClick={() => handleUpdateStatus(selectedTx, manualStatus, manualNote)}
                >
                  {savingStatus ? "Menyimpan..." : "Simpan Status"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
