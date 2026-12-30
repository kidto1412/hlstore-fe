import { useEffect, useState } from "react"
import { Card, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatRupiah } from "@/lib/utils"
import { listTransactions, getGameMargins, type GameMarginRule } from "@/lib/apiService"
import { ShoppingCart, TrendingUp, CreditCard } from "lucide-react"

interface ProductProfitRow {
  name: string
  sales: number
  unitCustomerPrice: number
  unitResellerPrice: number
  totalSupplierCost: number
  totalRevenue: number
  totalProfit: number
}

function downloadCsv(filename: string, rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n")
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function OwnerProfit() {
  const [allTxs, setAllTxs] = useState<any[]>([])
  const [margins, setMargins] = useState<GameMarginRule[]>([])
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      listTransactions().catch(() => null),
      getGameMargins().catch(() => null),
    ])
      .then(([txRes, marginRes]) => {
        setAllTxs(Array.isArray(txRes?.data?.data) ? txRes!.data.data : [])
        setMargins(Array.isArray(marginRes?.data?.data) ? marginRes!.data.data : [])
      })
      .finally(() => setLoading(false))
  }, [])

  const successTxs = allTxs.filter((tx: any) => {
    if (tx.status !== "SUCCESS") return false
    if (!startDate && !endDate) return true
    const ts = new Date(tx.createdAt).getTime()
    if (Number.isNaN(ts)) return false
    if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false
    if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) return false
    return true
  })

  let totalRevenue = 0
  let totalProfit = 0
  let totalSupplierCost = 0
  const grouped = new Map<string, ProductProfitRow>()

  for (const tx of successTxs) {
    const price = Number(tx.customerPrice || 0)
    const profit = Number(tx.ownerProfit || 0)
    const supplierCost = Math.max(0, price - profit)
    const name = tx.product?.name || tx.productId || "Produk"

    const gameCode = String(tx.game?.code || "").toLowerCase()
    const gameName = String(tx.game?.name || "").toLowerCase()
    const marginRule = margins.find(
      (m) =>
        m.gameCode.toLowerCase() === gameCode ||
        m.gameName.toLowerCase() === gameName,
    )
    const resellerPct = marginRule?.resellerMarginPct ?? 2
    const flatFee = marginRule?.flatFee ?? 0
    const estimatedReseller = Math.ceil(supplierCost * (1 + resellerPct / 100)) + flatFee
    const unitReseller =
      Number(tx.resellerPrice || 0) > 0
        ? Number(tx.resellerPrice)
        : Number(tx.product?.resellerPrice || 0) > 0
          ? Number(tx.product.resellerPrice)
          : estimatedReseller

    totalRevenue += price
    totalProfit += profit
    totalSupplierCost += supplierCost

    const cur = grouped.get(name) || {
      name,
      sales: 0,
      unitCustomerPrice: Number(tx.product?.customerPrice || price),
      unitResellerPrice: unitReseller,
      totalSupplierCost: 0,
      totalRevenue: 0,
      totalProfit: 0,
    }
    cur.sales += 1
    cur.totalSupplierCost += supplierCost
    cur.totalRevenue += price
    cur.totalProfit += profit
    grouped.set(name, cur)
  }

  const rows = Array.from(grouped.values()).sort((a, b) => b.totalRevenue - a.totalRevenue)
  const margin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : "0.0"

  const handleExportCsv = () => {
    const header = [
      "Produk",
      "Terjual",
      "Harga Pelanggan",
      "Harga Reseller (Pembanding)",
      "Selisih Harga",
      "Modal Supplier",
      "Total Pendapatan",
      "Total Keuntungan",
    ]
    const body = rows.map((p) => [
      p.name,
      String(p.sales),
      String(p.unitCustomerPrice),
      String(p.unitResellerPrice),
      String(p.unitCustomerPrice - p.unitResellerPrice),
      String(p.totalSupplierCost),
      String(p.totalRevenue),
      String(p.totalProfit),
    ])
    body.push([
      "TOTAL AKHIR",
      String(successTxs.length),
      "",
      "",
      "",
      String(totalSupplierCost),
      String(totalRevenue),
      String(totalProfit),
    ])
    downloadCsv(`laporan-keuntungan-produk-${startDate || "all"}-${endDate || "all"}.csv`, [header, ...body])
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-on-surface">Laporan Keuntungan</h1>
          <p className="text-sm text-dark-on-surface-variant">
            Perhitungan margin keuntungan real dari transaksi berstatus SUKSES di database, dengan pembanding harga reseller.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            <Button type="button" variant="secondary" size="sm" onClick={() => { setStartDate(""); setEndDate("") }}>
              Reset
            </Button>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={handleExportCsv} disabled={rows.length === 0}>
            Ekspor CSV
          </Button>
        </div>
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
          <h2 className="text-lg font-semibold text-dark-on-surface">Keuntungan per Produk (Pembanding Harga Reseller)</h2>
        </CardHeader>
        <div className="p-4 pt-0 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Terjual</TableHead>
                <TableHead className="text-right">Harga Pelanggan</TableHead>
                <TableHead className="text-right">Harga Reseller</TableHead>
                <TableHead className="text-right">Modal Supplier</TableHead>
                <TableHead className="text-right">Total Pendapatan</TableHead>
                <TableHead className="text-right">Total Keuntungan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Memuat laporan keuangan...
                  </td>
                </TableRow>
              ) : rows.length === 0 ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Belum ada transaksi sukses pada rentang tanggal ini.
                  </td>
                </TableRow>
              ) : (
                <>
                  {rows.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell>{p.name}</TableCell>
                      <TableCell className="text-right tabular-nums">{p.sales}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatRupiah(p.unitCustomerPrice)}</TableCell>
                      <TableCell className="text-right tabular-nums text-dark-primary">{formatRupiah(p.unitResellerPrice)}</TableCell>
                      <TableCell className="text-right tabular-nums text-dark-on-surface-variant">{formatRupiah(p.totalSupplierCost)}</TableCell>
                      <TableCell className="text-right tabular-nums">{formatRupiah(p.totalRevenue)}</TableCell>
                      <TableCell className="text-right tabular-nums text-success">{formatRupiah(p.totalProfit)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-dark-surface-container-low font-semibold">
                    <TableCell>Total Akhir</TableCell>
                    <TableCell className="text-right tabular-nums">{successTxs.length}</TableCell>
                    <TableCell />
                    <TableCell />
                    <TableCell className="text-right tabular-nums">{formatRupiah(totalSupplierCost)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatRupiah(totalRevenue)}</TableCell>
                    <TableCell className="text-right tabular-nums text-success">{formatRupiah(totalProfit)}</TableCell>
                  </TableRow>
                </>
              )}
            </TableBody>
          </table>
        </div>
      </Card>
    </div>
  )
}
