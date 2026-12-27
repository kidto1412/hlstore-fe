import { CardElevated } from "@/components/ui/card-elevated"
import { Badge } from "@/components/ui/badge"

const methods = [
  { name: "QRIS Otomatis", detail: "Biaya: 0,7% • Verifikasi Instan", status: "Aktif" as const, variant: "success" as const },
  { name: "Virtual Account Bank", detail: "Biaya: Rp 2.500 • BCA, Mandiri, BRI", status: "Aktif" as const, variant: "success" as const },
  { name: "E-Wallet Langsung", detail: "Biaya: 1,5% • DANA, OVO, ShopeePay", status: "Aktif" as const, variant: "success" as const },
]

export default function OwnerPaymentMethods() {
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
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance</span>
              Laporan Keuangan
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>
              Kelola Reseller &amp; Admin
            </a>
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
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
          <h1 className="font-headline text-title-lg text-dark-on-surface">Metode Pembayaran</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Kelola metode pembayaran yang tersedia untuk pelanggan.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Pengaturan Metode Pembayaran Otomatis</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Aktifkan atau nonaktifkan kanal pembayaran otomatis yang tersedia saat checkout pelanggan.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {methods.map((m) => (
                <div key={m.name} className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-body text-label-lg text-dark-on-surface">{m.name}</span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">{m.detail}</span>
                  </div>
                  <Badge variant={m.variant}>
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                    {m.status}
                  </Badge>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
