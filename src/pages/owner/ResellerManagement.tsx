import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const resellers = [
  { name: "Aldi Gaming Shop", saldo: "Rp 3.420.500", status: "Aktif" as const },
  { name: "Warung Diamond 99", saldo: "Rp 1.850.000", status: "Aktif" as const },
]

const admins = [
  { name: "Nadia Putri", contact: "nadia@topupku.id • Shift Pagi", status: "Aktif" as const },
  { name: "Fajar Nugroho", contact: "fajar@topupku.id • Shift Malam", status: "Aktif" as const },
]

const paymentMethods = [
  { name: "QRIS Otomatis", detail: "Biaya: 0,7% • Verifikasi Instan", status: "Aktif" as const, variant: "success" as const },
  { name: "Virtual Account Bank", detail: "Biaya: Rp 2.500 • BCA, Mandiri, BRI", status: "Aktif" as const, variant: "success" as const },
  { name: "E-Wallet Langsung", detail: "Biaya: 1,5% • DANA, OVO, ShopeePay", status: "Aktif" as const, variant: "success" as const },
]

export default function OwnerResellerMgmt() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">
            Kelola Reseller, Akun Admin &amp; Metode Pembayaran
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
            >
              Tambah Akun Admin
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* Daftar Reseller */}
            <section className="lg:col-span-7 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-dark-on-surface">Kelola Reseller Aktif</h2>
                <span className="font-body text-label-md text-dark-primary">24 Reseller</span>
              </div>

              <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Toko Reseller</TableHead>
                      <TableHead className="text-right">Saldo Deposit</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resellers.map((r) => (
                      <TableRow key={r.name}>
                        <TableCell>
                          <span className="font-body text-body-md text-dark-on-surface">{r.name}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-body text-body-md text-dark-on-surface tabular-nums">{r.saldo}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="success">
                            <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                            {r.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </table>
              </div>
            </section>

            {/* Akun Admin */}
            <section className="lg:col-span-5 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-lg text-dark-on-surface">Akun Admin (Akses Terbatas)</h2>
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {admins.map((a) => (
                  <div key={a.name} className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-body text-label-lg text-dark-on-surface">{a.name}</span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">{a.contact}</span>
                    </div>
                    <Badge variant="success">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                      {a.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Pengaturan Metode Pembayaran Otomatis */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Pengaturan Metode Pembayaran Otomatis</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Aktifkan atau nonaktifkan kanal pembayaran otomatis yang tersedia saat checkout pelanggan.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {paymentMethods.map((pm) => (
                <div key={pm.name} className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-body text-label-lg text-dark-on-surface">{pm.name}</span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">{pm.detail}</span>
                  </div>
                  <Badge variant={pm.variant}>
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                    {pm.status}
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
