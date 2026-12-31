import { useState, useEffect } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/ui/Pagination"
import { formatRupiah } from "@/lib/utils"
import {
  listTransactions,
  trackTransaction,
  syncFintarPayment,
  extractPaginated,
  type PaginationMeta,
} from "@/lib/apiService"
import { useAuthStore } from "@/store"
import type { Transaction } from "@/types"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

const statusFilters = ["Semua", "SUCCESS", "PROCESSING", "PAYMENT_PENDING", "FAILED"]

function getTxBadge(status?: string): { label: string; variant: "success" | "error" | "warning" } {
  if (status === "SUCCESS") return { label: "Sukses", variant: "success" }
  if (status === "FAILED") return { label: "Gagal", variant: "error" }
  if (status === "PAYMENT_PENDING") return { label: "Menunggu Bayar", variant: "warning" }
  return { label: "Diproses", variant: "warning" }
}

function getPaymentBadge(paymentStatus?: string): { label: string; variant: "success" | "error" | "warning" } {
  if (paymentStatus === "SUCCESS" || paymentStatus === "PAID") return { label: "Sudah Dibayar", variant: "success" }
  if (paymentStatus === "FAILED" || paymentStatus === "EXPIRED") return { label: "Gagal / Expired", variant: "error" }
  return { label: "Belum Dibayar", variant: "warning" }
}

