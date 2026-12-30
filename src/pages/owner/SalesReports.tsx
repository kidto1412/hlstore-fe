import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listTransactions } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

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

export default function OwnerSales() {
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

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

  const filteredTxs = txs.filter((t) => {
    if (!startDate && !endDate) return true
    const ts = new Date(t.createdAt).getTime()
    if (Number.isNaN(ts)) return false
    if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false
    if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) return false
    return true
  })

  const successTxs = filteredTxs.filter((t) => t.status === "SUCCESS")
  const totalInflow = successTxs.reduce((s, t) => s + Number(t.customerPrice || 0), 0)
  const totalProfit = successTxs.reduce((s, t) => s + Number(t.ownerProfit || 0), 0)
  const totalOutflow = Math.max(0, totalInflow - totalProfit)

  const handleExportCsv = () => {
    const header = ["Tanggal", "Invoice", "Produk", "Tipe", "Pemasukan", "Modal Supplier (Keluar)", "Keuntungan Bersih", "Status"]
    const body = filteredTxs.map((t) => {
      const inflow = Number(t.customerPrice || 0)
      const profit = Number(t.ownerProfit || 0)
      const outflow = t.status === "SUCCESS" ? Math.max(0, inflow - profit) : 0
      return [
        new Date(t.createdAt).toLocaleString("id-ID"),
        t.orderNumber || "",
        t.product?.name || t.productId || "",
        t.user?.role === "RESELLER" ? "Reseller" : "Pelanggan",
        String(inflow),
        String(outflow),
        String(profit),
        t.status || "",
      ]
    })
    body.push(["TOTAL AKHIR (SUKSES)", "", "", "", String(totalInflow), String(totalOutflow), String(totalProfit), ""])
    downloadCsv(`laporan-pemasukan-pengeluaran-${startDate || "all"}-${endDate || "all"}.csv`, [header, ...body])
  }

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
        <div className="flex flex-wrap items-center gap-gutter-sm">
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
          <Button type="button" variant="secondary" size="sm" onClick={handleExportCsv} disabled={filteredTxs.length === 0}>
            Ekspor CSV
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={fetchSales}>
            Muat Ulang
          </Button>
        </div>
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
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Akhir (Keuntungan Bersih)</h2>
          <p className="font-headline text-title-lg text-success tabular-nums">{formatRupiah(totalProfit)}</p>
          <span className="font-body text-body-sm text-success">Pemasukan − Modal Supplier</span>
        </CardElevated>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Rincian Transaksi Pemasukan &amp; Pengeluaran</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal</TableHead>
                <TableHead>Invoice</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Pemasukan</TableHead>
                <TableHead className="text-right">Keluar (Supplier)</TableHead>
                <TableHead className="text-right">Keuntungan</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat laporan...</td>
                </TableRow>
              ) : filteredTxs.length === 0 ? (
                <TableRow>
                  <td colSpan={7} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi pada rentang tanggal ini.</td>
                </TableRow>
              ) : (
                <>
                  {filteredTxs.map((t) => {
                    const inflow = Number(t.customerPrice || 0)
                    const profit = Number(t.ownerProfit || 0)
                    const outflow = t.status === "SUCCESS" ? Math.max(0, inflow - profit) : 0
                    return (
                      <TableRow key={t.id}>
                        <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(t.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                        <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                        <TableCell><span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(inflow)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface-variant tabular-nums">{formatRupiah(outflow)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-mono text-body-md text-success tabular-nums">+ {formatRupiah(profit)}</span></TableCell>
                        <TableCell>
                          <Badge variant={t.status === "SUCCESS" ? "success" : t.status === "FAILED" ? "error" : "warning"}>
                            {t.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  <TableRow className="bg-dark-surface-container-low font-semibold">
                    <td colSpan={3} className="px-4 py-3"><span className="font-body text-label-lg text-dark-on-surface">Total Akhir (Transaksi Sukses)</span></td>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-primary tabular-nums">{formatRupiah(totalInflow)}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(totalOutflow)}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-success tabular-nums">{formatRupiah(totalProfit)}</span></TableCell>
                    <TableCell />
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
