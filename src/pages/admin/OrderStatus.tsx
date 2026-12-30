import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  listAdminTransactions,
  adminGetTransaction,
  syncSupplierTransactionStatus,
} from "@/lib/apiService"

function getStatusVariant(status?: string): "success" | "error" | "warning" {
  if (status === "SUCCESS") return "success"
  if (status === "FAILED" || status === "REFUNDED") return "error"
  return "warning"
}

export default function AdminOrderStatus() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [syncingId, setSyncingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState("")
  const [detailOrder, setDetailOrder] = useState<any | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const fetchOrders = () => {
    setLoading(true)
    listAdminTransactions()
      .then((res) => setOrders(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const openDetail = async (tx: any) => {
    setDetailOrder(tx)
    setDetailLoading(true)
    try {
      const res = await adminGetTransaction(tx.id)
      if (res.data?.data) setDetailOrder(res.data.data)
    } catch {
      // keep summary tx
    } finally {
      setDetailLoading(false)
    }
  }

  const handleSyncSupplier = async (tx: any) => {
    setSyncingId(tx.id)
    setFeedback("")
    try {
      const res = await syncSupplierTransactionStatus(tx.id)
      const nextStatus = res.data?.data?.status || tx.status
      setFeedback(`Status supplier untuk ${tx.orderNumber} disinkronkan: ${nextStatus}.`)
      fetchOrders()
      if (detailOrder?.id === tx.id) {
        openDetail(tx)
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || `Gagal cek status supplier ${tx.orderNumber}`)
    } finally {
      setSyncingId(null)
    }
  }

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== "ALL" && o.status !== statusFilter) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [
        o.orderNumber,
        o.user?.name,
        o.user?.email,
        o.userGameId,
        o.game?.name,
        o.product?.name,
        o.supplierTransactionId,
        o.supplierResponse?.sn,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-title-lg text-dark-on-surface">Memeriksa Status Pesanan</h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Cek status pembayaran, status API supplier, SN/referensi transaksi, dan log waktu perubahan status.
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={fetchOrders}>
            Muat Ulang
          </Button>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {feedback && (
            <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
              {feedback}
            </div>
          )}

          <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari invoice, pelanggan, SN, atau trx_id supplier..."
              className="md:col-span-2 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
            />
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
            >
              <option value="ALL">Semua Status ({orders.length})</option>
              <option value="PENDING">PENDING</option>
              <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="FAILED">FAILED</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          </section>

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              Daftar Status Pesanan ({filteredOrders.length})
            </h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Game &amp; Produk</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>API Supplier</TableHead>
                    <TableHead>SN / Ref Supplier</TableHead>
                    <TableHead>Status Order</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Memuat status pesanan...
                      </td>
                    </TableRow>
                  ) : filteredOrders.length === 0 ? (
                    <TableRow>
                      <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Tidak ada pesanan yang cocok.
                      </td>
                    </TableRow>
                  ) : (
                    filteredOrders.map((o) => {
                      const supplierStatus = o.supplierResponse?.status || "—"
                      const snOrRef = o.supplierResponse?.sn || o.supplierTransactionId || "—"
                      return (
                        <TableRow key={o.id}>
                          <TableCell>
                            <button
                              type="button"
                              onClick={() => openDetail(o)}
                              className="font-mono text-mono-md text-dark-primary hover:underline text-left"
                            >
                              {o.orderNumber}
                            </button>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-dark-on-surface">{o.user?.name || "Guest"}</span>
                              <span className="font-mono text-[11px] text-dark-on-surface-variant">{o.userGameId}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-dark-on-surface">{o.product?.name || o.productId}</span>
                              <span className="font-body text-[11px] text-dark-on-surface-variant">{o.game?.name || "—"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-0.5">
                              <Badge variant={getStatusVariant(o.paymentStatus)}>{o.paymentStatus}</Badge>
                              <span className="text-[11px] text-dark-on-surface-variant">
                                {o.payments?.[0]?.methodDetail || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-body-sm text-dark-on-surface">{supplierStatus}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono text-body-sm text-dark-on-surface-variant">{snOrRef}</span>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusVariant(o.status)}>{o.status}</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button type="button" variant="secondary" size="sm" onClick={() => openDetail(o)}>
                                Detail &amp; Log
                              </Button>
                              {o.supplierTransactionId && o.status === "PROCESSING" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={syncingId === o.id}
                                  onClick={() => handleSyncSupplier(o)}
                                >
                                  {syncingId === o.id ? "..." : "Cek Supplier"}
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
          </section>
        </main>
      </div>

      {/* Modal Detail Status & Log Perubahan */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Detail Status Pesanan</h2>
                <p className="font-mono text-mono-md text-dark-primary">{detailOrder.orderNumber}</p>
              </div>
              <div className="flex items-center gap-2">
                {detailOrder.supplierTransactionId && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={syncingId === detailOrder.id}
                    onClick={() => handleSyncSupplier(detailOrder)}
                  >
                    {syncingId === detailOrder.id ? "Mengecek..." : "Cek Status Supplier"}
                  </Button>
                )}
                <Button type="button" variant="secondary" size="sm" onClick={() => setDetailOrder(null)}>
                  Tutup
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <span className="text-dark-on-surface-variant block mb-1">Status Pembayaran</span>
                <Badge variant={getStatusVariant(detailOrder.paymentStatus)}>{detailOrder.paymentStatus}</Badge>
                <div className="text-dark-on-surface-variant mt-1">
                  Metode: {detailOrder.payments?.[0]?.methodDetail || "—"}
                </div>
                <div className="font-mono text-[11px] text-dark-on-surface-variant">
                  Ref: {detailOrder.payments?.[0]?.externalReference || "—"}
                </div>
              </div>

              <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <span className="text-dark-on-surface-variant block mb-1">Status API Supplier</span>
                <Badge variant={getStatusVariant(detailOrder.status)}>{detailOrder.status}</Badge>
                <div className="text-dark-on-surface mt-1 font-mono">
                  Supplier: {detailOrder.supplierResponse?.status || "—"}
                </div>
                <div className="font-mono text-[11px] text-dark-on-surface-variant">
                  Trx ID: {detailOrder.supplierTransactionId || "—"}
                </div>
              </div>

              <div className="sm:col-span-2 p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <span className="text-dark-on-surface-variant block mb-1">SN / Referensi Transaksi</span>
                <div className="font-mono text-dark-on-surface break-all">
                  {detailOrder.supplierResponse?.sn || detailOrder.supplierTransactionId || "Belum ada SN"}
                </div>
                {detailOrder.supplierResponse?.message && (
                  <div className="text-[11px] text-dark-on-surface-variant mt-1 break-all">
                    {detailOrder.supplierResponse.message}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-dark-outline-variant pt-3">
              <h3 className="font-body text-label-lg text-dark-on-surface mb-2">Log Waktu Perubahan Status</h3>
              <div className="flex flex-col gap-2 text-body-sm">
                <div className="flex justify-between p-2 rounded bg-dark-surface-container-low">
                  <span className="text-dark-on-surface">Order Dibuat</span>
                  <span className="font-mono text-dark-on-surface-variant">
                    {new Date(detailOrder.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>
                {detailOrder.payments?.[0]?.verifiedAt && (
                  <div className="flex justify-between p-2 rounded bg-dark-surface-container-low">
                    <span className="text-dark-on-surface">Pembayaran Terverifikasi</span>
                    <span className="font-mono text-dark-on-surface-variant">
                      {new Date(detailOrder.payments[0].verifiedAt).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                {detailOrder.processedAt && (
                  <div className="flex justify-between p-2 rounded bg-dark-surface-container-low">
                    <span className="text-dark-on-surface">Diproses Selesai ({detailOrder.status})</span>
                    <span className="font-mono text-dark-on-surface-variant">
                      {new Date(detailOrder.processedAt).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                {detailLoading ? (
                  <p className="text-dark-on-surface-variant text-body-sm">Memuat audit log...</p>
                ) : (
                  Array.isArray(detailOrder.auditLogs) &&
                  detailOrder.auditLogs.map((log: any) => (
                    <div key={log.id} className="flex justify-between gap-2 p-2 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                      <div>
                        <span className="text-dark-on-surface font-semibold">{log.action}</span>
                        <span className="text-dark-on-surface-variant ml-2">
                          → {log.newValues?.status || JSON.stringify(log.newValues)}
                        </span>
                        {log.user?.name && (
                          <span className="text-[11px] text-dark-on-surface-variant block">
                            Oleh: {log.user.name} ({log.user.role})
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[11px] text-dark-on-surface-variant shrink-0">
                        {new Date(log.createdAt).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
