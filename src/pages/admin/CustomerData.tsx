import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const customers = [
  {
    name: "Rizky Pratama",
    email: "rizky.p@gmail.com",
    phone: "081234567890",
    tx: "18",
    total: "Rp 845.000",
    status: "Aktif" as const,
  },
  {
    name: "Siti Rahma",
    email: "siti.rahma@yahoo.com",
    phone: "085711223344",
    tx: "9",
    total: "Rp 312.500",
    status: "Aktif" as const,
  },
]

export default function AdminCustomerData() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">
            Data Pelanggan &amp; Laporan Transaksi Terbatas
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              Filter Periode
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Pelanggan Terdaftar</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  group
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">1.284 Akun</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">+38 pelanggan baru minggu ini</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Volume Transaksi (7 Hari)</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
                  bar_chart
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">1.196 Pesanan</p>
              <span className="font-body text-body-sm text-success">98,7% rasio berhasil</span>
            </CardElevated>

            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Mode Laporan Admin</h2>
                <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant" aria-hidden="true">
                  visibility
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface">Baca Saja (Terbatas)</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                Detail margin &amp; hapus laporan dikunci
              </span>
            </CardElevated>
          </section>

          {/* Direktori Data Pelanggan */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Direktori Data Pelanggan</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Kelola akun pelanggan, verifikasi nomor WhatsApp, dan pantau riwayat belanja.
                </p>
              </div>
              <div className="relative flex items-center w-72">
                <span aria-hidden="true" className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Cari nama, email, atau WhatsApp"
                  className="w-full pl-10 pr-3 py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama Pelanggan</TableHead>
                    <TableHead>Email &amp; WhatsApp</TableHead>
                    <TableHead className="text-right">Transaksi</TableHead>
                    <TableHead className="text-right">Total Belanja</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((c) => (
                    <TableRow key={c.name}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{c.name}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-sm text-dark-on-surface">{c.email}</span>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{c.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{c.tx}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{c.total}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="success">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {c.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          className="px-3 py-1.5 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-primary font-body text-label-md hover:bg-dark-surface-container-low"
                        >
                          Kelola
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
