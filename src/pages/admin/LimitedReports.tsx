import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { listAdminTransactions } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

export default function AdminLimitedReports() {
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listAdminTransactions()
      .then((res) => setTxs(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }, [])

  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const successTxs = txs.filter((t) => t.status === "SUCCESS")
  const calcPeriod = (days: number) => {
    const items = successTxs.filter((t) => now - new Date(t.createdAt).getTime() <= days * dayMs)
    return {
      count: items.length,
      revenue: items.reduce((s, t) => s + Number(t.customerPrice || 0), 0),
    }
  }

  const periods = [
    { label: "24 Jam Terakhir", ...calcPeriod(1) },
    { label: "7 Hari Terakhir", ...calcPeriod(7) },
    { label: "30 Hari Terakhir", ...calcPeriod(30) },
  ]

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-dark-on-surface">Laporan Transaksi Terbatas</h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Ringkasan volume transaksi sukses (tanpa akses margin &amp; laporan keuangan penuh Owner).
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        {periods.map((p) => (
          <CardElevated key={p.label} className="h-full">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">{p.label}</h2>
            <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{p.count} Transaksi Sukses</p>
            <span className="font-body text-body-sm text-dark-primary">Omzet: {formatRupiah(p.revenue)}</span>
          </CardElevated>
        ))}
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant">
        <h2 className="font-headline text-title-md text-dark-on-surface mb-4">10 Transaksi Terakhir</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Nominal</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                </TableRow>
              ) : (
                txs.slice(0, 10).map((t) => (
                  <TableRow key={t.id}>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(t.customerPrice)}</span></TableCell>
                    <TableCell><Badge variant={t.status === "SUCCESS" ? "success" : t.status === "FAILED" ? "error" : "warning"}>{t.status}</Badge></TableCell>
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
