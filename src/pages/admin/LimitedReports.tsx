import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"

const reports = [
  { period: "Hari Ini", transactions: 24, revenue: "Rp 4.500.000", profit: "Rp 1.200.000" },
  { period: "Minggu Ini", transactions: 145, revenue: "Rp 32.000.000", profit: "Rp 8.500.000" },
  { period: "Bulan Ini", transactions: 520, revenue: "Rp 125.000.000", profit: "Rp 34.000.000" },
]

export default function AdminLimitedReports() {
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
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-dark-surface-container text-dark-primary">Admin</span>
          </div>

          <nav aria-label="Menu Admin" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
              Transaksi &amp; Komplain
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>
              Data Pelanggan
            </a>
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">summarize</span>
              Laporan Terbatas
            </a>
          </nav>

          <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-dark-on-surface">
              <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant" aria-hidden="true">
                lock
              </span>
              <span className="font-body text-label-md">Akses Terbatas</span>
            </div>
            <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
              Pengaturan API key, deposit supplier, dan hapus laporan hanya tersedia untuk Owner.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-dark-surface-container text-dark-primary font-headline text-label-lg flex items-center justify-center shrink-0">AD</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Nadia Putri</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Admin Operasional</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Laporan Transaksi Terbatas</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Akses laporan transaksi dengan cakupan yang dibatasi.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            {reports.map((r) => (
              <CardElevated key={r.period} className="h-full">
                <header className="flex items-center justify-between">
                  <h2 className="font-body text-label-md text-dark-on-surface-variant">{r.period}</h2>
                  <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                    bar_chart
                  </span>
                </header>
                <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{r.revenue}</p>
                <span className="font-body text-body-sm text-dark-on-surface-variant">{r.transactions} transaksi • Keuntungan {r.profit}</span>
              </CardElevated>
            ))}
          </section>

          {/* Detail Laporan */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Detail Laporan</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Periode</TableHead>
                    <TableHead className="text-right">Jumlah Transaksi</TableHead>
                    <TableHead className="text-right">Pemasukan</TableHead>
                    <TableHead className="text-right">Keuntungan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reports.map((r) => (
                    <TableRow key={r.period}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{r.period}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface">{r.transactions}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{r.revenue}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-md text-success tabular-nums">{r.profit}</span>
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
