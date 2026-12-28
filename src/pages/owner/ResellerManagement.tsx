import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import {
  listResellers,
  listUsers,
  depositReseller,
  manageAdmin,
  listFintarPaymentMethods,
} from "@/lib/apiService"

export default function OwnerResellerMgmt() {
  const [resellers, setResellers] = useState<any[]>([])
  const [admins, setAdmins] = useState<any[]>([])
  const [candidates, setCandidates] = useState<any[]>([])
  const [paymentMethods, setPaymentMethods] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState("")

  const [depositTarget, setDepositTarget] = useState<string | null>(null)
  const [depositAmount, setDepositAmount] = useState("100000")
  const [selectedUserId, setSelectedUserId] = useState("")

  const fetchData = () => {
    setLoading(true)
    Promise.all([
      listResellers().catch(() => ({ data: { data: [] } })),
      listUsers().catch(() => ({ data: { data: [] } })),
      listFintarPaymentMethods().catch(() => ({ data: { data: [] } })),
    ])
      .then(([resRes, usersRes, payRes]) => {
        const resList = Array.isArray(resRes.data?.data) ? resRes.data.data : []
        const userList = Array.isArray(usersRes.data?.data) ? usersRes.data.data : []
        const payRaw: any = payRes.data?.data
        const payList = Array.isArray(payRaw?.data) ? payRaw.data : Array.isArray(payRaw) ? payRaw : []

        setResellers(resList)
        setAdmins(userList.filter((u: any) => u.role === "ADMIN"))
        setCandidates(userList.filter((u: any) => u.role === "CUSTOMER"))
        setPaymentMethods(payList)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleDeposit = async (resellerId: string) => {
    const amount = Number(depositAmount)
    if (!Number.isFinite(amount) || amount <= 0) return
    await depositReseller(resellerId, { amount })
    setDepositTarget(null)
    setFeedback(`Berhasil deposit ${formatRupiah(amount)} ke saldo reseller.`)
    fetchData()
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

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Kelola Reseller, Akun Admin &amp; Metode Pembayaran
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Data real dari PostgreSQL &amp; Fintar Payment Gateway.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchData}>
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
        <section className="lg:col-span-7 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Kelola Reseller</h2>
            <span className="font-body text-label-md text-dark-primary">{resellers.length} Reseller</span>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Toko / Nama Reseller</TableHead>
                  <TableHead className="text-right">Saldo Deposit</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                  </TableRow>
                ) : resellers.length === 0 ? (
                  <TableRow>
                    <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada reseller terdaftar.</td>
                  </TableRow>
                ) : (
                  resellers.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{r.user?.name || "-"}</span>
                          <span className="font-body text-body-sm text-dark-on-surface-variant">{r.user?.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                          {formatRupiah(r.balance || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={r.isActive ? "success" : "error"}>
                          {r.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {depositTarget === r.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <input
                              type="number"
                              value={depositAmount}
                              onChange={(e) => setDepositAmount(e.target.value)}
                              className="w-28 px-2 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm font-mono"
                            />
                            <Button type="button" size="sm" onClick={() => handleDeposit(r.id)}>
                              Simpan
                            </Button>
                          </div>
                        ) : (
                          <Button type="button" size="sm" variant="secondary" onClick={() => setDepositTarget(r.id)}>
                            + Deposit
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </table>
          </div>
        </section>

        {/* Akun Admin */}
        <section className="lg:col-span-5 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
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
    </div>
  )
}
