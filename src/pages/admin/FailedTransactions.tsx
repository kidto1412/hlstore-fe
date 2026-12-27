import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const failed = [
  { orderId: "TOP-004", customer: "Dewi L.", game: "Mobile Legends", product: "Mingguan", amount: "Rp 15.000", reason: "Saldo supplier tidak mencukupi", status: "Menunggu Refund" as const, variant: "warning" as const },
  { orderId: "TOP-008", customer: "Fajar M.", game: "Free Fire", product: "100 Diamond", amount: "Rp 13.000", reason: "Timeout koneksi supplier", status: "Diproses Manual" as const, variant: "warning" as const },
  { orderId: "TOP-009", customer: "Gita S.", game: "PUBG Mobile", product: "325 UC", amount: "Rp 60.000", reason: "ID game tidak valid", status: "Diajukan Refund" as const, variant: "warning" as const },
]

export default function AdminFailed() {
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
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
              Transaksi &amp; Komplain
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>
              Data Pelanggan
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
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
          <h1 className="font-headline text-title-lg text-dark-on-surface">Transaksi Gagal</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Investigasi dan pemulihan transaksi yang gagal diproses.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Transaksi Gagal</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Game</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Jumlah</TableHead>
                    <TableHead>Alasan</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {failed.map((f) => (
                    <TableRow key={f.orderId}>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface">{f.orderId}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{f.customer}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{f.game}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{f.product}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{f.amount}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">{f.reason}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="warning">
                          <span className="w-1.5 h-1.5 rounded-full bg-warning" aria-hidden="true"></span>
                          {f.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </table>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Gagal</h2>
                <span className="material-symbols-outlined text-title-md text-dark-error" aria-hidden="true">
                  error
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">3</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Transaksi gagal</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Dipulihkan</h2>
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">
                  check_circle
                </span>
              </header>
              <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">1</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Transaksi dipulihkan</span>
            </CardElevated>
          </section>
        </main>
      </div>
    </div>
  )
}
