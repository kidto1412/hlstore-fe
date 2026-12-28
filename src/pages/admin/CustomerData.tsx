import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listAdminCustomers } from "@/lib/apiService"

export default function AdminCustomerData() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchCustomers = () => {
    setLoading(true)
    listAdminCustomers()
      .then((res) => setCustomers(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Data Pelanggan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Daftar akun pelanggan terdaftar di sistem HLSTORE.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchCustomers}>
          Muat Ulang
        </Button>
      </header>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Pelanggan Terdaftar ({customers.length})</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>No. HP / WA</TableHead>
                <TableHead>Terdaftar</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat data pelanggan...</td>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada pelanggan terdaftar.</td>
                </TableRow>
              ) : (
                customers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{c.name}</span></TableCell>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{c.email}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{c.phone || "-"}</span></TableCell>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(c.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                    <TableCell>
                      <Badge variant={c.isActive ? "success" : "error"}>{c.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
      </section>
    </div>
  )
}
