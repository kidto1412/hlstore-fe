import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  ownerListAdmins,
  ownerCreateAdmin,
  ownerUpdateAdmin,
  ownerResetAdminPassword,
} from "@/lib/apiService"

interface AdminUser {
  id: string
  name: string
  email: string
  phone?: string | null
  role: string
  isActive: boolean
}

export default function OwnerAdminMgmt() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState("")
  const [saving, setSaving] = useState(false)

  // Create modal
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "ADMIN",
  })

  // Edit modal
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null)
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "ADMIN",
    isActive: true,
  })

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null)
  const [newPassword, setNewPassword] = useState("")

  const fetchAdmins = () => {
    setLoading(true)
    ownerListAdmins()
      .then((res) => setAdmins(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setAdmins([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchAdmins()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setFeedback("")
    try {
      await ownerCreateAdmin(createForm)
      setFeedback(`Akun admin ${createForm.name} berhasil dibuat.`)
      setShowCreate(false)
      setCreateForm({ name: "", email: "", phone: "", password: "", role: "ADMIN" })
      fetchAdmins()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal membuat akun admin")
    } finally {
      setSaving(false)
    }
  }

  const openEdit = (admin: AdminUser) => {
    setEditingAdmin(admin)
    setEditForm({
      name: admin.name,
      email: admin.email,
      phone: admin.phone || "",
      role: admin.role,
      isActive: admin.isActive,
    })
  }

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingAdmin) return
    setSaving(true)
    setFeedback("")
    try {
      await ownerUpdateAdmin(editingAdmin.id, editForm)
      setFeedback(`Data & role akun ${editForm.name} berhasil diperbarui.`)
      setEditingAdmin(null)
      fetchAdmins()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui akun admin")
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (admin: AdminUser) => {
    setSaving(true)
    setFeedback("")
    try {
      await ownerUpdateAdmin(admin.id, { isActive: !admin.isActive })
      setFeedback(
        `Akun ${admin.name} berhasil ${admin.isActive ? "dinonaktifkan" : "diaktifkan kembali"}.`,
      )
      fetchAdmins()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal mengubah status akun")
    } finally {
      setSaving(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetTarget) return
    setSaving(true)
    setFeedback("")
    try {
      await ownerResetAdminPassword(resetTarget.id, newPassword)
      setFeedback(`Password akun ${resetTarget.name} berhasil direset.`)
      setResetTarget(null)
      setNewPassword("")
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal reset password")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-title-lg text-dark-on-surface">Kelola Akun Admin</h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Buat akun admin baru, edit role/hak akses, reset password, dan aktif/nonaktifkan akun.
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <Button type="button" variant="secondary" size="sm" onClick={fetchAdmins}>
              Muat Ulang
            </Button>
            <Button type="button" size="sm" onClick={() => setShowCreate(true)}>
              + Buat Akun Admin
            </Button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {feedback && (
            <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
              {feedback}
            </div>
          )}

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Admin</h2>
            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>No. HP</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Memuat daftar admin...
                      </td>
                    </TableRow>
                  ) : admins.length === 0 ? (
                    <TableRow>
                      <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Belum ada akun admin. Klik "+ Buat Akun Admin" untuk menambahkan.
                      </td>
                    </TableRow>
                  ) : (
                    admins.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell>
                          <span className="font-body text-body-md text-dark-on-surface">{a.name}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-body text-body-md text-dark-on-surface">{a.email}</span>
                        </TableCell>
                        <TableCell>
                          <span className="font-mono text-body-sm text-dark-on-surface-variant">{a.phone || "—"}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{a.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={a.isActive ? "success" : "error"}>
                            {a.isActive ? "Aktif" : "Nonaktif"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            <Button type="button" variant="secondary" size="sm" onClick={() => openEdit(a)}>
                              Edit / Role
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setResetTarget(a)
                                setNewPassword("")
                              }}
                            >
                              Reset Password
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={saving}
                              onClick={() => handleToggleActive(a)}
                            >
                              {a.isActive ? "Nonaktifkan" : "Aktifkan"}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Modal Buat Akun Admin */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Buat Akun Admin Baru</h2>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nama</label>
                <Input
                  required
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  placeholder="Contoh: Admin Operasional"
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Email</label>
                <Input
                  required
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  placeholder="admin@hlstore.biz.id"
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">No. HP (Opsional)</label>
                <Input
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  placeholder="0812..."
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Role / Hak Akses</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="OWNER">OWNER</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Password (min 6 karakter)</label>
                <Input
                  required
                  minLength={6}
                  type="password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowCreate(false)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Buat Akun"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Edit Akun & Role */}
      {editingAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleEdit}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Edit Akun &amp; Role</h2>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nama</label>
                <Input
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Email</label>
                <Input
                  required
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">No. HP</label>
                <Input
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Role / Hak Akses</label>
                <select
                  value={editForm.role}
                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="OWNER">OWNER</option>
                  <option value="RESELLER">RESELLER</option>
                  <option value="CUSTOMER">CUSTOMER</option>
                </select>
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
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditingAdmin(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Reset Password */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleResetPassword}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Reset Password Admin</h2>
            <p className="text-body-sm text-dark-on-surface-variant">
              Masukkan password baru untuk <strong>{resetTarget.name}</strong> ({resetTarget.email}).
            </p>
            <div>
              <label className="block text-label-sm text-dark-on-surface-variant mb-1">Password Baru (min 6 karakter)</label>
              <Input
                required
                minLength={6}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setResetTarget(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Mereset..." : "Reset Password"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
