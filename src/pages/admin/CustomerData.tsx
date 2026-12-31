import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/Pagination"
import {
  listAdminCustomers,
  adminUpdateCustomer,
  extractPaginated,
  type PaginationMeta,
} from "@/lib/apiService"

export default function AdminCustomerData() {
  const [customers, setCustomers] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL")
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null)
  const [editForm, setEditForm] = useState({ name: "", phone: "", isActive: true })
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")

  const fetchCustomers = (targetPage = page) => {
    setLoading(true)
    listAdminCustomers({
      page: targetPage,
      limit: 20,
      search: searchQuery.trim() || undefined,
      isActive: statusFilter === "ACTIVE" ? "true" : statusFilter === "INACTIVE" ? "false" : undefined,
    })
      .then((res) => {
        const { items, pagination: meta } = extractPaginated<any>(res.data?.data)
        setCustomers(items)
        setPagination(meta)
      })
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchCustomers(page)
  }, [page, searchQuery, statusFilter])

  const openEdit = (c: any) => {
    setEditingCustomer(c)
    setEditForm({
      name: c.name || "",
      phone: c.phone || "",
      isActive: Boolean(c.isActive),
    })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingCustomer) return
    setSaving(true)
    setFeedback("")
    try {
      await adminUpdateCustomer(editingCustomer.id, editForm)
      setFeedback(`Data pelanggan ${editForm.name} berhasil diperbarui.`)
      setEditingCustomer(null)
      fetchCustomers()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui data pelanggan")
    } finally {
      setSaving(false)
    }
  }

  const filteredCustomers = customers.filter((c) => {
    if (statusFilter === "ACTIVE" && !c.isActive) return false
    if (statusFilter === "INACTIVE" && c.isActive) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [c.name, c.email, c.phone].filter(Boolean).join(" ").toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Data Pelanggan</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cari, lihat, dan edit data dasar pelanggan sesuai izin (akun Owner/Admin terlindungi).
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => fetchCustomers(page)}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

      <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari nama, email, atau no. HP pelanggan..."
          className="md:col-span-2 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        />
        <select
          aria-label="Filter status pelanggan"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
        >
          <option value="ALL">Semua Status ({customers.length})</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Nonaktif</option>
        </select>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">
          Pelanggan Terdaftar ({filteredCustomers.length})
        </h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>No. HP / WA</TableHead>
                <TableHead>Terdaftar</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat data pelanggan...</td>
                </TableRow>
              ) : filteredCustomers.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Tidak ada pelanggan yang cocok.</td>
                </TableRow>
              ) : (
                filteredCustomers.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{c.name}</span></TableCell>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{c.email}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{c.phone || "-"}</span></TableCell>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(c.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                    <TableCell>
                      <Badge variant={c.isActive ? "success" : "error"}>{c.isActive ? "Aktif" : "Nonaktif"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(c)}>
                        Lihat / Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
        <div className="p-4">
          <Pagination pagination={pagination} onPageChange={(p) => setPage(p)} />
        </div>
      </section>

      {editingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Detail &amp; Edit Pelanggan</h2>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Email (Read-only)</label>
                <Input disabled value={editingCustomer.email} />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nama</label>
                <Input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">No. HP / WA</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  placeholder="0812..."
                />
              </div>
              <label className="flex items-center gap-2 text-body-sm text-dark-on-surface">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                />
                Akun Aktif
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditingCustomer(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
