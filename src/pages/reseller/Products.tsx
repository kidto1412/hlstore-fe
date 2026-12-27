import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const products = [
  { name: "ML 100 Diamond", reseller: "Rp 10.500", customer: "Rp 12.000", margin: "Rp 1.500" },
  { name: "ML 220 Diamond", reseller: "Rp 22.000", customer: "Rp 25.000", margin: "Rp 3.000" },
  { name: "FF 100 Diamond", reseller: "Rp 11.500", customer: "Rp 13.000", margin: "Rp 1.500" },
  { name: "PUBG 325 UC", reseller: "Rp 55.000", customer: "Rp 60.000", margin: "Rp 5.000" },
]

export default function ResellerProducts() {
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
            <a href="#" className="px-3 py-2.5 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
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
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm">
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
          <h1 className="font-headline text-title-lg text-dark-on-surface">Produk Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Daftar produk dengan harga grosir/reseller.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Produk Harga Reseller</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Harga Reseller</TableHead>
                    <TableHead className="text-right">Harga Pelanggan</TableHead>
                    <TableHead className="text-right">Margin/Unit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{p.name}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-lg text-dark-primary tabular-nums">{p.reseller}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">{p.customer}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-md text-success tabular-nums">{p.margin}</span>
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
