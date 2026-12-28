import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const orders = [
  { orderId: "TOP-001", customer: "Budi S.", game: "Mobile Legends", product: "100 Diamond", payment: "QRIS", status: "Menunggu", variant: "warning" as const },
  { orderId: "TOP-002", customer: "Ani W.", game: "Free Fire", product: "220 Diamond", payment: "Transfer Bank", status: "Diproses", variant: "warning" as const },
  { orderId: "TOP-003", customer: "Candra R.", game: "PUBG Mobile", product: "325 UC", payment: "QRIS", status: "Sukses", variant: "success" as const },
  { orderId: "TOP-004", customer: "Dewi L.", game: "Mobile Legends", product: "Mingguan", payment: "E-Wallet", status: "Gagal", variant: "error" as const },
]

export default function AdminOrderStatus() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Status Pesanan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cek dan update status pesanan secara manual jika diperlukan.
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
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((o) => (
                    <TableRow key={o.orderId}>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface">{o.orderId}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{o.customer}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{o.game}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{o.product}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{o.payment}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={o.variant}>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {o.status}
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
