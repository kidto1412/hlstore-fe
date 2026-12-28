import { useState, useEffect } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { ownerDashboard, listTransactions, listPaymentMethods } from "@/lib/apiService"

const apiStatus = [
  { name: "API Mobile Legends", detail: "142ms • 99.8% Sukses", status: "Terhubung", variant: "success" },
  { name: "API Free Fire", detail: "118ms • 99.9% Sukses", status: "Terhubung", variant: "success" },
  { name: "API PUBG Mobile", detail: "310ms • Cek Antrean", status: "Lambat", variant: "warning" },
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

export default function OwnerDashboard() {
  const [kpis, setKpis] = useState<KPI[]>([
    { label: "Omzet Bulan Ini", icon: "payments", iconColor: "text-dark-primary", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Modal Supplier", icon: "outbound", iconColor: "text-dark-on-surface-variant", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Keuntungan Bersih", icon: "trending_up", iconColor: "text-success", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
    { label: "Saldo API Supplier", icon: "account_balance_wallet", iconColor: "text-dark-primary", value: "Rp 0", sub: "Memuat...", subVariant: "text-dark-on-surface-variant" },
  ])
  const [recentTransactions, setRecentTransactions] = useState<RecentTx[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([ownerDashboard(), listTransactions(), listPaymentMethods()])
      .then(([dashRes, txRes, payRes]) => {
        const dash: any = dashRes.data.data || {}
        const txs: any[] = txRes.data.data || []
        const recent: RecentTx[] = txs.slice(0, 3).map((tx: any) => ({
          invoice: tx.orderNumber,
          product: tx.product?.name || tx.productId,
          type: tx.user?.role === "RESELLER" ? "Reseller" : "Pelanggan",
          profit: tx.ownerProfit >= 0 ? `+ ${formatRupiah(tx.ownerProfit)}` : formatRupiah(tx.ownerProfit),
          status: tx.status === "SUCCESS" ? "Sukses" : tx.status === "FAILED" ? "Gagal" : "Diproses",
          variant: tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning",
        }))
        setKpis([
          { label: "Omzet Bulan Ini", icon: "payments", iconColor: "text-dark-primary", value: formatRupiah(dash.totalRevenue || 0), sub: "+14,2% dibanding bulan lalu", subVariant: "text-success" },
          { label: "Modal Supplier", icon: "outbound", iconColor: "text-dark-on-surface-variant", value: formatRupiah(dash.supplierCapital || 0), sub: `${txs.length} transaksi terproses`, subVariant: "text-dark-on-surface-variant" },
          { label: "Keuntungan Bersih", icon: "trending_up", iconColor: "text-success", value: formatRupiah(dash.netProfit || 0), sub: "Rata-rata margin 9,25%", subVariant: "text-dark-on-surface-variant" },
          { label: "Saldo API Supplier", icon: "account_balance_wallet", iconColor: "text-dark-primary", value: formatRupiah(dash.supplierBalance || 0), sub: "Batas aman min. Rp 5.000.000", subVariant: "text-dark-on-surface-variant" },
        ])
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
            <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change">Atur Margin Harga</button>
            <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"><span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span><span className="font-body text-label-lg">Deposit Supplier</span></button>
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
