import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listAdminTransactions, updateAdminTransactionStatus } from "@/lib/apiService"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"

export default function AdminTransactions() {
  const { user } = useAuthStore()
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTxs = () => {
    setLoading(true)
    listAdminTransactions()
      .then((res) => setTxs(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchTxs()
  }, [])

  const handleStatusChange = async (id: string, status: string) => {
    if (!user?.id) return
    await updateAdminTransactionStatus(id, { status, adminId: user.id })
    fetchTxs()
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Transaksi Pelanggan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Lihat seluruh pesanan masuk dan perbarui status secara manual jika diperlukan.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchTxs}>
          Muat Ulang
        </Button>
      </header>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Pesanan Masuk ({txs.length})</h2>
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
                <TableHead className="text-right">Update Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat transaksi...</td>
                </TableRow>
              ) : txs.length === 0 ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi.</td>
                </TableRow>
              ) : (
                txs.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{tx.user?.name || tx.user?.email || "Guest"}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}{tx.userServerId ? ` (${tx.userServerId})` : ""}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span></TableCell>
                    <TableCell>
                      <Badge variant={tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning"}>
                        {tx.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <select
                        value={tx.status}
                        onChange={(e) => handleStatusChange(tx.id, e.target.value)}
                        className="px-2 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                        <option value="PROCESSING">PROCESSING</option>
                        <option value="SUCCESS">SUCCESS</option>
                        <option value="FAILED">FAILED</option>
                        <option value="REFUNDED">REFUNDED</option>
                      </select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
      </section>
    </div>
  )
}
