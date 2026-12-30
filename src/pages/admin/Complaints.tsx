import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { listAdminTransactions, listComplaints, replyComplaint } from "@/lib/apiService"

interface ComplaintLog {
  id: string
  createdAt: string
  user?: { name?: string; email?: string; phone?: string } | null
  newValues?: {
    orderNumber?: string
    whatsapp?: string
    message?: string
    status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | string
    reply?: string | null
    repliedAt?: string
  } | null
}

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<ComplaintLog[]>([])
  const [txs, setTxs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<"ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED">("ALL")
  const [replyTarget, setReplyTarget] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")

  const fetchComplaints = () => {
    setLoading(true)
    Promise.all([
      listComplaints().catch(() => ({ data: { data: [] } })),
      listAdminTransactions().catch(() => ({ data: { data: [] } })),
    ])
      .then(([compRes, txRes]) => {
        setComplaints(Array.isArray(compRes.data?.data) ? compRes.data.data : [])
        setTxs(Array.isArray(txRes.data?.data) ? txRes.data.data : [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const todayTxs = txs.filter((t) => String(t.createdAt || "").slice(0, 10) === today)
  const todaySuccess = todayTxs.filter((t) => t.status === "SUCCESS").length
  const processingCount = txs.filter((t) => t.status === "PROCESSING").length
  const failedCount = txs.filter((t) => t.status === "FAILED").length

  const openCount = complaints.filter((c) => (c.newValues?.status || "OPEN") === "OPEN").length
  const inProgressCount = complaints.filter((c) => c.newValues?.status === "IN_PROGRESS").length
  const resolvedCount = complaints.filter((c) => c.newValues?.status === "RESOLVED").length

  const kpis = [
    {
      label: "Transaksi Hari Ini",
      icon: "receipt_long",
      iconColor: "text-dark-primary",
      value: `${todayTxs.length} Pesanan`,
      sub: `${todaySuccess} sukses otomatis`,
      subVariant: "text-success",
    },
    {
      label: "Sedang Diproses",
      icon: "hourglass_top",
      iconColor: "text-warning",
      value: `${processingCount} Pesanan`,
      sub: "Menunggu respons supplier",
      subVariant: "text-dark-on-surface-variant",
    },
    {
      label: "Transaksi Gagal",
      icon: "error",
      iconColor: "text-dark-error",
      value: `${failedCount} Pesanan`,
      sub: "Perlu pengecekan Admin",
      subVariant: "text-dark-error",
    },
    {
      label: "Komplain Terbuka",
      icon: "support_agent",
      iconColor: "text-dark-secondary",
      value: `${openCount + inProgressCount} Tiket`,
      sub: `${openCount} baru • ${inProgressCount} ditindaklanjuti`,
      subVariant: "text-dark-on-surface-variant",
    },
  ]

  const visible =
    filterStatus === "ALL"
      ? complaints
      : complaints.filter((c) => (c.newValues?.status || "OPEN") === filterStatus)

  const handleReply = async (id: string, status: "IN_PROGRESS" | "RESOLVED") => {
    const note = replyText.trim() || (status === "RESOLVED" ? "Komplain telah diselesaikan oleh Admin." : "Sedang ditindaklanjuti oleh Admin.")
    setSaving(true)
    setFeedback("")
    try {
      await replyComplaint(id, note, status)
      setReplyTarget(null)
      setReplyText("")
      setFeedback(
        status === "RESOLVED"
          ? "Komplain ditandai Selesai dan ditutup."
          : "Catatan tindak lanjut berhasil disimpan (status: Ditindaklanjuti).",
      )
      fetchComplaints()
    } catch (err: any) {
      setFeedback(err.response?.data?.message || err.message || "Gagal memperbarui tiket komplain")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">
            Transaksi Pelanggan &amp; Penanganan Komplain
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={fetchComplaints}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              Refresh Status
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          {feedback && (
            <div className="rounded-md border border-electric bg-dark-surface-container-low p-3 text-body-sm text-dark-on-surface">
              {feedback}
            </div>
          )}

          {/* 4 KPI Cards */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-stretch">
            {kpis.map((kpi) => (
              <CardElevated key={kpi.label} className="h-full">
                <header className="flex items-center justify-between">
                  <h2 className="font-body text-label-md text-dark-on-surface-variant">{kpi.label}</h2>
                  <span className={`material-symbols-outlined text-title-md ${kpi.iconColor}`} aria-hidden="true">
                    {kpi.icon}
                  </span>
                </header>
                <p className="font-headline text-title-lg text-dark-on-surface tabular-nums">{kpi.value}</p>
                <span className={`font-body text-body-sm ${kpi.subVariant}`}>{kpi.sub}</span>
              </CardElevated>
            ))}
          </section>

          {/* Pengecekan Transaksi & Komplain */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  Antrean Tiket &amp; Komplain Pelanggan
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Terima tiket masuk, beri catatan tindak lanjut, hingga tutup komplain setelah selesai.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setFilterStatus("OPEN")}
                  className={`px-3 py-1.5 rounded-full font-body text-label-md ${
                    filterStatus === "OPEN"
                      ? "bg-electric text-on-electric"
                      : "bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant"
                  }`}
                >
                  Terbuka ({openCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("IN_PROGRESS")}
                  className={`px-3 py-1.5 rounded-full font-body text-label-md ${
                    filterStatus === "IN_PROGRESS"
                      ? "bg-electric text-on-electric"
                      : "bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant"
                  }`}
                >
                  Ditindaklanjuti ({inProgressCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("RESOLVED")}
                  className={`px-3 py-1.5 rounded-full font-body text-label-md ${
                    filterStatus === "RESOLVED"
                      ? "bg-electric text-on-electric"
                      : "bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant"
                  }`}
                >
                  Selesai ({resolvedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterStatus("ALL")}
                  className={`px-3 py-1.5 rounded-full font-body text-label-md ${
                    filterStatus === "ALL"
                      ? "bg-electric text-on-electric"
                      : "bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant"
                  }`}
                >
                  Semua ({complaints.length})
                </button>
              </div>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice</TableHead>
                    <TableHead>Pelanggan / WA</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Detail Komplain &amp; Catatan Tindak Lanjut</TableHead>
                    <TableHead className="text-right w-52">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Memuat komplain...
                      </td>
                    </TableRow>
                  ) : visible.length === 0 ? (
                    <TableRow>
                      <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                        Belum ada tiket komplain.
                      </td>
                    </TableRow>
                  ) : (
                    visible.map((c) => {
                      const val = c.newValues || {}
                      const status = val.status || "OPEN"
                      const statusLabel =
                        status === "RESOLVED"
                          ? "Selesai"
                          : status === "IN_PROGRESS"
                            ? "Ditindaklanjuti"
                            : "Terbuka"
                      const statusVariant =
                        status === "RESOLVED" ? "success" : "warning"
                      return (
                        <TableRow key={c.id}>
                          <TableCell>
                            <span className="font-mono text-mono-md text-dark-on-surface">
                              {val.orderNumber || "-"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-body text-body-md text-dark-on-surface">
                                {c.user?.name || "Tamu"}
                              </span>
                              <span className="font-mono text-mono-md text-dark-on-surface-variant">
                                {val.whatsapp || c.user?.phone || "-"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusVariant}>{statusLabel}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <span className="font-body text-body-sm text-dark-on-surface">
                                {val.message || "-"}
                              </span>
                              {val.reply && (
                                <span className="font-body text-body-sm text-success">
                                  Catatan Admin: {val.reply}
                                </span>
                              )}
                              {replyTarget === c.id && (
                                <div className="flex flex-wrap gap-2 mt-1">
                                  <input
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Tulis catatan tindak lanjut / balasan akhir..."
                                    className="flex-1 min-w-[200px] px-2 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                                  />
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleReply(c.id, "IN_PROGRESS")}
                                    className="px-3 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-label-sm"
                                  >
                                    Tindak Lanjuti
                                  </button>
                                  <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => handleReply(c.id, "RESOLVED")}
                                    className="px-3 py-1 rounded bg-electric text-on-electric text-label-sm"
                                  >
                                    Tutup Selesai
                                  </button>
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setReplyTarget(replyTarget === c.id ? null : c.id)
                                setReplyText(val.reply || "")
                              }}
                              className="px-3 py-1.5 rounded bg-electric text-on-electric font-body text-label-md hover:bg-navy transition-colors duration-state-change ease-state-change"
                            >
                              {status === "RESOLVED" ? "Edit Catatan" : "Tangani Tiket"}
                            </button>
                          </TableCell>
                        </TableRow>
                      )
                    })
                  )}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
