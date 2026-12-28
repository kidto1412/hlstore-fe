import { useState, useEffect } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listTransactions, confirmAndProcessTransaction } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

interface TxRow {
  id: string
  orderNumber: string
  productName: string
  userGameId: string
  amount: number
  status: string
  paymentStatus: string
  failedReason?: string | null
}

export default function OwnerTransactionMgmt() {
  const [txs, setTxs] = useState<TxRow[]>([])
  const [loading, setLoading] = useState(true)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState("")

  const fetchTransactions = () => {
    setLoading(true)
    listTransactions()
      .then((res) => {
        const data = (res.data.data || []) as any[]
        setTxs(
          data.map((tx: any) => ({
            id: tx.id,
            orderNumber: tx.orderNumber,
            productName: tx.product?.name || tx.productId,
            userGameId: tx.userServerId ? `${tx.userGameId} (${tx.userServerId})` : tx.userGameId,
            amount: tx.customerPrice,
            status: tx.status,
            paymentStatus: tx.paymentStatus,
            failedReason: tx.failedReason,
          })),
        )
      })
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTransactions()
  }, [])

  const handleRetry = async (tx: TxRow) => {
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

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Semua Transaksi</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau seluruh transaksi dan proses ulang (retry) pesanan yang gagal di supplier.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchTransactions}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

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
                  <TableHead>Produk</TableHead>
                  <TableHead>Tujuan</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Pembayaran</TableHead>
                  <TableHead>Status Top-Up</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {txs.length === 0 ? (
                  <TableRow>
                    <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                      Belum ada transaksi.
                    </td>
                  </TableRow>
                ) : (
                  txs.map((tx) => {
                    const txVariant =
                      tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning"
                    const payVariant =
                      tx.paymentStatus === "SUCCESS" ? "success" : tx.paymentStatus === "FAILED" ? "error" : "warning"
                    const canRetry = tx.status === "FAILED" || (tx.paymentStatus === "SUCCESS" && tx.status !== "SUCCESS")
                    return (
                      <TableRow key={tx.id}>
                        <TableCell>
                          <span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-body text-body-md text-dark-on-surface">{tx.productName}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.amount)}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={payVariant}>{tx.paymentStatus}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={txVariant}>{tx.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-body text-body-sm text-dark-on-surface-variant">{tx.failedReason || "—"}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          {canRetry ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleRetry(tx)}
                              disabled={retryingId === tx.id}
                            >
                              {retryingId === tx.id ? "Memproses..." : "Retry Top-Up"}
                            </Button>
                          ) : (
                            <span className="text-body-sm text-dark-outline-variant">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
