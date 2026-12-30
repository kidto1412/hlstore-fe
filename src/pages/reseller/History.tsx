import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { resellerDashboard } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

interface MutationRow {
  id: string
  createdAt: string
  type: "KREDIT" | "DEBIT"
  reference: string
  description: string
  amount: number
  status: string
}

export default function ResellerHistory() {
  const [balance, setBalance] = useState(0)
  const [txs, setTxs] = useState<any[]>([])
  const [deposits, setDeposits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [activeTab, setActiveTab] = useState<"orders" | "mutations">("orders")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("ALL")
  const [mutationFilter, setMutationFilter] = useState<"ALL" | "KREDIT" | "DEBIT">("ALL")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const fetchHistory = () => {
    setLoading(true)
    resellerDashboard()
      .then((res) => {
        const d: any = res.data?.data || {}
        setBalance(Number(d.balance || 0))
        setTxs(Array.isArray(d.transactions) ? d.transactions : [])
        setDeposits(Array.isArray(d.deposits) ? d.deposits : [])
      })
      .catch(() => {
        setTxs([])
        setDeposits([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  const inDateRange = (isoDate: string) => {
    if (!startDate && !endDate) return true
    const ts = new Date(isoDate).getTime()
    if (Number.isNaN(ts)) return false
    if (startDate && ts < new Date(`${startDate}T00:00:00`).getTime()) return false
    if (endDate && ts > new Date(`${endDate}T23:59:59.999`).getTime()) return false
    return true
  }

  const filteredTxs = txs.filter((t) => {
    if (statusFilter !== "ALL" && t.status !== statusFilter) return false
    if (!inDateRange(t.createdAt)) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = [t.orderNumber, t.game?.name, t.product?.name, t.userGameId]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const mutations: MutationRow[] = [
    ...deposits.map((d) => ({
      id: `dep-${d.id}`,
      createdAt: d.createdAt,
      type: (Number(d.amount) >= 0 ? "KREDIT" : "DEBIT") as "KREDIT" | "DEBIT",
      reference: `DEP-${String(d.id).slice(0, 8).toUpperCase()}`,
      description:
        Number(d.amount) >= 0
          ? "Top-Up / Penambahan Saldo Deposit"
          : "Penyesuaian Pengurangan Saldo",
      amount: Math.abs(Number(d.amount || 0)),
      status: d.status || "SUCCESS",
    })),
    ...txs
      .filter((t) => t.payments?.[0]?.method === "RESELLER_BALANCE")
      .map((t) => ({
        id: `tx-${t.id}`,
        createdAt: t.createdAt,
        type: "DEBIT" as const,
        reference: t.orderNumber,
        description: `Order ${t.product?.name || t.productId} (${t.userGameId})`,
        amount: Number(t.customerPrice || 0),
        status: t.status,
      })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const filteredMutations = mutations.filter((m) => {
    if (mutationFilter !== "ALL" && m.type !== mutationFilter) return false
    if (!inDateRange(m.createdAt)) return false
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const hay = `${m.reference} ${m.description}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  const totalCredit = mutations
    .filter((m) => m.type === "KREDIT" && m.status === "SUCCESS")
    .reduce((s, m) => s + m.amount, 0)
  const totalDebit = mutations
    .filter((m) => m.type === "DEBIT")
    .reduce((s, m) => s + m.amount, 0)

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Riwayat Transaksi &amp; Mutasi Saldo
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau daftar order reseller dan mutasi kredit/debit saldo deposit Anda.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchHistory}>
          Muat Ulang
        </Button>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant">
          <span className="text-label-sm text-dark-on-surface-variant">Saldo Deposit Saat Ini</span>
          <p className="font-headline text-title-lg text-dark-primary tabular-nums mt-1">{formatRupiah(balance)}</p>
        </div>
        <div className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant">
          <span className="text-label-sm text-dark-on-surface-variant">Total Kredit (Masuk)</span>
          <p className="font-headline text-title-lg text-success tabular-nums mt-1">+{formatRupiah(totalCredit)}</p>
        </div>
        <div className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant">
          <span className="text-label-sm text-dark-on-surface-variant">Total Debit (Keluar)</span>
          <p className="font-headline text-title-lg text-dark-on-surface tabular-nums mt-1">-{formatRupiah(totalDebit)}</p>
        </div>
      </section>

      <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={
                activeTab === "orders"
                  ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                  : "px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md"
              }
            >
              Daftar Order ({filteredTxs.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("mutations")}
              className={
                activeTab === "mutations"
                  ? "px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md"
                  : "px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md"
              }
            >
              Mutasi Saldo ({filteredMutations.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter-sm pt-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari invoice, produk, ID tujuan..."
            className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
          />
          {activeTab === "orders" ? (
            <select
              aria-label="Filter status order"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
            >
              <option value="ALL">Semua Status Order</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="PROCESSING">PROCESSING</option>
              <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
              <option value="FAILED">FAILED</option>
              <option value="REFUNDED">REFUNDED</option>
            </select>
          ) : (
            <select
              aria-label="Filter tipe mutasi"
              value={mutationFilter}
              onChange={(e) => setMutationFilter(e.target.value as any)}
              className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
            >
              <option value="ALL">Semua Mutasi</option>
              <option value="KREDIT">Kredit (+)</option>
              <option value="DEBIT">Debit (-)</option>
            </select>
          )}
          <input
            type="date"
            aria-label="Dari tanggal"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
          />
          <input
            type="date"
            aria-label="Sampai tanggal"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
          />
        </div>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="w-full overflow-x-auto">
          {activeTab === "orders" ? (
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Game &amp; Produk</TableHead>
                  <TableHead>ID Tujuan</TableHead>
                  <TableHead className="text-right">Harga Beli</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat riwayat...</td>
                  </TableRow>
                ) : filteredTxs.length === 0 ? (
                  <TableRow>
                    <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada transaksi yang cocok.</td>
                  </TableRow>
                ) : (
                  filteredTxs.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(t.createdAt).toLocaleDateString("id-ID")}</span></TableCell>
                      <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{t.orderNumber}</span></TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{t.product?.name || t.productId}</span>
                          <span className="font-body text-[11px] text-dark-on-surface-variant">{t.game?.name || "-"}</span>
                        </div>
                      </TableCell>
                      <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{t.userGameId}</span></TableCell>
                      <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(t.customerPrice)}</span></TableCell>
                      <TableCell>
                        <Badge variant={t.status === "SUCCESS" ? "success" : t.status === "FAILED" ? "error" : "warning"}>
                          {t.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </table>
          ) : (
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Waktu</TableHead>
                  <TableHead>Referensi</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead className="text-right">Nominal</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat mutasi...</td>
                  </TableRow>
                ) : filteredMutations.length === 0 ? (
                  <TableRow>
                    <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Belum ada mutasi saldo.</td>
                  </TableRow>
                ) : (
                  filteredMutations.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{new Date(m.createdAt).toLocaleString("id-ID")}</span></TableCell>
                      <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{m.reference}</span></TableCell>
                      <TableCell><span className="font-body text-body-md text-dark-on-surface">{m.description}</span></TableCell>
                      <TableCell>
                        <Badge variant={m.type === "KREDIT" ? "success" : "warning"}>{m.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`font-mono text-body-md tabular-nums ${m.type === "KREDIT" ? "text-success" : "text-dark-on-surface"}`}>
                          {m.type === "KREDIT" ? "+" : "-"}{formatRupiah(m.amount)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={m.status === "SUCCESS" ? "success" : m.status === "FAILED" ? "error" : "warning"}>
                          {m.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </table>
          )}
        </div>
      </section>
    </div>
  )
}
