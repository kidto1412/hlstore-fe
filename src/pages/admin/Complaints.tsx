import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { listComplaints, replyComplaint } from "@/lib/apiService"

interface ComplaintLog {
  id: string
  createdAt: string
  user?: { name?: string; email?: string; phone?: string } | null
  newValues?: {
    orderNumber?: string
    whatsapp?: string
    message?: string
    status?: string
    reply?: string | null
  } | null
}

const kpis = [
  {
    label: "Transaksi Hari Ini",
    icon: "receipt_long",
    iconColor: "text-dark-primary",
    value: "342 Pesanan",
    sub: "334 sukses otomatis",
    subVariant: "text-success",
  },
  {
    label: "Sedang Diproses",
    icon: "hourglass_top",
    iconColor: "text-warning",
    value: "5 Pesanan",
    sub: "Menunggu respons supplier",
    subVariant: "text-dark-on-surface-variant",
  },
  {
    label: "Transaksi Gagal",
    icon: "error",
    iconColor: "text-dark-error",
    value: "3 Pesanan",
    sub: "Perlu pengecekan Admin",
    subVariant: "text-dark-error",
  },
  {
    label: "Komplain Terbuka",
    icon: "support_agent",
    iconColor: "text-dark-secondary",
    value: "4 Tiket",
    sub: "2 prioritas tinggi",
    subVariant: "text-dark-on-surface-variant",
  },
]

const transactions = [
  {
    invoice: "INV-0034",
    customer: "Bagas Saputra",
    id: "77102933 (1002)",
    product: "MLBB Weekly Pass",
    status: "Gagal" as const,
    variant: "error" as const,
    note: "Timeout API supplier saat verifikasi",
    action: "Proses Ulang",
    actionVariant: "primary" as const,
  },
  {
    invoice: "INV-0040",
    customer: "Siti Rahma",
    id: "2901847712",
    product: "FF 140 Diamonds",
    status: "Diproses" as const,
    variant: "warning" as const,
    note: "Komplain: Diamond belum masuk 3 menit",
    action: "Balas Tiket",
    actionVariant: "secondary" as const,
  },
  {
    invoice: "INV-0041",
    customer: "Rizky Pratama",
    id: "88219044 (2145)",
    product: "MLBB 86 Diamonds",
    status: "Sukses" as const,
    variant: "success" as const,
    note: "Otomatis terverifikasi QRIS",
    action: "Detail",
    actionVariant: "ghost" as const,
  },
]

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<ComplaintLog[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<"ALL" | "OPEN">("ALL")
  const [replyTarget, setReplyTarget] = useState<string | null>(null)
  const [replyText, setReplyText] = useState("")

  const fetchComplaints = () => {
    setLoading(true)
    listComplaints()
      .then((res) => setComplaints(Array.isArray(res.data?.data) ? res.data.data : []))
      .catch(() => setComplaints([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchComplaints()
  }, [])

  const openCount = complaints.filter((c) => (c.newValues?.status || "OPEN") === "OPEN").length
  const visible =
    filterStatus === "OPEN"
      ? complaints.filter((c) => (c.newValues?.status || "OPEN") === "OPEN")
      : complaints

  const handleReply = async (id: string) => {
    if (!replyText.trim()) return
    await replyComplaint(id, replyText.trim())
    setReplyTarget(null)
    setReplyText("")
    fetchComplaints()
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-2">
            <a href="/" className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                  bolt
                </span>
              </span>
              <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
            </a>
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-dark-surface-container text-dark-primary">Admin</span>
          </div>

          <nav aria-label="Menu Admin" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>
              Transaksi &amp; Komplain
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>
              Data Pelanggan
            </a>
            <a href="#" className="px-3 py-2 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low font-body text-label-lg flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">summarize</span>
              Laporan Terbatas
            </a>
          </nav>

          <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-dark-on-surface">
              <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant" aria-hidden="true">
                lock
              </span>
              <span className="font-body text-label-md">Akses Terbatas</span>
            </div>
            <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
              Pengaturan API key, deposit supplier, dan hapus laporan hanya tersedia untuk Owner.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-dark-surface-container text-dark-primary font-headline text-label-lg flex items-center justify-center shrink-0">AD</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Nadia Putri</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Admin Operasional</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">
            Transaksi Pelanggan &amp; Penanganan Komplain
          </h1>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change"
            >
              Refresh Status
            </button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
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
                  Antrean Pengecekan &amp; Transaksi Pelanggan
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Periksa status pesanan, bantu transaksi gagal, dan tindak lanjuti komplain pelanggan.
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setFilterStatus("OPEN")}
                  className={`px-3 py-1.5 rounded-full font-body text-label-md ${
                    filterStatus === "OPEN"
                      ? "bg-electric text-on-electric"
                      : "bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant"
                  }`}
                >
                  Perlu Tindakan ({openCount})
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
                  Semua Komplain ({complaints.length})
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
                    <TableHead>Detail Komplain &amp; Balasan</TableHead>
                    <TableHead className="text-right w-44">Aksi</TableHead>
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
                      const isOpen = (val.status || "OPEN") === "OPEN"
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
                            <Badge variant={isOpen ? "warning" : "success"}>
                              {isOpen ? "Terbuka" : "Selesai"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <span className="font-body text-body-sm text-dark-on-surface">
                                {val.message || "-"}
                              </span>
                              {val.reply && (
                                <span className="font-body text-body-sm text-success">
                                  Balasan: {val.reply}
                                </span>
                              )}
                              {replyTarget === c.id && (
                                <div className="flex gap-2 mt-1">
                                  <input
                                    type="text"
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Tulis balasan Admin..."
                                    className="flex-1 px-2 py-1 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleReply(c.id)}
                                    className="px-3 py-1 rounded bg-electric text-on-electric text-label-sm"
                                  >
                                    Kirim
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
                                setReplyText("")
                              }}
                              className="px-3 py-1.5 rounded bg-electric text-on-electric font-body text-label-md hover:bg-navy transition-colors duration-state-change ease-state-change"
                            >
                              {isOpen ? "Balas Tiket" : "Edit Balasan"}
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
