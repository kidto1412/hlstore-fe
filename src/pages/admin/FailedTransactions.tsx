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
