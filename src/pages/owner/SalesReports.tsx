import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listTransactions } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

export default function OwnerSales() {
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchSales = () => {
    setLoading(true)
    listTransactions()
      .then((res) => setTxs(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchSales()
  }, [])

  const successTxs = txs.filter((t) => t.status === "SUCCESS")
  const totalInflow = successTxs.reduce((s, t) => s + Number(t.customerPrice || 0), 0)
  const totalProfit = successTxs.reduce((s, t) => s + Number(t.ownerProfit || 0), 0)
  const totalOutflow = Math.max(0, totalInflow - totalProfit)

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Laporan Pemasukan &amp; Pengeluaran
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Rekap arus kas masuk (pembelian) dan keluar (modal supplier Tokovoucher) dari transaksi sukses.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchSales}>
          Muat Ulang
        </Button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <CardElevated>
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Pemasukan</h2>
          <p className="font-headline text-title-lg text-dark-primary tabular-nums">{formatRupiah(totalInflow)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">{successTxs.length} transaksi sukses</span>
        </CardElevated>
        <CardElevated>
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Modal Supplier (Keluar)</h2>
          <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{formatRupiah(totalOutflow)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Terpotong di Tokovoucher</span>
        </CardElevated>
        <CardElevated>
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Keuntungan Bersih</h2>
          <p className="font-headline text-title-lg text-success tabular-nums">{formatRupiah(totalProfit)}</p>
          <span className="font-body text-body-sm text-success">Inflow − Modal Supplier</span>
        </CardElevated>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Rincian Transaksi Pemasukan</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Pemasukan</TableHead>
                <TableHead className="text-right">Keuntungan</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat laporan...</td>
                </TableRow>
              ) : txs.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi.</td>
                </TableRow>
              ) : (
                txs.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(t.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(t.customerPrice)}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-success tabular-nums">+ {formatRupiah(t.ownerProfit || 0)}</span></TableCell>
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
