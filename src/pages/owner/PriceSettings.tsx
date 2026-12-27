import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"

const products = [
  {
    sku: "ML-86",
    name: "MLBB 86 Diamonds",
    supplier: "Rp 19.400",
    publik: "Rp 21.500",
    reseller: "Rp 19.800",
    profit: "+ Rp 2.100",
    status: "Aktif" as const,
  },
  {
    sku: "ML-WDP",
    name: "MLBB Weekly Diamond Pass",
    supplier: "Rp 25.100",
    publik: "Rp 28.000",
    reseller: "Rp 25.900",
    profit: "+ Rp 2.900",
    status: "Aktif" as const,
  },
  {
    sku: "ML-514",
    name: "MLBB 514 Diamonds",
    supplier: "Rp 115.200",
    publik: "Rp 127.500",
    reseller: "Rp 118.400",
    profit: "+ Rp 12.300",
    status: "Aktif" as const,
  },
]

export default function OwnerPriceSettings() {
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
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span>
              Produk &amp; Margin
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">api</span>
              API &amp; Saldo Supplier
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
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
            Kelola Produk, Harga Jual &amp; Margin Keuntungan
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              Sinkron API Supplier
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
            >
              Simpan Semua Harga
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Pengaturan Margin Global */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-end">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Margin Harga Publik (%)</span>
              <input
                type="number"
                defaultValue="10.5"
                step="0.5"
                className="w-full px-3 py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Margin Harga Reseller (%)</span>
              <input
                type="number"
                defaultValue="4.0"
                step="0.5"
                className="w-full px-3 py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
            >
              Terapkan ke Game Terpilih
            </button>
          </section>

          {/* Tabel Produk & Harga */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <button type="button" className="px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md">
                  Mobile Legends
                </button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">
                  Free Fire
                </button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">
                  PUBG Mobile
                </button>
              </div>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                Menampilkan produk aktif dari API supplier
              </span>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode &amp; Produk</TableHead>
                    <TableHead className="text-right">Modal Supplier</TableHead>
                    <TableHead className="text-right">Harga Publik</TableHead>
                    <TableHead className="text-right">Harga Reseller</TableHead>
                    <TableHead className="text-right">Untung Publik</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.sku}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{p.name}</span>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">SKU: {p.sku}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">{p.supplier}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-lg text-dark-on-surface tabular-nums">{p.publik}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-lg text-dark-primary tabular-nums">{p.reseller}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-body text-label-md tabular-nums ${p.profit.startsWith("+") ? "text-success" : "text-dark-on-surface-variant"}`}>
                          {p.profit}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {p.status}
                        </Badge>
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
