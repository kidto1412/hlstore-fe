import { useEffect, useState } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import {
  resellerDashboard,
  createResellerSelfDeposit,
  syncResellerSelfDeposit,
} from "@/lib/apiService"

const NOMINAL_PRESETS = [50000, 100000, 250000, 500000]

const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS", icon: "qr_code" },
  { id: "va_bri", label: "BRI VA", icon: "account_balance" },
  { id: "va_mandiri", label: "Mandiri VA", icon: "account_balance" },
]

export default function ResellerDeposit() {
  const [balance, setBalance] = useState(0)
  const [deposits, setDeposits] = useState<any[]>([])
  const [amount, setAmount] = useState("100000")
  const [paymentMethod, setPaymentMethod] = useState("qris")
  const [submitting, setSubmitting] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState("")
  const [ticket, setTicket] = useState<{
    depositId: string
    amount: number
    qrString?: string
    paymentCode?: string
    checkoutUrl?: string
    status: string
  } | null>(null)

  const loadData = () => {
    resellerDashboard()
      .then((res) => {
        const d: any = res.data?.data || {}
        setBalance(Number(d.balance || 0))
        setDeposits(Array.isArray(d.deposits) ? d.deposits : [])
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError("")
    const clean = Math.floor(Number(amount))
    if (!Number.isFinite(clean) || clean < 10000) {
      setError("Minimal deposit adalah Rp 10.000")
      return
    }
    setSubmitting(true)
    try {
      const res = await createResellerSelfDeposit({ amount: clean, paymentMethod })
      const data: any = res.data?.data || {}
      const pg = data.paymentGateway
      setTicket({
        depositId: data.deposit?.id,
        amount: clean,
        qrString: pg?.payment?.qr_string,
        paymentCode: pg?.payment?.payment_code,
        checkoutUrl: pg?.checkoutUrl || pg?.payment?.redirect_url,
        status: data.deposit?.status || "PENDING",
      })
      loadData()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Gagal membuat permintaan deposit")
    } finally {
      setSubmitting(false)
    }
  }

  const handleSync = async () => {
    if (!ticket?.depositId || syncing) return
    setSyncing(true)
    try {
      const res = await syncResellerSelfDeposit(ticket.depositId)
      const data: any = res.data?.data || {}
      if (data.deposit?.status === "SUCCESS") {
        setTicket((prev) => (prev ? { ...prev, status: "SUCCESS" } : prev))
        loadData()
      }
    } finally {
      setSyncing(false)
    }
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header>
        <h1 className="font-headline text-headline-lg text-dark-on-surface">Saldo Deposit Reseller</h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Isi saldo via Fintar (QRIS / Virtual Account) untuk transaksi top-up instan tanpa bayar per order.
        </p>
      </header>

      <CardElevated>
        <header className="flex items-center justify-between">
          <h2 className="font-body text-label-md text-dark-on-surface-variant">Saldo Saat Ini</h2>
          <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">
            account_balance_wallet
          </span>
        </header>
        <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{formatRupiah(balance)}</p>
        <span className="font-body text-body-sm text-dark-on-surface-variant">
          Otomatis bertambah setelah pembayaran Fintar terkonfirmasi
        </span>
      </CardElevated>

      {error && (
        <div className="rounded-md border border-error bg-error-container text-on-error-container p-3 text-body-sm">
          {error}
        </div>
      )}

      {ticket && (
        <section className="p-gutter-lg rounded-md border border-electric bg-dark-surface-container-low flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-3">
            <span className="font-headline text-title-md text-dark-primary">
              Tagihan Deposit {formatRupiah(ticket.amount)}
            </span>
            <Badge variant={ticket.status === "SUCCESS" ? "success" : "warning"}>{ticket.status}</Badge>
          </div>

          {ticket.qrString && ticket.status !== "SUCCESS" && (
            <div className="flex flex-col items-center gap-2 py-2">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(ticket.qrString)}`}
                alt="QRIS Deposit Reseller"
                className="w-48 h-48 rounded bg-white p-2"
              />
              <span className="text-xs text-dark-on-surface-variant">
                Scan QRIS di atas dengan e-wallet atau mobile banking
              </span>
            </div>
          )}

          {ticket.paymentCode && ticket.status !== "SUCCESS" && (
            <div className="p-3 rounded-md bg-dark-surface border border-dark-outline-variant flex items-center justify-between gap-3">
              <span className="font-mono text-title-md text-dark-on-surface break-all">{ticket.paymentCode}</span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="shrink-0"
                onClick={() => handleCopyCode(ticket.paymentCode || "")}
              >
                {copied ? "Tersalin" : "Salin VA"}
              </Button>
            </div>
          )}

          {ticket.status !== "SUCCESS" && (
            <div className="flex flex-col sm:flex-row gap-2.5">
              {ticket.checkoutUrl && (
                <Button asChild className="w-full sm:w-auto">
                  <a href={ticket.checkoutUrl} target="_blank" rel="noopener noreferrer">
                    Buka Halaman Pembayaran Fintar
                  </a>
                </Button>
              )}
              <Button
                type="button"
                variant="secondary"
                className="w-full sm:w-auto"
                onClick={handleSync}
                disabled={syncing}
              >
                {syncing ? "Mengecek..." : "Cek Status Deposit"}
              </Button>
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section className="lg:col-span-6 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-headline text-title-lg text-dark-on-surface">Isi Saldo Deposit</h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">Minimal deposit Rp 10.000</p>
          </div>

          <form onSubmit={handleDeposit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-2">
              <label className="font-body text-label-md text-dark-on-surface">Nominal Deposit (Rp)</label>
              <input
                type="number"
                min={10000}
                step={10000}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Masukkan jumlah deposit"
                className="w-full h-11 px-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md focus:border-electric focus:outline-none"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {NOMINAL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(String(preset))}
                    className={`h-9 px-2 rounded-md border font-mono text-xs transition-colors flex items-center justify-center ${
                      Number(amount) === preset
                        ? "border-electric bg-electric/15 text-dark-primary font-semibold"
                        : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-electric/60"
                    }`}
                  >
                    {formatRupiah(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-body text-label-md text-dark-on-surface">Metode Pembayaran</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PAYMENT_METHODS.map((m) => {
                  const active = paymentMethod === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`h-11 px-3 rounded-md border flex items-center justify-center gap-2 font-body text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "border-electric bg-electric text-on-electric shadow-sm"
                          : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-electric/60"
                      }`}
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {m.icon}
                      </span>
                      <span>{m.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <Button type="submit" disabled={submitting} className="w-full h-11 font-semibold">
              {submitting ? "Membuat Tagihan..." : "Ajukan Deposit via Fintar"}
            </Button>
          </form>
        </section>

        <section className="lg:col-span-6 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-title-lg text-dark-on-surface">Riwayat Deposit Terakhir</h2>
          {deposits.length === 0 ? (
            <div className="py-10 text-center rounded-md border border-dashed border-dark-outline-variant bg-dark-surface-container-low">
              <p className="text-body-sm text-dark-on-surface-variant">Belum ada riwayat deposit.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {deposits.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-body-md text-dark-on-surface tabular-nums">
                      {formatRupiah(d.amount)}
                    </div>
                    <div className="text-body-sm text-dark-on-surface-variant">
                      {new Date(d.createdAt).toLocaleString("id-ID")}
                    </div>
                  </div>
                  <Badge variant={d.status === "SUCCESS" ? "success" : d.status === "REJECTED" ? "error" : "warning"}>
                    {d.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
