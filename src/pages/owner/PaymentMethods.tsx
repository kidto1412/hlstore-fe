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
