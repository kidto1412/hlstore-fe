import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const monthly = [
  { month: "Desember 2026", sales: 45, revenue: "Rp 2.250.000", margin: "Rp 350.000" },
  { month: "November 2026", sales: 38, revenue: "Rp 1.900.000", margin: "Rp 290.000" },
  { month: "Oktober 2026", sales: 52, revenue: "Rp 2.600.000", margin: "Rp 410.000" },
  { month: "September 2026", sales: 41, revenue: "Rp 2.050.000", margin: "Rp 320.000" },
]

export default function ResellerProfit() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-2">
            <a href="/" className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                  bolt
                </span>
              </span>
              <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
            </a>
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-light-secondary text-light-on-secondary">Reseller</span>
          </div>

          <nav aria-label="Menu Reseller" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">dashboard</span>
              Dashboard Reseller
            </a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">sell</span>
              Harga Khusus Reseller
            </a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance_wallet</span>
              Saldo Deposit
            </a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
              Riwayat Transaksi
            </a>
            <a href="#" className="px-3 py-2.5 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">calculate</span>
              Kalkulator Keuntungan
            </a>
          </nav>
        </div>

        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">AR</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Aldi Gaming Shop</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Reseller Terverifikasi</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Kalkulator Keuntungan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Selisih antara harga jual ke end-user dan harga beli dari sistem.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Keuntungan</h2>
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
                  trending_up
                </span>
              </header>
              <p className="font-headline text-title-lg text-success tabular-nums">Rp 1.370.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Margin reseller kumulatif</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Pendapatan</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  shopping_cart
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 8.800.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Pendapatan dari transaksi</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Transaksi</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  credit_card
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">176</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Jumlah transaksi reseller</span>
            </CardElevated>
          </section>

          {/* Keuntungan per Bulan */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Keuntungan per Bulan</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Bulan</TableHead>
                    <TableHead className="text-right">Jumlah Transaksi</TableHead>
                    <TableHead className="text-right">Pendapatan</TableHead>
                    <TableHead className="text-right">Margin Reseller</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthly.map((m) => (
                    <TableRow key={m.month}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{m.month}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface">{m.sales}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{m.revenue}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-md text-success tabular-nums">{m.margin}</span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