export default function History() {
  const { user } = useAuthStore()
  const [transactions, setTransactions] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("Semua")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const [searchInvoice, setSearchInvoice] = useState("")
  const [trackedTx, setTrackedTx] = useState<any | null>(null)
  const [trackError, setTrackError] = useState("")
  const [tracking, setTracking] = useState(false)
  const [syncingPayment, setSyncingPayment] = useState(false)

  const loadOrders = async (targetPage = page) => {
    setLoading(true)
    try {
      if (user) {
        const res = await listTransactions({
          userId: user.id,
          page: targetPage,
          limit: 15,
          status: filter !== "Semua" ? filter : undefined,
        })
        const { items: list, pagination: meta } = extractPaginated<any>(res.data.data)
        setTransactions(list)
        setPagination(meta)
        if (list.length > 0) setTrackedTx((prev: any) => prev ?? list[0])
      } else {
        const saved: string[] = JSON.parse(localStorage.getItem("hlstore_guest_orders") || "[]")
        if (saved.length === 0) {
          setTransactions([])
          return
        }
        const results = await Promise.all(
          saved.map((inv) =>
            trackTransaction(inv)
              .then((r) => r.data?.data)
              .catch(() => null),
          ),
        )
        const valid = results.filter(Boolean)
        setTransactions(valid)
        if (valid.length > 0 && !trackedTx) setTrackedTx(valid[0])
      }
    } catch {
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setTrackedTx(null)
    loadOrders(page)
  }, [user?.id, page, filter])

  const activeOrderForPolling = trackedTx || transactions[0] || null
  useEffect(() => {
    const orderNum = activeOrderForPolling?.orderNumber
    const status = activeOrderForPolling?.status
    if (!orderNum || (status !== "PAYMENT_PENDING" && status !== "PROCESSING")) {
      return
    }
    const timer = window.setInterval(async () => {
      try {
        const res = await trackTransaction(orderNum)
        const fresh = res.data?.data
        if (!fresh) return
        setTrackedTx((prev: any) => (prev?.orderNumber === fresh.orderNumber || !prev ? fresh : prev))
        setTransactions((prev) =>
          prev.map((item) => (item.orderNumber === fresh.orderNumber ? { ...item, ...fresh } : item)),
        )
      } catch {
        // abaikan error jaringan sesaat saat polling
      }
    }, 6000)
    return () => window.clearInterval(timer)
  }, [activeOrderForPolling?.orderNumber, activeOrderForPolling?.status])

  const handleTrack = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setTrackError("")
    const inv = searchInvoice.trim()
    if (!inv) {
      setTrackError("Masukkan Nomor Invoice (contoh: TOP-...)")
      return
    }
    setTracking(true)
    try {
      const res = await trackTransaction(inv)
      const data = res.data?.data
      setTrackedTx(data)
      if (!user && data?.orderNumber) {
        try {
          const prev: string[] = JSON.parse(localStorage.getItem("hlstore_guest_orders") || "[]")
          const next = [data.orderNumber, ...prev.filter((o) => o !== data.orderNumber)].slice(0, 20)
          localStorage.setItem("hlstore_guest_orders", JSON.stringify(next))
        } catch {
          // ignore
        }
      }
    } catch (err: any) {
      setTrackError(err.response?.data?.message || "Transaksi dengan nomor invoice tersebut tidak ditemukan")
      setTrackedTx(null)
    } finally {
      setTracking(false)
    }
  }

  const handleSyncPayment = async (paymentId?: string) => {
    if (!paymentId) return
    setSyncingPayment(true)
    try {
      await syncFintarPayment(paymentId)
      if (trackedTx?.orderNumber) {
        const refreshed = await trackTransaction(trackedTx.orderNumber)
        setTrackedTx(refreshed.data?.data)
      }
      await loadOrders()
    } finally {
      setSyncingPayment(false)
    }
  }

  const filtered = transactions.filter((tx: Transaction) => {
    if (filter !== "Semua" && tx.status !== filter) return false
    if (startDate || endDate) {
      const txTime = new Date(tx.createdAt).getTime()
      if (Number.isNaN(txTime)) return false
      if (startDate) {
        const start = new Date(`${startDate}T00:00:00`).getTime()
        if (txTime < start) return false
      }
      if (endDate) {
        const end = new Date(`${endDate}T23:59:59.999`).getTime()
        if (txTime > end) return false
      }
    }
    return true
  })

  if (loading) {
    return (
      <div className="min-h-[1024px] flex flex-col bg-dark-surface">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
            <p className="font-body text-body-md text-dark-on-surface-variant">Memuat riwayat...</p>
          </div>
        </main>
      </div>
    )
  }

  const activeOrder = trackedTx || filtered[0] || null
  const activeTxBadge = getTxBadge(activeOrder?.status)
  const activePayBadge = getPaymentBadge(activeOrder?.paymentStatus)
  const activePaymentId = activeOrder?.payments?.[0]?.id

  return (
    <div className="min-h-[1024px] flex flex-col bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Cek Transaksi" />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          <section className="p-gutter-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Cek Status Transaksi</h1>
            <form onSubmit={handleTrack} className="flex items-center gap-2">
              <input
                type="text"
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
                placeholder="TOP-261228-..."
                className="flex-1 min-w-0 px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
              />
              <button type="submit" disabled={tracking} className="px-4 py-2.5 rounded bg-electric text-on-electric font-body text-label-md shrink-0">
                {tracking ? "..." : "Lacak"}
              </button>
            </form>
            {trackError && <p className="text-body-sm text-dark-error">{trackError}</p>}
            {activeOrder && (
              <div className="p-3 rounded bg-dark-surface border border-dark-outline-variant space-y-2 text-body-sm">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-dark-on-surface">{activeOrder.orderNumber}</span>
                  <Badge variant={activeTxBadge.variant}>{activeTxBadge.label}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-dark-on-surface-variant">Pembayaran</span>
                  <Badge variant={activePayBadge.variant}>{activePayBadge.label}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-on-surface-variant">{activeOrder.product?.name || activeOrder.productId}</span>
                  <span className="font-semibold text-dark-on-surface">{formatRupiah(activeOrder.customerPrice || 0)}</span>
                </div>
                {activeOrder.paymentStatus === "PENDING" && activePaymentId && (
                  <Button type="button" size="sm" onClick={() => handleSyncPayment(activePaymentId)} disabled={syncingPayment} className="w-full">
                    {syncingPayment ? "Mengecek..." : "Cek Status Pembayaran"}
                  </Button>
                )}
              </div>
            )}
          </section>

          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-dark-on-surface">
              {user ? "Riwayat Transaksi" : "Pesanan Terakhir (Perangkat Ini)"}
            </h2>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {statusFilters.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={
                    filter === f
                      ? "px-3 py-1 rounded-full bg-electric text-on-electric font-body text-label-sm shrink-0"
                      : "px-3 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-sm shrink-0"
                  }
                >
                  {f === "Semua" ? "Semua" : getTxBadge(f).label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                aria-label="Dari tanggal"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
              />
              <input
                type="date"
                aria-label="Sampai tanggal"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
              />
            </div>
            {filtered.map((tx) => {
              const txB = getTxBadge(tx.status)
              const payB = getPaymentBadge(tx.paymentStatus)
              return (
                <article key={tx.id || tx.orderNumber} className="p-gutter-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span>
                    <Badge variant={txB.variant}>{txB.label}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                    <span className="font-body text-label-lg text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span>
                  </div>
                  <div className="flex items-center justify-between text-body-sm text-dark-on-surface-variant">
                    <span>{tx.userGameId} • {new Date(tx.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</span>
                    <span>{payB.label}</span>
                  </div>
                </article>
              )
            })}
            {filtered.length === 0 && (
              <div className="text-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">receipt_long</span>
                <h3 className="font-body text-title-md text-dark-on-surface mb-2">Belum ada transaksi</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                  Masukkan Nomor Invoice di atas untuk melacak pesanan Anda.
                </p>
              </div>
            )}
          </section>
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-dark-on-surface">Cek Status & Riwayat Transaksi</h1>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Lacak apakah pembayaran Anda sudah diterima dan apakah top-up sudah masuk menggunakan Nomor Invoice.
              </p>
            </div>

            <form onSubmit={handleTrack} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-sm">
              <label className="flex-1 flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Cari Nomor Invoice</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 pointer-events-none">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchInvoice}
                    onChange={(e) => setSearchInvoice(e.target.value)}
                    placeholder="Contoh: TOP-261228-XXXXXX"
                    className="w-full pl-10 pr-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
              </label>
              <button
                type="submit"
                disabled={tracking}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change disabled:opacity-50"
              >
                {tracking ? "Melacak..." : "Lacak Pesanan"}
              </button>
            </form>

            {trackError && <p className="text-body-sm text-dark-error">{trackError}</p>}

            <div className="p-gutter-md rounded-md bg-dark-surface-container-low border border-dark-outline-variant grid grid-cols-1 md:grid-cols-6 gap-gutter-md items-center">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Nomor Invoice</span>
                <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">{activeOrder?.orderNumber || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Produk & Tujuan</span>
                <span className="font-body text-body-md text-dark-on-surface">
                  {activeOrder ? `${activeOrder.product?.name || activeOrder.productId} (${activeOrder.userGameId})` : "—"}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Total</span>
                <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(activeOrder?.customerPrice || 0)}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Status Pembayaran</span>
                <div>
                  <Badge variant={activePayBadge.variant}>{activeOrder ? activePayBadge.label : "—"}</Badge>
                </div>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Status Top-Up</span>
                <div>
                  <Badge variant={activeTxBadge.variant}>{activeOrder ? activeTxBadge.label : "—"}</Badge>
                </div>
              </div>
              <div className="flex md:justify-end">
                {activeOrder?.paymentStatus === "PENDING" && activePaymentId ? (
                  <Button type="button" size="sm" onClick={() => handleSyncPayment(activePaymentId)} disabled={syncingPayment}>
                    {syncingPayment ? "Mengecek..." : "Cek Pembayaran"}
                  </Button>
                ) : (
                  <span className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
                    {activeOrder?.createdAt ? new Date(activeOrder.createdAt).toLocaleString("id-ID") : "—"}
                  </span>
                )}
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                {user ? "Riwayat Transaksi Terbaru" : "Pesanan Terakhir di Perangkat Ini"}
              </h2>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    aria-label="Dari tanggal"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
                  />
                  <span className="text-dark-on-surface-variant text-body-sm">–</span>
                  <input
                    type="date"
                    aria-label="Sampai tanggal"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
                  />
                  {(startDate || endDate) && (
                    <button
                      type="button"
                      onClick={() => { setStartDate(""); setEndDate("") }}
                      className="px-2 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-sm hover:text-dark-on-surface"
                    >
                      Reset
                    </button>
                  )}
                </div>
                {statusFilters.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={
                      filter === f
                        ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                        : "px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md"
                    }
                  >
                    {f === "Semua" ? "Semua" : getTxBadge(f).label}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Nomor Invoice</TableHead>
                    <TableHead>Game & Produk</TableHead>
                    <TableHead>ID Tujuan</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status Top-Up</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((tx) => {
                    const txB = getTxBadge(tx.status)
                    const payB = getPaymentBadge(tx.paymentStatus)
                    return (
                      <TableRow key={tx.id || tx.orderNumber} className="cursor-pointer" onClick={() => setTrackedTx(tx)}>
                        <TableCell>
                          <span className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
                            {new Date(tx.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={payB.variant}>{payB.label}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={txB.variant}>{txB.label}</Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </table>
            </div>

            <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />

            {filtered.length === 0 && (
              <div className="text-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">receipt_long</span>
                <h3 className="font-body text-title-md text-dark-on-surface mb-2">Belum ada transaksi</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                  Masukkan Nomor Invoice di atas untuk melacak status pembayaran dan pengiriman top-up Anda.
                </p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
