import { useEffect, useState } from "react"
import { Card, CardHeader } from "@/components/ui/card"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatRupiah } from "@/lib/utils"
import { listTransactions } from "@/lib/apiService"
import { ShoppingCart, TrendingUp, CreditCard } from "lucide-react"

interface ProductProfitRow {
  name: string
  sales: number
  totalRevenue: number
  totalProfit: number
}

export default function OwnerProfit() {
  const [rows, setRows] = useState<ProductProfitRow[]>([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalProfit, setTotalProfit] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listTransactions()
      .then((res) => {
        const allTxs = Array.isArray(res.data?.data) ? res.data.data : []
        const successTxs = allTxs.filter((tx: any) => tx.status === "SUCCESS")

        let rev = 0
        let prof = 0
        const grouped = new Map<string, ProductProfitRow>()

        for (const tx of successTxs) {
          const price = Number(tx.customerPrice || 0)
          const profit = Number(tx.ownerProfit || 0)
          const name = tx.product?.name || tx.productId || "Produk"
          rev += price
          prof += profit

          const cur = grouped.get(name) || { name, sales: 0, totalRevenue: 0, totalProfit: 0 }
          cur.sales += 1
          cur.totalRevenue += price
          cur.totalProfit += profit
          grouped.set(name, cur)
        }

        setTotalRevenue(rev)
        setTotalProfit(prof)
        setRows(Array.from(grouped.values()).sort((a, b) => b.totalRevenue - a.totalRevenue))
      })
      .catch(() => {
        setRows([])
        setTotalRevenue(0)
        setTotalProfit(0)
      })
      .finally(() => setLoading(false))
  }, [])

  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "0.0"

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-dark-on-surface">Laporan Keuntungan</h1>
        <p className="text-sm text-dark-on-surface-variant">
          Perhitungan margin keuntungan real dari transaksi berstatus SUKSES di database.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Card className="shadow-sm">
          <CardHeader className="py-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-dark-primary" />
              <span className="text-sm font-semibold text-dark-on-surface-variant">Total Keuntungan</span>
            </div>
            <p className="text-2xl font-bold text-dark-on-surface mt-1">{formatRupiah(totalProfit)}</p>
          </CardHeader>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="py-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-success" />
              <span className="text-sm font-semibold text-dark-on-surface-variant">Total Pendapatan</span>
            </div>
            <p className="text-2xl font-bold text-dark-on-surface mt-1">{formatRupiah(totalRevenue)}</p>
          </CardHeader>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="py-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-dark-secondary" />
              <span className="text-sm font-semibold text-dark-on-surface-variant">Margin Bersih</span>
            </div>
            <p className="text-2xl font-bold text-dark-on-surface mt-1">{margin}%</p>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-dark-on-surface">Keuntungan per Produk</h2>
        </CardHeader>
        <div className="p-4 pt-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Terjual</TableHead>
                <TableHead className="text-right">Total Pendapatan</TableHead>
                <TableHead className="text-right">Total Keuntungan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Memuat laporan keuangan...
                  </td>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Belum ada transaksi sukses.
                  </td>
                </TableRow>
              ) : (
                rows.map((p) => (
                  <TableRow key={p.name}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell className="text-right">{p.sales}</TableCell>
                    <TableCell className="text-right">{formatRupiah(p.totalRevenue)}</TableCell>
                    <TableCell className="text-right">{formatRupiah(p.totalProfit)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
      </Card>
    </div>
  )
}
