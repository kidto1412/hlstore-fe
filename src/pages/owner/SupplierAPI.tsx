import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const apis = [
  { name: "API Mobile Legends", latency: "142ms", success: "99.8%", status: "Terhubung" as const, variant: "success" as const },
  { name: "API Free Fire", latency: "118ms", success: "99.9%", status: "Terhubung" as const, variant: "success" as const },
  { name: "API PUBG Mobile", latency: "310ms", success: "88.2%", status: "Lambat" as const, variant: "warning" as const },
]

export default function OwnerSupplierAPI() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Koneksi API Supplier</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau status dan latensi koneksi ke setiap supplier game.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Status Koneksi API</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Supplier API</TableHead>
                    <TableHead className="text-right">Latensi</TableHead>
                    <TableHead className="text-right">Tingkat Sukses</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {apis.map((api) => (
                    <TableRow key={api.name}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{api.name}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-mono-md text-dark-on-surface-variant">{api.latency}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-mono-md text-dark-on-surface-variant">{api.success}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={api.variant}>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {api.status}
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
