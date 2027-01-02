import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import { tokovoucherMember, tokovoucherDeposit } from "@/lib/apiService"

interface TokovoucherMemberData {
  nama?: string
  member_code?: string
  saldo?: number
}

interface DepositTicket {
  status?: string
  metode?: string
  pay?: string
  pay_name?: string
  nominal?: number
  total_transfer?: number
  kode_unik?: number
  biaya_admin?: number
  created?: string
  expired_at?: string
}

const DEPOSIT_METHODS = [
  { kode: "qris", label: "QRIS All Payment", desc: "Scan QRIS instan" },
  { kode: "bca", label: "Bank BCA", desc: "Transfer Bank BCA + kode unik" },
  { kode: "bri", label: "Bank BRI", desc: "Transfer Bank BRI + kode unik" },
  { kode: "bni", label: "Bank BNI", desc: "Transfer Bank BNI + kode unik" },
  { kode: "mandiri", label: "Bank Mandiri", desc: "Transfer Bank Mandiri + kode unik" },
]

const NOMINAL_PRESETS = [100000, 250000, 500000, 1000000, 2500000, 5000000]

export default function OwnerSupplierBalance() {
  const [member, setMember] = useState<TokovoucherMemberData | null>(null)
  const [loadingMember, setLoadingMember] = useState(true)
  const [memberError, setMemberError] = useState("")

  const [nominal, setNominal] = useState("500000")
  const [kode, setKode] = useState("qris")
  const [customKode, setCustomKode] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [depositError, setDepositError] = useState("")
  const [ticket, setTicket] = useState<DepositTicket | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const loadMember = async () => {
    setLoadingMember(true)
    setMemberError("")
    try {
      const res = await tokovoucherMember()
      const raw: any = res.data?.data ?? res.data
      const payload = raw?.data ?? raw
      if (raw?.status === 0) {
        setMemberError(raw?.error_msg || raw?.message || "Gagal memuat saldo Tokovoucher")
        setMember(null)
      } else {
        setMember({
          nama: payload?.nama || payload?.name,
          member_code: payload?.member_code,
          saldo: Number(payload?.saldo ?? 0),
        })
      }
    } catch (err: any) {
      setMemberError(err.response?.data?.message || err.message || "Gagal terhubung ke API Tokovoucher")
      setMember(null)
    } finally {
      setLoadingMember(false)
    }
  }

  useEffect(() => {
    loadMember()
  }, [])

  const effectiveKode = kode === "__custom__" ? customKode.trim() : kode

  const handleCreateDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setDepositError("")

    const cleanNominal = Math.floor(Number(nominal))
    if (!Number.isFinite(cleanNominal) || cleanNominal < 10000) {
      setDepositError("Minimal deposit Tokovoucher adalah Rp 10.000")
      return
    }
    if (!effectiveKode) {
      setDepositError("Pilih atau isi kode metode pembayaran Tokovoucher")
      return
    }

    setSubmitting(true)
    try {
      const res = await tokovoucherDeposit({ nominal: cleanNominal, kode: effectiveKode })
      const raw: any = res.data?.data ?? res.data
      const data: DepositTicket = raw?.data ?? raw
      setTicket(data)
    } catch (err: any) {
      setDepositError(
        err.response?.data?.message ||
          err.message ||
          "Gagal membuat tiket deposit Tokovoucher",
      )
    } finally {
      setSubmitting(false)
    }
  }

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value)
    setCopiedField(key)
    window.setTimeout(() => setCopiedField(null), 1500)
  }

  const saldo = Number(member?.saldo ?? 0)
  const saldoStatus =
    memberError
      ? { label: "Error Koneksi", variant: "error" as const }
      : saldo >= 1000000
        ? { label: "Aman", variant: "success" as const }
        : saldo >= 200000
          ? { label: "Rendah", variant: "warning" as const }
          : { label: "Kritis", variant: "error" as const }

  const isQrUrl = Boolean(ticket?.pay && /^https?:\/\//i.test(ticket.pay))

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Saldo &amp; Deposit Supplier (Tokovoucher)
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Pantau saldo akun Tokovoucher secara real-time dan buat tiket deposit langsung dari Panel Owner.
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={loadMember} disabled={loadingMember}>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">refresh</span>
          {loadingMember ? "Memuat..." : "Refresh Saldo"}
        </Button>
      </header>

      {memberError && (
        <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-md text-body-sm">
          {memberError}
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Saldo Tokovoucher</h2>
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
              account_balance_wallet
            </span>
          </header>
          <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">
            {loadingMember ? "Memuat..." : formatRupiah(saldo)}
          </p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            {member?.nama ? `Akun: ${member.nama}` : "Saldo aktif untuk eksekusi top-up"}
          </span>
        </CardElevated>

        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Status Supplier</h2>
            <Badge variant={saldoStatus.variant}>{saldoStatus.label}</Badge>
          </header>
          <p className="font-headline text-title-lg text-dark-on-surface">Tokovoucher</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            {member?.member_code ? `Member Code: ${member.member_code}` : "API v1 Terintegrasi"}
          </span>
        </CardElevated>

        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Alur Isi Saldo</h2>
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
              payments
            </span>
          </header>
          <p className="font-body text-body-md text-dark-on-surface font-medium">
            Buat Tiket → Bayar ke Tokovoucher
          </p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            Transfer sesuai total tagihan / scan QRIS, lalu klik Refresh Saldo.
          </span>
        </CardElevated>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Form Buat Tiket Deposit */}
        <section className="lg:col-span-6 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-dark-on-surface">Buat Tiket Deposit Supplier</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Memanggil endpoint resmi <code className="font-mono text-xs">/v1/deposit</code> Tokovoucher.
            </p>
          </div>

          {depositError && (
            <div className="rounded-md border border-error bg-error-container text-on-error-container p-3 text-body-sm">
              {depositError}
            </div>
          )}

          <form onSubmit={handleCreateDeposit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label className="font-body text-label-md text-dark-on-surface">Nominal Deposit (Rp)</label>
              <input
                type="number"
                min={10000}
                step={1000}
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-body-md"
                placeholder="Minimal 10000"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {NOMINAL_PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setNominal(String(p))}
                    className={`px-2.5 py-1 rounded text-xs font-mono border transition-colors ${
                      Number(nominal) === p
                        ? "border-electric bg-electric/15 text-dark-primary"
                        : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-electric/60"
                    }`}
                  >
                    {formatRupiah(p)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-body text-label-md text-dark-on-surface">Metode Pembayaran Tokovoucher</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DEPOSIT_METHODS.map((m) => (
                  <button
                    key={m.kode}
                    type="button"
                    onClick={() => setKode(m.kode)}
                    className={`p-3 rounded-md border text-left transition-colors ${
                      kode === m.kode
                        ? "border-electric bg-dark-surface-container-low text-dark-primary"
                        : "border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container-low"
                    }`}
                  >
                    <div className="font-body text-sm font-semibold">{m.label}</div>
                    <div className="font-body text-xs text-dark-on-surface-variant">{m.desc}</div>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setKode("__custom__")}
                  className={`p-3 rounded-md border text-left transition-colors ${
                    kode === "__custom__"
                      ? "border-electric bg-dark-surface-container-low text-dark-primary"
                      : "border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container-low"
                  }`}
                >
                  <div className="font-body text-sm font-semibold">Kode Lainnya</div>
                  <div className="font-body text-xs text-dark-on-surface-variant">Input kode channel manual</div>
                </button>
              </div>

              {kode === "__custom__" && (
                <input
                  type="text"
                  value={customKode}
                  onChange={(e) => setCustomKode(e.target.value)}
                  placeholder="Contoh: qris, bca, bri, bni, mandiri, va_bni"
                  className="mt-1 w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-body-sm"
                />
              )}
            </div>

            <Button type="submit" disabled={submitting} className="w-full py-2.5 font-semibold">
              {submitting ? "Membuat Tiket Deposit..." : "Buat Tiket Deposit"}
            </Button>
          </form>
        </section>

        {/* Hasil Tiket Deposit */}
        <section className="lg:col-span-6 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-dark-on-surface">Tiket Pembayaran Supplier</h2>
            {ticket?.status && <Badge variant="success">{ticket.status}</Badge>}
          </div>

          {!ticket ? (
            <div className="py-12 text-center border border-dashed border-dark-outline-variant rounded-md bg-dark-surface-container-low px-4">
              <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-2" aria-hidden="true">
                receipt_long
              </span>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Belum ada tiket deposit aktif. Isi nominal dan pilih metode di sebelah kiri untuk membuat tiket.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant space-y-2 text-body-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-dark-on-surface-variant">Metode</span>
                  <span className="font-semibold text-dark-on-surface">{ticket.metode || effectiveKode}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-dark-on-surface-variant">Nominal Deposit</span>
                  <span className="font-mono text-dark-on-surface tabular-nums">
                    {formatRupiah(Number(ticket.nominal ?? 0))}
                  </span>
                </div>
                {Number(ticket.kode_unik || 0) > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-dark-on-surface-variant">Kode Unik</span>
                    <span className="font-mono text-dark-primary tabular-nums">
                      +{formatRupiah(Number(ticket.kode_unik))}
                    </span>
                  </div>
                )}
                {Number(ticket.biaya_admin || 0) > 0 && (
                  <div className="flex justify-between gap-2">
                    <span className="text-dark-on-surface-variant">Biaya Admin</span>
                    <span className="font-mono text-dark-on-surface tabular-nums">
                      {formatRupiah(Number(ticket.biaya_admin))}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center gap-2 pt-2 border-t border-dark-outline-variant">
                  <span className="font-semibold text-dark-on-surface">Total Harus Dibayar</span>
                  <div className="flex items-center gap-2">
                    <span className="font-headline text-title-md text-dark-primary tabular-nums">
                      {formatRupiah(Number(ticket.total_transfer ?? ticket.nominal ?? 0))}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        copyText("total", String(ticket.total_transfer ?? ticket.nominal ?? 0))
                      }
                    >
                      {copiedField === "total" ? "Tersalin" : "Salin"}
                    </Button>
                  </div>
                </div>
              </div>

              {isQrUrl && ticket.pay && (
                <div className="flex flex-col items-center gap-2 p-4 rounded-md bg-dark-surface-container-low border border-dark-outline-variant">
                  <img
                    src={ticket.pay}
                    alt="QRIS Deposit Tokovoucher"
                    className="w-52 h-52 rounded bg-white p-2 object-contain"
                  />
                  <span className="text-xs text-dark-on-surface-variant text-center">
                    Scan QRIS di atas dengan e-wallet / mobile banking sesuai nominal tepat.
                  </span>
                </div>
              )}

              {!isQrUrl && ticket.pay && (
                <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-dark-on-surface-variant">
                      Nomor Rekening / Virtual Account Tujuan
                    </div>
                    <div className="font-mono text-title-md text-dark-on-surface break-all">
                      {ticket.pay}
                    </div>
                    {ticket.pay_name && (
                      <div className="text-xs text-dark-on-surface-variant">
                        a.n. {ticket.pay_name}
                      </div>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => copyText("pay", ticket.pay || "")}
                  >
                    {copiedField === "pay" ? "Tersalin" : "Salin"}
                  </Button>
                </div>
              )}

              {ticket.expired_at && (
                <p className="text-xs text-dark-on-surface-variant">
                  Berlaku hingga: <span className="font-mono text-dark-on-surface">{ticket.expired_at}</span>
                </p>
              )}

              <Button type="button" variant="secondary" onClick={loadMember} disabled={loadingMember}>
                {loadingMember ? "Mengecek..." : "Sudah Bayar? Refresh Saldo Tokovoucher"}
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
