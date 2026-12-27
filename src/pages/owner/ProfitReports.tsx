import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatRupiah } from "@/lib/utils"
import { ShoppingCart, TrendingUp, CreditCard } from "lucide-react"

const products = [
  { name: "ML 100 Diamond", sales: 145, buyPrice: 9500, sellPrice: 12000 },
  { name: "ML 220 Diamond", sales: 89, buyPrice: 20500, sellPrice: 25000 },
  { name: "FF 100 Diamond", sales: 210, buyPrice: 10500, sellPrice: 13000 },
  { name: "FF 220 Diamond", sales: 132, buyPrice: 21000, sellPrice: 26000 },
  { name: "PUBG 325 UC", sales: 67, buyPrice: 50000, sellPrice: 60000 },
  { name: "ML Mingguan", sales: 43, buyPrice: 12000, sellPrice: 15000 },
]

export default function OwnerProfit() {
  const totalProfit = products.reduce(
    (sum, p) => sum + (p.sellPrice - p.buyPrice) * p.sales,
    0,
  )
  const totalRevenue = products.reduce((sum, p) => sum + p.sellPrice * p.sales, 0)
  const margin = ((totalProfit / totalRevenue) * 100).toFixed(1)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-dark-on-surface">Laporan Keuntungan</h1>
        <p className="text-sm text-dark-on-surface-variant">Perhitungan margin keuntungan per transaksi dan agregasi.</p>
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
              <CreditCard className="h-5 w-5 text-dark-on-surface-variant" />
              <span className="text-sm font-semibold text-dark-on-surface-variant">Margin Bersih</span>
            </div>
            <p className="text-2xl font-bold text-dark-on-surface mt-1">{margin}%</p>
          </CardHeader>
        </Card>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Keuntungan per Produk</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead className="text-right">Terjual</TableHead>
                  <TableHead className="text-right">Harga Beli</TableHead>
                  <TableHead className="text-right">Harga Jual</TableHead>
                  <TableHead className="text-right">Margin/Unit</TableHead>
                  <TableHead className="text-right">Total Keuntungan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => {
                  const unitMargin = p.sellPrice - p.buyPrice
                  const total = unitMargin * p.sales
                  return (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium text-dark-on-surface">{p.name}</TableCell>
                      <TableCell className="text-right text-sm text-dark-on-surface-variant">{p.sales}</TableCell>
                      <TableCell className="text-right text-sm text-dark-on-surface-variant">{formatRupiah(p.buyPrice)}</TableCell>
                      <TableCell className="text-right text-sm text-dark-on-surface-variant">{formatRupiah(p.sellPrice)}</TableCell>
                      <TableCell className="text-right text-sm text-dark-on-surface-variant">{formatRupiah(unitMargin)}</TableCell>
                      <TableCell className="text-right text-sm font-medium text-dark-on-surface">{formatRupiah(total)}</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
