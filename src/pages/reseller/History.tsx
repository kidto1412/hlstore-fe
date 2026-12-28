import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const txs = [
  { orderId: "RE-001", customer: "End User A", game: "Mobile Legends", product: "100 Diamond", margin: "+ Rp 2.000", status: "Sukses" as const, variant: "success" as const },
  { orderId: "RE-002", customer: "End User B", game: "Free Fire", product: "220 Diamond", margin: "+ Rp 3.000", status: "Sukses" as const, variant: "success" as const },
  { orderId: "RE-003", customer: "End User C", game: "PUBG Mobile", product: "325 UC", margin: "+ Rp 5.000", status: "Diproses" as const, variant: "warning" as const },
]

export default function ResellerHistory() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Riwayat Transaksi Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau seluruh transaksi yang Anda proses sebagai reseller.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Pesanan</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Game</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead className="text-right">Margin</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txs.map((t) => (
                    <TableRow key={t.orderId}>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface">{t.orderId}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{t.customer}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{t.game}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{t.product}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-label-md text-success tabular-nums">{t.margin}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={t.variant}>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {t.status}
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
