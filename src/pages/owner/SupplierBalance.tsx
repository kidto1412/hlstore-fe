import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"

const suppliers = [
  { name: "Supplier A (ML)", balance: "Rp 45.000.000", status: "Aman" as const, variant: "success" as const },
  { name: "Supplier B (FF)", balance: "Rp 32.000.000", status: "Aman" as const, variant: "success" as const },
  { name: "Supplier C (PUBG)", balance: "Rp 18.500.000", status: "Rendah" as const, variant: "warning" as const },
  { name: "Supplier D (Umum)", balance: "Rp 5.000.000", status: "Kritis" as const, variant: "error" as const },
]

export default function OwnerSupplierBalance() {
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
          <h1 className="font-headline text-title-lg text-dark-on-surface">Monitoring Saldo Supplier</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cek saldo terkini di setiap supplier yang terintegrasi.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Saldo Terkini</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  account_balance
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 100.500.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Total saldo di seluruh supplier</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Estimasi Isi Ulang</h2>
                <span className="material-symbols-outlined text-title-md text-dark-secondary" aria-hidden="true">
                  add
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">Rp 15.000.000</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Rekomendasi deposit supplier rendah</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Supplier Terkait</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  business
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">4 Supplier</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">MLBB, Free Fire, PUBG, Umum</span>
            </CardElevated>
          </section>

          {/* Tabel Saldo per Supplier */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Saldo per Supplier</h2>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Saldo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {suppliers.map((s) => (
                    <TableRow key={s.name}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{s.name}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{s.balance}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={s.variant}>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {s.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          className="px-3 py-1.5 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-primary font-body text-label-md hover:bg-dark-surface-container-low"
                        >
                          Isi Ulang
                        </button>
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
