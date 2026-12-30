import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import { listTransactions } from "@/lib/apiService"
import { useAuthStore } from "@/store"

export default function ResellerProfit() {
  const { user } = useAuthStore()
  const [markupPct, setMarkupPct] = useState(5)
  const [txs, setTxs] = useState<any[]>([])
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listTransactions(user?.id ? { userId: user.id } : undefined)
      .then((res) => {
        const all = Array.isArray(res.data?.data) ? res.data.data : []
        setTxs(all.filter((t: any) => t.status === "SUCCESS"))
      })
      .catch(() => setTxs([]))
      .finally(() => setLoading(false))
  }, [user?.id])

  const filteredTxs = txs.filter((t) => {
    if (!startDate && !endDate) return true
    const ts = new Date(t.createdAt).getTime()
    if (Number.isNaN(ts)) return false
    if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false
    if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) return false
    return true
  })

  const totalCost = filteredTxs.reduce((s, t) => s + Number(t.customerPrice || 0), 0)
  const totalSell = filteredTxs.reduce(
    (s, t) => s + Math.ceil(Number(t.customerPrice || 0) * (1 + markupPct / 100)),
    0,
  )
  const totalProfit = totalSell - totalCost

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Perhitungan Keuntungan Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Selisih antara harga jual Anda ke end-user dan harga modal reseller dari transaksi sukses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Dari tanggal"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
          />
          <span className="text-dark-on-surface-variant text-body-sm">–</span>
          <input
            type="date"
            aria-label="Sampai tanggal"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
          />
          {(startDate || endDate) && (
            <Button type="button" variant="secondary" size="sm" onClick={() => { setStartDate(""); setEndDate("") }}>
              Reset
            </Button>
          )}
          <label className="flex items-center gap-2 text-body-sm text-dark-on-surface ml-2">
            <span>Margin Jual (%):</span>
            <input
              type="number"
              min={0}
              step={0.5}
              value={markupPct}
              onChange={(e) => setMarkupPct(Math.max(0, Number(e.target.value) || 0))}
              className="w-20 px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant font-mono"
            />
          </label>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <CardElevated className="h-full">
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Estimasi Keuntungan</h2>
          <p className="font-headline text-title-lg text-success tabular-nums">{formatRupiah(totalProfit)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Dari {filteredTxs.length} transaksi sukses</span>
        </CardElevated>
        <CardElevated className="h-full">
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Penjualan End-User</h2>
          <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{formatRupiah(totalSell)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Dengan margin {markupPct}%</span>
        </CardElevated>
        <CardElevated className="h-full">
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Modal Beli Reseller</h2>
          <p className="font-headline text-title-lg text-dark-primary tabular-nums">{formatRupiah(totalCost)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Terbayar ke sistem</span>
        </CardElevated>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Modal Reseller</TableHead>
                <TableHead className="text-right">Harga Jual ({markupPct}%)</TableHead>
                <TableHead className="text-right">Keuntungan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                </TableRow>
              ) : filteredTxs.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi sukses pada rentang tanggal ini.</td>
                </TableRow>
              ) : (
                <>
                  {filteredTxs.map((t) => {
                    const buy = Number(t.customerPrice || 0)
                    const sell = Math.ceil(buy * (1 + markupPct / 100))
                    return (
                      <TableRow key={t.id}>
                        <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(t.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                        <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                        <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface-variant tabular-nums">{formatRupiah(buy)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(sell)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-label-md text-success tabular-nums">+ {formatRupiah(sell - buy)}</span></TableCell>
                      </TableRow>
                    )
                  })}
                  <TableRow className="bg-dark-surface-container-low font-semibold">
                    <td colSpan={3} className="px-4 py-3"><span className="font-body text-label-md text-dark-on-surface">Total Akhir</span></td>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-primary tabular-nums">{formatRupiah(totalCost)}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(totalSell)}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-label-md text-success tabular-nums">+ {formatRupiah(totalProfit)}</span></TableCell>
                  </TableRow>
                </>
              )}
            </TableBody>
          </table>
        </div>
      </section>
    </div>
  )
}
