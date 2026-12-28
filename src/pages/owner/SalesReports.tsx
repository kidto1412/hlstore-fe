import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export default function OwnerSales() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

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
