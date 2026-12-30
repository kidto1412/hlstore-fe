import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { ownerDashboard, listTransactions, tokovoucherMember } from "@/lib/apiService"

const apiStatus = [
  { name: "Tokovoucher API", detail: "Supplier Top-Up Game", status: "Aktif", variant: "success" },
  { name: "Fintar Payment Gateway", detail: "QRIS, VA, Kartu", status: "Aktif", variant: "success" },
]

interface KPI {
  label: string
  icon: string
  iconColor: string
  value: string
  sub: string
  subVariant: string
}

interface RecentTx {
  invoice: string
  product: string
  type: string
  profit: string
  status: "Sukses" | "Diproses" | "Gagal"
  variant: "success" | "warning" | "error"
}

interface ChartPoint {
  key: string
  label: string
  revenue: number
  profit: number
  count: number
}

function buildSalesSeries(txs: any[], range: "7d" | "30d" | "6m"): ChartPoint[] {
  const successTxs = txs.filter((tx) => tx.status === "SUCCESS")
  const now = new Date()

  if (range === "6m") {
    const buckets: ChartPoint[] = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      const label = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" })
      buckets.push({ key, label, revenue: 0, profit: 0, count: 0 })
    }
    const map = new Map(buckets.map((b) => [b.key, b]))
    for (const tx of successTxs) {
      const d = new Date(tx.createdAt)
      if (Number.isNaN(d.getTime())) continue
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
      const bucket = map.get(key)
      if (bucket) {
        bucket.revenue += Number(tx.customerPrice || 0)
        bucket.profit += Number(tx.ownerProfit || 0)
        bucket.count += 1
      }
    }
    return buckets
  }

  const days = range === "30d" ? 30 : 7
  const buckets: ChartPoint[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    const label = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" })
    buckets.push({ key, label, revenue: 0, profit: 0, count: 0 })
  }
  const map = new Map(buckets.map((b) => [b.key, b]))
  for (const tx of successTxs) {
    const d = new Date(tx.createdAt)
    if (Number.isNaN(d.getTime())) continue
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    const bucket = map.get(key)
    if (bucket) {
      bucket.revenue += Number(tx.customerPrice || 0)
      bucket.profit += Number(tx.ownerProfit || 0)
      bucket.count += 1
    }
  }
  return buckets
}

