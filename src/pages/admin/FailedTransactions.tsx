import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  listAdminTransactions,
  updateAdminTransactionStatus,
  confirmAndProcessTransaction,
  adminGetTransaction,
  adminHandleComplaint,
} from "@/lib/apiService"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"

export default function AdminFailed() {
  const { user } = useAuthStore()
  const [failed, setFailed] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [gameFilter, setGameFilter] = useState("ALL")
  const [sourceFilter, setSourceFilter] = useState<"ALL" | "SUPPLIER" | "GATEWAY">("ALL")
  const [selectedTx, setSelectedTx] = useState<any | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [escalationNote, setEscalationNote] = useState("")
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")

  const fetchFailed = () => {
    setLoading(true)
    listAdminTransactions()
      .then((res) => {
        const all = Array.isArray(res.data?.data) ? res.data.data : []
        setFailed(all.filter((t: any) => t.status === "FAILED" || t.paymentStatus === "FAILED"))
      })
      .catch(() => setFailed([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchFailed()
  }, [])

  const openDetail = async (tx: any) => {
    setSelectedTx(tx)
    setEscalationNote("")
    setDetailLoading(true)
    try {
      const res = await adminGetTransaction(tx.id)
      if (res.data?.data) setSelectedTx(res.data.data)
    } catch {
      // keep summary
    } finally {
      setDetailLoading(false)
    }
  }

  const markRefunded = async (id: string, note?: string) => {
    if (!user?.id) return
    setSaving(true)
    setFeedback("")
    try {
      await updateAdminTransactionStatus(id, {
        status: "REFUNDED",
        adminId: user.id,
        failedReason: note?.trim() || "Refund manual oleh Admin",
      })
      setFeedback("Transaksi ditandai REFUNDED.")
      setSelectedTx(null)
      fetchFailed()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal menandai refund")
    } finally {
      setSaving(false)
    }
  }

  const handleRetry = async (tx: any) => {
    setSaving(true)
    setFeedback("")
    try {
      await confirmAndProcessTransaction(tx.id)
      setFeedback(`Retry transaksi ${tx.orderNumber} berhasil dikirim ke supplier.`)
      fetchFailed()
      openDetail(tx)
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || `Gagal retry ${tx.orderNumber}`)
    } finally {
      setSaving(false)
    }
  }

  const handleDocumentEscalation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTx || !user?.id || !escalationNote.trim()) return
    setSaving(true)
    setFeedback("")
    try {
      await adminHandleComplaint(selectedTx.id, {
        message: escalationNote.trim(),
        adminId: user.id,
      })
      setFeedback(`Catatan eskalasi untuk ${selectedTx.orderNumber} berhasil didokumentasikan.`)
      setEscalationNote("")
      openDetail(selectedTx)
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal menyimpan dokumentasi eskalasi")
    } finally {
      setSaving(false)
    }
  }

  const uniqueGames = Array.from(
    new Set(failed.map((f) => f.game?.name).filter(Boolean)),
  ).sort() as string[]

  const filtered = failed.filter((f) => {
    if (gameFilter !== "ALL" && f.game?.name !== gameFilter) return false
    if (sourceFilter === "GATEWAY" && f.paymentStatus !== "FAILED") return false
    if (sourceFilter === "SUPPLIER" && f.paymentStatus === "FAILED") return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [
        f.orderNumber,
        f.user?.name,
        f.user?.email,
        f.userGameId,
        f.game?.name,
        f.product?.name,
        f.failedReason,
        f.supplierTransactionId,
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
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Transaksi Gagal</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Filter transaksi gagal, cek alasan error dari supplier/gateway, lakukan retry, dan dokumentasikan eskalasi.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchFailed}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

      <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-4 gap-gutter-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari invoice, pelanggan, atau alasan error..."
          className="md:col-span-2 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        />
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
          aria-label="Filter sumber error"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as any)}
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        >
          <option value="ALL">Semua Sumber Error ({failed.length})</option>
          <option value="SUPPLIER">Error Supplier (Pembayaran Sukses)</option>
          <option value="GATEWAY">Error Gateway / Pembayaran</option>
        </select>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">
          Daftar Transaksi Gagal ({filtered.length})
        </h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Game &amp; Produk</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Sumber</TableHead>
                <TableHead>Alasan Error</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Tidak ada transaksi gagal yang cocok.</td>
                </TableRow>
              ) : (
                filtered.map((f) => {
                  const isGatewayFail = f.paymentStatus === "FAILED"
                  const errorMsg =
                    f.failedReason ||
                    f.supplierResponse?.message ||
                    f.supplierResponse?.sn ||
                    (isGatewayFail ? "Pembayaran gagal / expired" : "Gagal diproses supplier")
                  return (
                    <TableRow key={f.id}>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => openDetail(f)}
                          className="font-mono text-mono-md text-dark-primary hover:underline text-left"
                        >
                          {f.orderNumber}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">
                          {f.user?.name || f.user?.email || "Guest"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{f.product?.name || f.productId}</span>
                          <span className="font-body text-[11px] text-dark-on-surface-variant">{f.game?.name || "-"}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-body-md text-dark-on-surface tabular-nums">
                          {formatRupiah(f.customerPrice)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={isGatewayFail ? "warning" : "error"}>
                          {isGatewayFail ? "Gateway" : "Supplier"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">{errorMsg}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button type="button" size="sm" variant="secondary" onClick={() => openDetail(f)}>
                            Investigasi
                          </Button>
                          {!isGatewayFail && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={saving}
                              onClick={() => handleRetry(f)}
                            >
                              Retry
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

      {/* Modal Investigasi Error & Dokumentasi Eskalasi */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Investigasi Transaksi Gagal</h2>
                <p className="font-mono text-mono-md text-dark-primary">{selectedTx.orderNumber}</p>
              </div>
              <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedTx(null)}>
                Tutup
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <span className="text-dark-on-surface-variant block mb-1">Respons Payment Gateway</span>
                <Badge variant={selectedTx.paymentStatus === "SUCCESS" ? "success" : "error"}>
                  {selectedTx.paymentStatus}
                </Badge>
                <div className="mt-1 text-dark-on-surface-variant">
                  Metode: {selectedTx.payments?.[0]?.methodDetail || "—"}
                </div>
                <div className="font-mono text-[11px] text-dark-on-surface-variant break-all">
                  Ref: {selectedTx.payments?.[0]?.externalReference || "—"}
                </div>
              </div>

              <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <span className="text-dark-on-surface-variant block mb-1">Respons API Supplier</span>
                <Badge variant="error">{selectedTx.status}</Badge>
                <div className="mt-1 font-mono text-dark-on-surface">
                  Trx ID: {selectedTx.supplierTransactionId || "—"}
                </div>
                <div className="text-dark-error text-[12px] mt-1 break-all">
                  {selectedTx.failedReason || selectedTx.supplierResponse?.message || "—"}
                </div>
              </div>

              {selectedTx.supplierResponse && (
                <div className="sm:col-span-2 p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                  <span className="text-dark-on-surface-variant block mb-1">Payload Mentah Supplier</span>
                  <pre className="font-mono text-[11px] text-dark-on-surface overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(selectedTx.supplierResponse, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <form onSubmit={handleDocumentEscalation} className="border-t border-dark-outline-variant pt-3 flex flex-col gap-2">
              <label className="text-label-md text-dark-on-surface">Dokumentasi Eskalasi / Catatan Retry</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  value={escalationNote}
                  onChange={(e) => setEscalationNote(e.target.value)}
                  placeholder="Contoh: Dieskalasi ke Owner / sudah retry ke Tokovoucher..."
                  className="flex-1 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                />
                <Button type="submit" size="sm" variant="secondary" disabled={saving}>
                  Simpan Catatan
                </Button>
              </div>
            </form>

            <div className="border-t border-dark-outline-variant pt-3">
              <h3 className="text-label-md text-dark-on-surface mb-2">Riwayat Eskalasi &amp; Perubahan</h3>
              {detailLoading ? (
                <p className="text-body-sm text-dark-on-surface-variant">Memuat log...</p>
              ) : Array.isArray(selectedTx.auditLogs) && selectedTx.auditLogs.length > 0 ? (
                <div className="flex flex-col gap-1.5 text-body-sm max-h-36 overflow-y-auto">
                  {selectedTx.auditLogs.map((log: any) => (
                    <div key={log.id} className="flex justify-between gap-2 p-2 rounded bg-dark-surface-container-low">
                      <div>
                        <span className="font-semibold text-dark-on-surface">{log.action}</span>
                        <span className="text-dark-on-surface-variant ml-2">
                          {log.newValues?.note || log.newValues?.status || ""}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-dark-on-surface-variant shrink-0">
                        {new Date(log.createdAt).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-body-sm text-dark-on-surface-variant">Belum ada catatan eskalasi.</p>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-dark-outline-variant pt-3">
              <Button type="button" size="sm" variant="secondary" disabled={saving} onClick={() => markRefunded(selectedTx.id, escalationNote)}>
                Tandai Refund
              </Button>
              {selectedTx.paymentStatus !== "FAILED" && (
                <Button type="button" size="sm" disabled={saving} onClick={() => handleRetry(selectedTx)}>
                  {saving ? "Memproses..." : "Retry Top-Up"}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
