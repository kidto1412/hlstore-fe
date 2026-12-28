import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const txs = [
  { invoice: "INV-0041", customer: "Bagas Saputra", id: "77102933 (1002)", product: "MLBB Weekly Pass", status: "Gagal" as const, variant: "error" as const },
  { invoice: "INV-0040", customer: "Siti Rahma", id: "2901847712", product: "FF 140 Diamonds", status: "Diproses" as const, variant: "warning" as const },
  { invoice: "INV-0041", customer: "Rizky Pratama", id: "88219044 (2145)", product: "MLBB 86 Diamonds", status: "Sukses" as const, variant: "success" as const },
]

export default function AdminTransactions() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Transaksi Pelanggan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Lihat semua pesanan masuk dari pelanggan.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Pesanan Masuk</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Pelanggan &amp; ID</TableHead>
                    <TableHead>Produk</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txs.map((t) => (
                    <TableRow key={t.invoice}>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface">{t.invoice}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{t.customer}</span>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{t.id}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{t.product}</span>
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