function formatCompactRupiah(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1).replace(/\.0$/, "")} jt`
  if (val >= 1_000) return `${Math.round(val / 1_000)} rb`
  return String(val)
}

export default function OwnerDashboard() {
  const navigate = useNavigate()
  const [kpis, setKpis] = useState<KPI[]>([
    { label: "Omzet Bulan Ini", icon: "payments", iconColor: "text-dark-primary", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Modal Supplier", icon: "outbound", iconColor: "text-dark-on-surface-variant", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Keuntungan Bersih", icon: "trending_up", iconColor: "text-success", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Saldo API Supplier", icon: "account_balance_wallet", iconColor: "text-dark-primary", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
  ])
  const [recentTransactions, setRecentTransactions] = useState<RecentTx[]>([])
  const [allTransactions, setAllTransactions] = useState<any[]>([])
  const [chartRange, setChartRange] = useState<"7d" | "30d" | "6m">("7d")
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      ownerDashboard().catch(() => null),
      listTransactions().catch(() => null),
      tokovoucherMember().catch(() => null),
    ])
      .then(([dashRes, txRes, tvRes]) => {
        const dash: any = dashRes?.data?.data || {}
        const txs: any[] = Array.isArray(txRes?.data?.data) ? txRes!.data.data : []
        const successTxs = txs.filter((tx: any) => tx.status === "SUCCESS")
        const totalRevenue =
          Number(dash?._sum?.customerPrice) ||
          successTxs.reduce((s, tx) => s + Number(tx.customerPrice || 0), 0)
        const netProfit =
          Number(dash?._sum?.ownerProfit) ||
          successTxs.reduce((s, tx) => s + Number(tx.ownerProfit || 0), 0)
        const supplierCapital = Math.max(0, totalRevenue - netProfit)

        const tvBody: any = tvRes?.data?.data || tvRes?.data || {}
        const tvSaldo = Number(tvBody?.data?.saldo ?? tvBody?.saldo ?? 0)

        const recent: RecentTx[] = txs.slice(0, 5).map((tx: any) => ({
          invoice: tx.orderNumber,
          product: tx.product?.name || tx.productId,
          type: tx.user?.role === "RESELLER" ? "Reseller" : "Pelanggan",
          profit: tx.ownerProfit >= 0 ? `+ ${formatRupiah(tx.ownerProfit)}` : formatRupiah(tx.ownerProfit),
          status: tx.status === "SUCCESS" ? "Sukses" : tx.status === "FAILED" ? "Gagal" : "Diproses",
          variant: tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning",
        }))
        setKpis([
          { label: "Omzet Transaksi Sukses", icon: "payments", iconColor: "text-dark-primary", value: formatRupiah(totalRevenue), sub: `${successTxs.length} pesanan sukses`, subVariant: "text-success" },
          { label: "Modal Supplier", icon: "outbound", iconColor: "text-dark-on-surface-variant", value: formatRupiah(supplierCapital), sub: `${txs.length} total transaksi`, subVariant: "text-dark-on-surface-variant" },
          { label: "Keuntungan Bersih", icon: "trending_up", iconColor: "text-success", value: formatRupiah(netProfit), sub: totalRevenue > 0 ? `Margin ${((netProfit / totalRevenue) * 100).toFixed(1)}%` : "0%", subVariant: "text-dark-on-surface-variant" },
          { label: "Saldo Tokovoucher", icon: "account_balance_wallet", iconColor: "text-dark-primary", value: formatRupiah(Number.isFinite(tvSaldo) ? tvSaldo : 0), sub: tvSaldo >= 50000 ? "Saldo aman" : "Saldo menipis", subVariant: tvSaldo >= 50000 ? "text-success" : "text-dark-error" },
        ])
        setAllTransactions(txs)
        setRecentTransactions(recent)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="min-h-[1024px] flex bg-dark-surface"><div className="text-center py-gutter-xl"><span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span><p className="font-body text-body-md text-dark-on-surface-variant">Memuat...</p></div></div>
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Dashboard Owner & Monitoring Sistem</h1>
            <span className="font-body text-label-md px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container">Semua API Terhubung</span>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button type="button" onClick={() => navigate("/owner/harga")} className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change">Atur Margin Harga</button>
            <button type="button" onClick={() => navigate("/owner/api")} className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"><span className="material-symbols-outlined text-title-md" aria-hidden="true">api</span><span className="font-body text-label-lg">Cek Saldo Supplier</span></button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-stretch">
            {kpis.map((kpi) => (
              <CardElevated key={kpi.label} className="h-full">
                <header className="flex items-center justify-between">
                  <h2 className="font-body text-label-md text-dark-on-surface-variant">{kpi.label}</h2>
                  <span className={`material-symbols-outlined text-title-md ${kpi.iconColor}`} aria-hidden="true">{kpi.icon}</span>
                </header>
                <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{kpi.value}</p>
                <span className={`font-body text-body-sm ${kpi.subVariant}`}>{kpi.sub}</span>
              </CardElevated>
            ))}
          </section>

          {(() => {
            const series = buildSalesSeries(allTransactions, chartRange)
            const maxRevenue = Math.max(...series.map((p) => p.revenue), 1)
            const periodRevenue = series.reduce((s, p) => s + p.revenue, 0)
            const periodProfit = series.reduce((s, p) => s + p.profit, 0)
            const periodCount = series.reduce((s, p) => s + p.count, 0)

            const now = new Date()
            const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
            const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
            const successTxs = allTransactions.filter((t) => t.status === "SUCCESS")
            const todayTxs = successTxs.filter((t) => {
              const d = new Date(t.createdAt)
              return !Number.isNaN(d.getTime()) && `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` === todayKey
            })
            const monthTxs = successTxs.filter((t) => {
              const d = new Date(t.createdAt)
              return !Number.isNaN(d.getTime()) && `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` === monthKey
            })
            const todayRev = todayTxs.reduce((s, t) => s + Number(t.customerPrice || 0), 0)
            const monthRev = monthTxs.reduce((s, t) => s + Number(t.customerPrice || 0), 0)
            const activePoint = hoveredIdx !== null ? series[hoveredIdx] : null

            return (
              <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-0.5">
                    <h2 className="font-headline text-title-lg text-dark-on-surface">Grafik Penjualan</h2>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                      Tren omzet & keuntungan transaksi sukses ({periodCount} transaksi • {formatRupiah(periodRevenue)})
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "7d", label: "7 Hari" },
                        { id: "30d", label: "30 Hari" },
                        { id: "6m", label: "6 Bulan" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setChartRange(opt.id)
                          setHoveredIdx(null)
                        }}
                        className={
                          chartRange === opt.id
                            ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                            : "px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md hover:text-dark-on-surface"
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  <div className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant">
                    <span className="font-body text-label-sm text-dark-on-surface-variant">Omzet Hari Ini</span>
                    <p className="font-headline text-title-md text-dark-on-surface tabular-nums mt-0.5">{formatRupiah(todayRev)}</p>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">{todayTxs.length} transaksi sukses</span>
                  </div>
                  <div className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant">
                    <span className="font-body text-label-sm text-dark-on-surface-variant">Omzet Bulan Ini</span>
                    <p className="font-headline text-title-md text-dark-on-surface tabular-nums mt-0.5">{formatRupiah(monthRev)}</p>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">{monthTxs.length} transaksi sukses</span>
                  </div>
                  <div className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant">
                    <span className="font-body text-label-sm text-dark-on-surface-variant">
                      {activePoint ? `Detail: ${activePoint.label}` : "Keuntungan Periode"}
                    </span>
                    <p className="font-headline text-title-md text-success tabular-nums mt-0.5">
                      {formatRupiah(activePoint ? activePoint.revenue : periodProfit)}
                    </p>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      {activePoint
                        ? `${activePoint.count} transaksi • Untung ${formatRupiah(activePoint.profit)}`
                        : `Dari ${periodCount} transaksi sukses`}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 items-end pt-2">
                  <div className="h-48 flex flex-col justify-between text-right pr-2 border-r border-dark-outline-variant shrink-0">
                    <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums">{formatCompactRupiah(maxRevenue)}</span>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums">{formatCompactRupiah(Math.round(maxRevenue / 2))}</span>
                    <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums">0</span>
                  </div>
                  <div className="flex-1 h-48 flex items-end gap-1.5 overflow-x-auto pb-1">
                    {series.map((point, idx) => {
                      const heightPct = point.revenue > 0 ? Math.max(6, Math.round((point.revenue / maxRevenue) * 100)) : 2
                      const isHovered = hoveredIdx === idx
                      return (
                        <div
                          key={point.key}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className="flex-1 min-w-[20px] h-full flex flex-col justify-end items-center gap-1.5 group cursor-pointer"
                          title={`${point.label}: ${formatRupiah(point.revenue)} (${point.count} transaksi)`}
                        >
                          <div className="w-full flex-1 flex items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full max-w-[36px] rounded-t transition-all ${
                                point.revenue === 0
                                  ? "bg-dark-surface-container-high"
                                  : isHovered
                                    ? "bg-electric shadow-[0_0_12px_rgba(37,99,235,0.45)]"
                                    : "bg-electric/80 hover:bg-electric"
                              }`}
                            />
                          </div>
                          {(series.length <= 10 || idx % Math.ceil(series.length / 8) === 0 || idx === series.length - 1) && (
                            <span className="font-mono text-[10px] text-dark-on-surface-variant whitespace-nowrap">
                              {point.label}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </section>
            )
          })()}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            <section className="lg:col-span-4 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-dark-on-surface">Koneksi API Supplier</h2>
                <span className="font-body text-body-sm text-dark-on-surface-variant">24 Jam</span>
              </div>
              <div className="flex flex-col gap-gutter-sm">
                {apiStatus.map((api) => (
                  <div key={api.name} className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-body text-label-lg text-dark-on-surface">{api.name}</span>
                      <span className="font-mono text-mono-md text-dark-on-surface-variant">{api.detail}</span>
                    </div>
                    <Badge variant={api.variant as any}><span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>{api.status}</Badge>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-8 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-dark-on-surface">Monitoring Transaksi Real-time</h2>
                <a href="/owner/transaksi" className="font-body text-label-md text-dark-primary hover:underline">Lihat Semua Transaksi</a>
              </div>
              <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice</TableHead><TableHead>Produk</TableHead><TableHead>Tipe</TableHead><TableHead className="text-right w-28">Untung</TableHead><TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentTransactions.map((tx) => (
                      <TableRow key={tx.invoice}>
                        <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{tx.invoice}</span></TableCell>
                        <TableCell><span className="font-body text-body-md text-dark-on-surface">{tx.product}</span></TableCell>
                        <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{tx.type}</span></TableCell>
                        <TableCell className="text-right"><span className={`font-body text-label-md tabular-nums ${tx.profit.startsWith("+") ? "text-success" : "text-dark-on-surface-variant"}`}>{tx.profit}</span></TableCell>
                        <TableCell><Badge variant={tx.variant}><span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>{tx.status}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </table>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
