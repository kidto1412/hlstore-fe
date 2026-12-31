import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Pagination } from "@/components/ui/Pagination"
import { formatRupiah } from "@/lib/utils"
import {
  ownerListResellers,
  ownerUpdateResellerStatus,
  ownerAdjustResellerBalance,
  listUsers,
  manageAdmin,
  listFintarPaymentMethods,
  extractPaginated,
  type PaginationMeta,
} from "@/lib/apiService"

export default function OwnerResellerMgmt() {
  const [resellers, setResellers] = useState<any[]>([])
  const [resellerPage, setResellerPage] = useState(1)
  const [resellerPagination, setResellerPagination] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 1 })
  const [admins, setAdmins] = useState<any[]>([])
  const [candidates, setCandidates] = useState<any[]>([])
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")

  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "ACTIVE" | "INACTIVE">("ALL")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUserId, setSelectedUserId] = useState("")

  // Balance adjustment modal
  const [balanceTarget, setBalanceTarget] = useState<any | null>(null)
  const [balanceMode, setBalanceMode] = useState<"add" | "subtract" | "set">("add")
  const [balanceAmount, setBalanceAmount] = useState("100000")

  // Edit level/role/status modal
  const [editTarget, setEditTarget] = useState<any | null>(null)
  const [editRole, setEditRole] = useState("RESELLER")
  const [editActive, setEditActive] = useState(true)

  const fetchData = (targetPage = resellerPage) => {
    setLoading(true)
    Promise.all([
      ownerListResellers({
        page: targetPage,
        limit: 15,
        search: searchQuery.trim() || undefined,
      }).catch(() => ({ data: { data: [] } })),
      listUsers().catch(() => ({ data: { data: [] } })),
      listFintarPaymentMethods().catch(() => ({ data: { data: [] } })),
    ])
      .then(([resRes, usersRes, payRes]) => {
        const { items: resList, pagination: resMeta } = extractPaginated<any>(resRes.data?.data)
        const userList = Array.isArray(usersRes.data?.data) ? usersRes.data.data : []
        const payRaw: any = payRes.data?.data
        const payList = Array.isArray(payRaw?.data) ? payRaw.data : Array.isArray(payRaw) ? payRaw : []

        setResellers(resList)
        setResellerPagination(resMeta)
        setAdmins(userList.filter((u: any) => u.role === "ADMIN"))
        setCandidates(userList.filter((u: any) => u.role === "CUSTOMER"))
        setPaymentMethods(payList)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData(resellerPage)
  }, [resellerPage, searchQuery])

  const handleApproveReject = async (reseller: any, action: "approve" | "reject") => {
    setSaving(true)
    setFeedback("")
    try {
      await ownerUpdateResellerStatus(reseller.id, { action })
      setFeedback(
        `Pendaftaran reseller ${reseller.user?.name || reseller.id} berhasil ${action === "approve" ? "disetujui" : "ditolak"}.`,
      )
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui status reseller")
    } finally {
      setSaving(false)
    }
  }

  const openEditModal = (r: any) => {
    setEditTarget(r)
    setEditRole(r.user?.role || "RESELLER")
    setEditActive(Boolean(r.isActive))
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return
    setSaving(true)
    setFeedback("")
    try {
      await ownerUpdateResellerStatus(editTarget.id, {
        role: editRole,
        isActive: editActive,
      })
      setFeedback(`Level/status reseller ${editTarget.user?.name || ""} berhasil diperbarui.`)
      setEditTarget(null)
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui reseller")
    } finally {
      setSaving(false)
    }
  }

  const openBalanceModal = (r: any) => {
    setBalanceTarget(r)
    setBalanceMode("add")
    setBalanceAmount("100000")
  }

  const handleAdjustBalance = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!balanceTarget) return
    const amount = Number(balanceAmount)
    if (!Number.isFinite(amount) || amount < 0) return
    setSaving(true)
    setFeedback("")
    try {
      await ownerAdjustResellerBalance(balanceTarget.id, {
        mode: balanceMode,
        amount,
      })
      setFeedback(
        `Saldo reseller ${balanceTarget.user?.name || ""} berhasil disesuaikan (${balanceMode} ${formatRupiah(amount)}).`,
      )
      setBalanceTarget(null)
      fetchData()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal menyesuaikan saldo reseller")
    } finally {
      setSaving(false)
    }
  }

  const handlePromoteAdmin = async () => {
    if (!selectedUserId) return
    await manageAdmin(selectedUserId, { action: "create" })
    setSelectedUserId("")
    setFeedback("User berhasil dijadikan Admin.")
    fetchData()
  }

  const handleRevokeAdmin = async (userId: string) => {
    await manageAdmin(userId, { action: "deactivate" })
    setFeedback("Akses Admin dinonaktifkan.")
    fetchData()
  }

  const filteredResellers = resellers.filter((r) => {
    const isPending = !r.approvedAt && r.isActive
    const isApproved = Boolean(r.approvedAt) && r.isActive
    const isInactive = !r.isActive

    if (statusFilter === "PENDING" && !isPending) return false
    if (statusFilter === "ACTIVE" && !isApproved) return false
    if (statusFilter === "INACTIVE" && !isInactive) return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [r.user?.name, r.user?.email, r.user?.phone].filter(Boolean).join(" ").toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Kelola Reseller, Akun Admin &amp; Metode Pembayaran
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Approve/tolak pendaftaran reseller, edit level/status, dan sesuaikan saldo deposit reseller.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => fetchData(resellerPage)}>
          Muat Ulang
        </Button>
      </header>

      {feedback && (
        <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Daftar Reseller */}
        <section className="lg:col-span-8 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              Kelola Reseller ({filteredResellers.length})
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "ALL", label: "Semua" },
                  { id: "PENDING", label: "Menunggu Approval" },
                  { id: "ACTIVE", label: "Aktif" },
                  { id: "INACTIVE", label: "Nonaktif / Ditolak" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={
                    statusFilter === tab.id
                      ? "px-2.5 py-1 rounded-full bg-electric text-on-electric font-body text-label-sm"
                      : "px-2.5 py-1 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-sm"
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, email, atau no. HP reseller..."
          />

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Toko / Nama Reseller</TableHead>
                  <TableHead>Level / Role</TableHead>
                  <TableHead className="text-right">Saldo Deposit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                  </TableRow>
                ) : filteredResellers.length === 0 ? (
                  <TableRow>
                    <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada reseller yang cocok.</td>
                  </TableRow>
                ) : (
                  filteredResellers.map((r) => {
                    const isPending = !r.approvedAt && r.isActive
                    const badgeLabel = !r.isActive
                      ? "Nonaktif"
                      : isPending
                        ? "Menunggu Approval"
                        : "Aktif"
                    const badgeVariant = !r.isActive
                      ? "error"
                      : isPending
                        ? "warning"
                        : "success"
                    return (
                      <TableRow key={r.id}>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-body text-body-md text-dark-on-surface">{r.user?.name || "-"}</span>
                            <span className="font-body text-body-sm text-dark-on-surface-variant">{r.user?.email}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{r.user?.role || "RESELLER"}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                            {formatRupiah(r.balance || 0)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={badgeVariant}>{badgeLabel}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                            {isPending && (
                              <>
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={saving}
                                  onClick={() => handleApproveReject(r, "approve")}
                                >
                                  Approve
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={saving}
                                  onClick={() => handleApproveReject(r, "reject")}
                                >
                                  Tolak
                                </Button>
                              </>
                            )}
                            <Button type="button" size="sm" variant="secondary" onClick={() => openEditModal(r)}>
                              Edit
                            </Button>
                            <Button type="button" size="sm" variant="secondary" onClick={() => openBalanceModal(r)}>
                              Saldo
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </table>
          </div>
          <Pagination pagination={resellerPagination} onPageChange={(p) => setResellerPage(p)} className="mt-2" />
        </section>

        {/* Akun Admin */}
        <section className="lg:col-span-4 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-dark-on-surface">Akun Admin ({admins.length})</h2>
          {candidates.length > 0 && (
            <div className="flex gap-2">
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="flex-1 px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
              >
                <option value="">Pilih customer untuk dijadikan Admin...</option>
                {candidates.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
              <Button type="button" size="sm" onClick={handlePromoteAdmin} disabled={!selectedUserId}>
                Jadikan Admin
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-gutter-sm">
            {admins.map((a) => (
              <div
                key={a.id}
                className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2"
              >
                <div className="flex flex-col">
                  <span className="font-body text-body-md text-dark-on-surface">{a.name}</span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">{a.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={a.isActive ? "success" : "error"}>{a.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  <Button type="button" size="sm" variant="secondary" onClick={() => handleRevokeAdmin(a.id)}>
                    Cabut
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Ringkasan Metode Pembayaran Fintar */}
      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">
          Kanal Pembayaran Aktif (Fintar: {paymentMethods.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {paymentMethods.map((m) => (
            <div
              key={m.code}
              className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2"
            >
              <div className="flex flex-col">
                <span className="font-body text-label-lg text-dark-on-surface">{m.name || m.code}</span>
                <span className="font-mono text-body-sm text-dark-on-surface-variant">{m.code} • {m.type}</span>
              </div>
              <Badge variant="success">Aktif</Badge>
            </div>
          ))}
        </div>
      </section>

      {/* Modal Edit Level / Status Reseller */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Edit Level &amp; Status Reseller</h2>
            <p className="text-body-sm text-dark-on-surface-variant">
              {editTarget.user?.name} ({editTarget.user?.email})
            </p>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Level / Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  <option value="RESELLER">RESELLER</option>
                  <option value="CUSTOMER">CUSTOMER (Reguler)</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-body-sm text-dark-on-surface">
                <input
                  type="checkbox"
                  checked={editActive}
                  onChange={(e) => setEditActive(e.target.checked)}
                />
                Akun Reseller Aktif
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditTarget(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Cek / Sesuaikan Saldo Reseller */}
      {balanceTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form
            onSubmit={handleAdjustBalance}
            className="w-full max-w-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h2 className="font-headline text-title-lg text-dark-on-surface">Sesuaikan Saldo Reseller</h2>
            <div className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant text-body-sm">
              <div className="text-dark-on-surface font-semibold">{balanceTarget.user?.name}</div>
              <div className="text-dark-on-surface-variant">
                Saldo saat ini: <span className="font-mono text-dark-primary">{formatRupiah(balanceTarget.balance || 0)}</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Mode Penyesuaian</label>
                <select
                  value={balanceMode}
                  onChange={(e) => setBalanceMode(e.target.value as any)}
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                >
                  <option value="add">Tambah Saldo (+)</option>
                  <option value="subtract">Kurangi Saldo (-)</option>
                  <option value="set">Set Saldo Manual (=)</option>
                </select>
              </div>
              <div>
                <label className="block text-label-sm text-dark-on-surface-variant mb-1">Nominal (Rp)</label>
                <Input
                  required
                  type="number"
                  min={0}
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                />
              </div>
            </div>

            {Array.isArray(balanceTarget.resellerDeposits) && balanceTarget.resellerDeposits.length > 0 && (
              <div className="border-t border-dark-outline-variant pt-3">
                <p className="text-label-sm text-dark-on-surface-variant mb-1.5">Riwayat Deposit Terakhir</p>
                <div className="flex flex-col gap-1 max-h-28 overflow-y-auto text-body-sm">
                  {balanceTarget.resellerDeposits.map((d: any) => (
                    <div key={d.id} className="flex justify-between">
                      <span className="text-dark-on-surface-variant">
                        {new Date(d.createdAt).toLocaleDateString("id-ID")} • {d.status}
                      </span>
                      <span className="font-mono text-dark-on-surface">
                        {d.amount >= 0 ? `+${formatRupiah(d.amount)}` : formatRupiah(d.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setBalanceTarget(null)}>
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan Saldo"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
