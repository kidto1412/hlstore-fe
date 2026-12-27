import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export default function OwnerSales() {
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
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-electric text-on-electric">Owner</span>
          </div>

          <nav aria-label="Menu Owner" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">analytics</span>
              Dashboard Penjualan
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
              Semua Transaksi
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span>
              Produk &amp; Margin
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">api</span>
              API &amp; Saldo Supplier
            </a>
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance</span>
              Laporan Keuangan
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>
              Kelola Reseller &amp; Admin
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">payments</span>
              Metode Pembayaran
            </a>
          </nav>
        </div>

        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">OW</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Pemilik Utama</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Akses Penuh Sistem</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">
            Laporan Keuangan, Pemasukan &amp; Keuntungan
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              Desember 2026
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
            >
              Unduh Rekap
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Ringkasan Pemasukan, Pengeluaran, Keuntungan */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Pemasukan</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  south_west
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 148.920.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Pelanggan &amp; deposit reseller</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Pengeluaran</h2>
                <span className="material-symbols-outlined text-title-md text-dark-error" aria-hidden="true">
                  north_east
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 135.140.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Modal API supplier &amp; biaya gateway</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Keuntungan Bersih</h2>
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
                  savings
                </span>
              </header>
              <p className="font-headline text-title-lg text-success tabular-nums">Rp 13.780.000</p>
              <span className="font-body text-body-sm text-success">Margin bersih 9,25%</span>
            </CardElevated>
          </section>

          {/* Rincian Keuntungan per Game */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              Rincian Pemasukan &amp; Keuntungan per Game
            </h2>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Game</TableHead>
                    <TableHead className="text-right">Transaksi</TableHead>
                    <TableHead className="text-right">Pemasukan</TableHead>
                    <TableHead className="text-right">Pengeluaran</TableHead>
                    <TableHead className="text-right">Keuntungan</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <span className="font-body text-body-md text-dark-on-surface">Mobile Legends: Bang Bang</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">2.410</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">Rp 78.400.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">Rp 71.120.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-label-lg text-success tabular-nums">Rp 7.280.000</span>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <span className="font-body text-body-md text-dark-on-surface">Free Fire</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">1.620</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">Rp 42.150.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">Rp 38.280.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-label-lg text-success tabular-nums">Rp 3.870.000</span>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <span className="font-body text-body-md text-dark-on-surface">PUBG Mobile</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">782</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface tabular-nums">Rp 28.370.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">Rp 25.740.000</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-body text-label-lg text-success tabular-nums">Rp 2.630.000</span>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
