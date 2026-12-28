import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const admins = [
  { name: "Administrator", email: "admin@topupgame.id", role: "Admin", status: "Aktif" as const },
  { name: "Support Specialist", email: "support@topupgame.id", role: "Admin", status: "Aktif" as const },
  { name: "Finance Officer", email: "finance@topupgame.id", role: "Admin", status: "Nonaktif" as const },
]

export default function OwnerAdminMgmt() {
  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Kelola Akun Admin</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Kelola akun admin, role, dan hak akses admin.
          </p>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Admin</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((a) => (
                    <TableRow key={a.name}>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{a.name}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{a.email}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{a.role}</span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={a.status === "Aktif" ? "success" : "error"}>
                          <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                          {a.status}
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
