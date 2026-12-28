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

export default function ResellerDeposit() {
  const [balance, setBalance] = useState(0)
  const [deposits, setDeposits] = useState<any[]>([])
  const [amount, setAmount] = useState("100000")
  const [paymentMethod, setPaymentMethod] = useState("qris")
  const [submitting, setSubmitting] = useState(false)
  const [syncing, setSyncing] = useState(false)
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

  const handleDeposit = async () => {
    setError("")
    const clean = Number(amount)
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
    if (!ticket?.depositId) return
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
          <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">account_balance_wallet</span>
        </header>
        <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{formatRupiah(balance)}</p>
        <span className="font-body text-body-sm text-dark-on-surface-variant">Otomatis bertambah setelah pembayaran Fintar terkonfirmasi</span>
      </CardElevated>

      {error && (
        <div className="rounded-md border border-error bg-error-container text-on-error-container p-3 text-body-sm">
          {error}
        </div>
      )}

      {ticket && (
        <section className="p-gutter-lg rounded-md border border-electric bg-dark-surface-container-low space-y-3">
          <div className="flex items-center justify-between">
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
            </div>
          )}
          {ticket.paymentCode && ticket.status !== "SUCCESS" && (
            <div className="p-3 rounded bg-dark-surface border border-dark-outline-variant flex items-center justify-between">
              <span className="font-mono text-title-md text-dark-on-surface">{ticket.paymentCode}</span>
              <Button type="button" size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(ticket.paymentCode || "")}>
                Salin VA
              </Button>
            </div>
          )}
          {ticket.checkoutUrl && ticket.status !== "SUCCESS" && (
            <a
              href={ticket.checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 rounded bg-electric text-on-electric font-body"
            >
              Buka Halaman Pembayaran Fintar
            </a>
          )}
          {ticket.status !== "SUCCESS" && (
            <Button type="button" size="sm" onClick={handleSync} disabled={syncing}>
              {syncing ? "Mengecek..." : "Cek Status Deposit"}
            </Button>
          )}
        </section>
      )}

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Isi Saldo Deposit (Min. Rp 10.000)</h2>
        <div className="flex flex-col gap-gutter-md max-w-md">
          <input
            type="number"
            min={10000}
            step={10000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Masukkan jumlah deposit"
            className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
          />
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "qris", label: "QRIS" },
              { id: "va_bri", label: "BRI VA" },
              { id: "va_mandiri", label: "Mandiri VA" },
            ].map((m) => (
              <Button
                key={m.id}
                type="button"
                variant={paymentMethod === m.id ? "primary" : "secondary"}
                onClick={() => setPaymentMethod(m.id)}
              >
                {m.label}
              </Button>
            ))}
          </div>
          <Button type="button" onClick={handleDeposit} disabled={submitting}>
            {submitting ? "Membuat Tagihan..." : "Ajukan Deposit via Fintar"}
          </Button>
        </div>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-3">
        <h2 className="font-headline text-title-md text-dark-on-surface">Riwayat Deposit Terakhir</h2>
        {deposits.length === 0 ? (
          <p className="text-body-sm text-dark-on-surface-variant">Belum ada riwayat deposit.</p>
        ) : (
          <div className="space-y-2">
            {deposits.map((d) => (
              <div key={d.id} className="p-3 rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between">
                <div>
                  <div className="font-mono text-body-md text-dark-on-surface">{formatRupiah(d.amount)}</div>
                  <div className="text-body-sm text-dark-on-surface-variant">{new Date(d.createdAt).toLocaleString("id-ID")}</div>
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
  )
}
