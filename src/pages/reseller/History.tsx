import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { listTransactions } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

export default function ResellerHistory() {
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listTransactions()
      .then((res) => setTxs(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-dark-on-surface">Riwayat Transaksi Reseller</h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Pantau seluruh pesanan yang Anda proses sebagai reseller.
        </p>
      </header>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Game</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead>ID Tujuan</TableHead>
                <TableHead className="text-right">Harga Beli</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat riwayat...</td>
                </TableRow>
              ) : txs.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi.</td>
                </TableRow>
              ) : (
                txs.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.game?.name || "-"}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{t.userGameId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(t.customerPrice)}</span></TableCell>
                    <TableCell>
                      <Badge variant={t.status === "SUCCESS" ? "success" : t.status === "FAILED" ? "error" : "warning"}>
                        {t.status}
                      </Badge>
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
