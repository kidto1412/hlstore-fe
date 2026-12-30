import { useEffect, useRef, useState } from "react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"
import {
  createTokovoucherOrder,
  listFintarPaymentMethods,
  syncFintarPayment,
  getPaymentConfigs,
  type PaymentChannelConfig,
} from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

interface PaymentOption {
  id: string
  name: string
  desc: string
  icon: string
}

const FALLBACK_METHODS: PaymentOption[] = [
  { id: "qris", name: "QRIS", desc: "GoPay, OVO, DANA, ShopeePay & semua bank", icon: "qr_code" },
  { id: "va_bri", name: "BRI Virtual Account", desc: "Transfer otomatis via BRIVA", icon: "account_balance" },
  { id: "va_bni", name: "BNI Virtual Account", desc: "Transfer otomatis via BNI VA", icon: "account_balance" },
  { id: "va_mandiri", name: "Mandiri Virtual Account", desc: "Transfer otomatis via Mandiri VA", icon: "account_balance" },
  { id: "va_permata", name: "Permata Virtual Account", desc: "Transfer otomatis via Permata VA", icon: "account_balance" },
  { id: "card", name: "Kartu Kredit / Debit", desc: "Visa, Mastercard, JCB, Amex", icon: "credit_card" },
  { id: "checkout", name: "Fintar Checkout", desc: "Pilih metode di halaman pembayaran Fintar", icon: "open_in_new" },
]

function mapFintarMethodIcon(code: string): string {
  if (code === "qris") return "qr_code"
  if (code.startsWith("va_")) return "account_balance"
  if (code === "card") return "credit_card"
  if (code === "checkout") return "open_in_new"
  return "wallet"
}

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const productCode = searchParams.get("product") || ""
  const productName = searchParams.get("name") || productCode || "Top-Up Game"
  const brand = searchParams.get("brand") || ""
  const price = Math.max(0, Number(searchParams.get("max_price") || 0))
  const supplierPrice = Math.max(0, Number(searchParams.get("supplier_price") || 0))
  const userIdGame = searchParams.get("userid") || ""
  const serverId = searchParams.get("server") || ""

  const [methods, setMethods] = useState<PaymentOption[]>(FALLBACK_METHODS)
  const [channelConfigs, setChannelConfigs] = useState<Record<string, PaymentChannelConfig>>({})

  useEffect(() => {
    Promise.all([
      listFintarPaymentMethods().catch(() => null),
      getPaymentConfigs().catch(() => null),
    ]).then(([fintarRes, cfgRes]) => {
      const cfgList: PaymentChannelConfig[] = Array.isArray(cfgRes?.data?.data) ? cfgRes!.data.data : []
      const cfgMap: Record<string, PaymentChannelConfig> = {}
      for (const c of cfgList) {
        cfgMap[String(c.code || "").toLowerCase()] = c
      }
      setChannelConfigs(cfgMap)

      const raw = fintarRes?.data?.data
      const list: any[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []
      const baseList: PaymentOption[] =
        list.length > 0
          ? [
              ...list
                .filter((m) => m.status === "active" || m.active === true || m.is_active === true || !m.status)
                .map((m) => ({
                  id: m.code || m.id,
                  name: m.name || m.code,
                  desc: m.type === "qr" ? "Scan QR instan" : m.type === "payment_code" ? "Virtual Account otomatis" : "Pembayaran online",
                  icon: mapFintarMethodIcon(String(m.code || "")),
                })),
              { id: "checkout", name: "Fintar Checkout", desc: "Pilih metode di halaman Fintar", icon: "open_in_new" },
            ]
          : FALLBACK_METHODS

      const activeOnly = baseList.filter((m) => {
        const cfg = cfgMap[String(m.id || "").toLowerCase()]
        return !cfg || cfg.isActive !== false
      })
      setMethods(activeOnly)
    })
  }, [])

  const availableMethods =
    user?.role === "RESELLER"
      ? [
          ...methods,
          {
            id: "RESELLER_BALANCE",
            name: "Saldo Deposit Reseller",
            desc: "Potong saldo deposit langsung & proses instan",
            icon: "account_balance_wallet",
          },
        ]
      : methods

  const [paymentMethod, setPaymentMethod] = useState<string>("qris")
  const selectedCfg = channelConfigs[String(paymentMethod || "").toLowerCase()]
  const adminFee =
    paymentMethod === "RESELLER_BALANCE" || !selectedCfg
      ? 0
      : Math.max(0, Number(selectedCfg.adminFee || 0)) +
        Math.ceil(price * (Math.max(0, Number(selectedCfg.adminFeePct || 0)) / 100))
  const totalWithFee = price + adminFee

  useEffect(() => {
    if (availableMethods.length > 0 && !availableMethods.some((m) => m.id === paymentMethod)) {
      setPaymentMethod(availableMethods[0].id)
    }
  }, [availableMethods, paymentMethod])
  const [guestName, setGuestName] = useState("")
  const [guestEmail, setGuestEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [checkingStatus, setCheckingStatus] = useState(false)
  const [error, setError] = useState("")
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string
    paymentId: string
    status: string
    paymentStatus: string
    amount: number
    qrString?: string
    paymentCode?: string
    checkoutUrl?: string
    instructions?: { title?: string; steps?: string[] }
    expiresAt?: string
  } | null>(null)

  const idempotencyKeyRef = useRef<string>(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `idem-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  )

  useEffect(() => {
    idempotencyKeyRef.current =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `idem-${Date.now()}-${Math.random().toString(36).slice(2)}`
  }, [productCode, userIdGame, serverId, paymentMethod])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError("")
    if (!productCode || !userIdGame) {
      setError("Data pesanan tidak lengkap")
      return
    }
    setSubmitting(true)
    try {
      const res = await createTokovoucherOrder({
        supplierProductCode: productCode,
        productName,
        brand,
        price,
        supplierPrice: supplierPrice > 0 ? supplierPrice : undefined,
        userGameId: userIdGame,
        userServerId: serverId || undefined,
        paymentMethod,
        idempotencyKey: idempotencyKeyRef.current,
        ...(user
          ? {}
          : {
              customerName: guestName.trim() || undefined,
              customerEmail: guestEmail.trim() || undefined,
            }),
      })
      const payload = res.data?.data
      const tx = payload?.transaction
      const pg = payload?.paymentGateway
      if (paymentMethod === "RESELLER_BALANCE") {
        navigate("/history")
        return
      }
      const orderNum = tx?.orderNumber || pg?.externalReference || "-"
      if (!user && orderNum !== "-") {
        try {
          const prev: string[] = JSON.parse(localStorage.getItem("hlstore_guest_orders") || "[]")
          const next = [orderNum, ...prev.filter((o) => o !== orderNum)].slice(0, 20)
          localStorage.setItem("hlstore_guest_orders", JSON.stringify(next))
        } catch {
          // ignore storage errors
        }
      }
      setCreatedOrder({
        orderNumber: orderNum,
        paymentId: payload?.payment?.id || "",
        status: tx?.status || "PAYMENT_PENDING",
        paymentStatus: tx?.paymentStatus || "PENDING",
        amount: tx?.customerPrice ?? price,
        qrString: pg?.payment?.qr_string,
        paymentCode: pg?.payment?.payment_code,
        checkoutUrl: pg?.checkoutUrl || pg?.payment?.redirect_url,
        instructions: pg?.instructions,
        expiresAt: pg?.expiresAt,
      })
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Gagal membuat pesanan, coba lagi",
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleCheckPayment = async () => {
    if (!createdOrder?.paymentId) return
    setCheckingStatus(true)
    setError("")
    try {
      const res = await syncFintarPayment(createdOrder.paymentId)
      const data = res.data?.data
      const fintarStatus = String(data?.fintarStatus || "").toLowerCase()
      if (fintarStatus === "succeeded" || fintarStatus === "paid" || data?.payment?.status === "SUCCESS") {
        navigate("/history")
        return
      }
      setCreatedOrder((prev) =>
        prev ? { ...prev, paymentStatus: fintarStatus || prev.paymentStatus } : prev,
      )
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Gagal cek status pembayaran")
    } finally {
      setCheckingStatus(false)
    }
  }

  // Auto-poll status pembayaran setiap 6 detik saat menunggu pembayaran Fintar
  useEffect(() => {
    if (!createdOrder?.paymentId) return
    const st = String(createdOrder.paymentStatus || "").toLowerCase()
    if (st === "success" || st === "paid" || st === "succeeded" || st === "expired" || st === "failed") {
      return
    }
    const timer = window.setInterval(async () => {
      try {
        const res = await syncFintarPayment(createdOrder.paymentId)
        const data = res.data?.data
        const fintarStatus = String(data?.fintarStatus || "").toLowerCase()
        if (fintarStatus === "succeeded" || fintarStatus === "paid" || data?.payment?.status === "SUCCESS") {
          navigate("/history")
          return
        }
        if (fintarStatus === "expired" || fintarStatus === "failed") {
          setCreatedOrder((prev) => (prev ? { ...prev, paymentStatus: fintarStatus } : prev))
        }
      } catch {
        // abaikan error jaringan sesaat saat polling
      }
    }, 6000)
    return () => window.clearInterval(timer)
  }, [createdOrder?.paymentId, createdOrder?.paymentStatus, navigate])

  return (
    <div className="min-h-screen bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Checkout" back />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          {error && (
            <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
              {error}
            </div>
          )}

          {createdOrder && (
            <div className="rounded-md border border-electric bg-dark-surface-container-low p-gutter-md text-body-sm space-y-gutter-sm">
              <div className="font-semibold text-dark-primary">
                Pesanan Dibuat: {createdOrder.orderNumber}
              </div>
              <p className="text-dark-on-surface-variant">
                Total <strong>{formatRupiah(createdOrder.amount)}</strong> — Status: <strong>{createdOrder.paymentStatus}</strong>
              </p>
              {createdOrder.qrString && (
                <div className="flex flex-col items-center gap-2 py-2">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(createdOrder.qrString)}`}
                    alt="QRIS Fintar"
                    className="w-48 h-48 rounded bg-white p-2"
                  />
                  <span className="text-body-sm text-dark-on-surface-variant">Scan QRIS di atas dengan e-wallet / mobile banking</span>
                </div>
              )}
              {createdOrder.paymentCode && (
                <div className="rounded bg-dark-surface p-3 border border-dark-outline-variant flex items-center justify-between gap-2">
                  <span className="font-mono text-title-md text-dark-on-surface">{createdOrder.paymentCode}</span>
                  <Button type="button" size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(createdOrder.paymentCode || "")}>
                    Salin VA
                  </Button>
                </div>
              )}
              {createdOrder.checkoutUrl && (
                <a
                  href={createdOrder.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center w-full px-4 py-2 rounded bg-electric text-on-electric font-medium"
                >
                  Lanjutkan Pembayaran di Fintar
                </a>
              )}
              {createdOrder.instructions?.steps && createdOrder.instructions.steps.length > 0 && (
                <ul className="list-disc list-inside text-body-sm text-dark-on-surface-variant space-y-1">
                  {createdOrder.instructions.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <Button type="button" size="sm" onClick={handleCheckPayment} disabled={checkingStatus}>
                  {checkingStatus ? "Mengecek..." : "Cek Status Pembayaran"}
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => navigate("/history")}>
                  Riwayat Transaksi
                </Button>
              </div>
            </div>
          )}

          {/* Ringkasan Pesanan */}
          <section className="p-gutter-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <h3 className="font-body text-title-md text-dark-on-surface">Ringkasan Pesanan</h3>
            <div className="space-y-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-dark-on-surface-variant">Produk</span>
                <span className="font-body text-body-md text-dark-on-surface text-right">{productName}</span>
              </div>
              {brand && (
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-md text-dark-on-surface-variant">Game</span>
                  <span className="font-body text-body-md text-dark-on-surface">{brand}</span>
                </div>
              )}
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-body text-body-md text-dark-on-surface-variant">User ID Game</span>
                <span className="font-mono text-mono-md text-dark-on-surface break-all">{userIdGame || "—"}</span>
              </div>
              {serverId && (
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-md text-dark-on-surface-variant">Server ID</span>
                  <span className="font-mono text-mono-md text-dark-on-surface">{serverId}</span>
                </div>
              )}
              {adminFee > 0 && (
                <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                  <span className="font-body text-body-md text-dark-on-surface-variant">Biaya Admin</span>
                  <span className="font-mono text-mono-md text-dark-on-surface">{formatRupiah(adminFee)}</span>
                </div>
              )}
              <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                <span className="font-body text-label-lg text-dark-on-surface">Total</span>
                <span className="font-mono text-mono-md text-dark-primary">{formatRupiah(totalWithFee)}</span>
              </div>
            </div>
          </section>

          {/* Pilih Metode Pembayaran */}
          <section className="p-gutter-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h3 className="font-body text-title-md text-dark-on-surface">Pilih Metode Pembayaran</h3>
            <div className="space-y-gutter-sm">
              {availableMethods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`
                    flex items-center justify-between w-full rounded-md border px-gutter-md py-gutter-sm text-left transition-colors duration-state-change ease-state-change
                    ${paymentMethod === m.id
                      ? "border-electric bg-dark-surface-container-low text-dark-primary shadow-sm"
                      : "border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container-low"}
                  `}
                >
                  <div className="flex items-center gap-gutter-md">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-dark-surface-container text-dark-on-surface-variant">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {m.icon}
                      </span>
                    </div>
                    <div>
                      <div className="font-body text-body-md text-dark-on-surface">{m.name}</div>
                      <div className="font-body text-body-sm text-dark-on-surface-variant">{m.desc}</div>
                    </div>
                  </div>
                  {paymentMethod === m.id && (
                    <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">check</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* Instruksi QRIS */}
          <section className="p-gutter-md rounded-lg bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <h3 className="font-body text-title-md text-dark-on-surface">Instruksi Pembayaran</h3>
            <div className="flex flex-col items-center gap-gutter-md">
              <div className="flex h-32 w-32 items-center justify-center rounded-md border-2 border-dashed border-dark-outline-variant bg-dark-surface-container-low">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant" aria-hidden="true">qr_code</span>
              </div>
              <p className="font-body text-body-md text-dark-on-surface-variant text-center max-w-md">
                Scan QRIS dengan aplikasi e-wallet Anda. Setelah pembayaran berhasil, status akan diperbarui otomatis.
              </p>
            </div>
          </section>
        </main>

        {/* Sticky Bottom Checkout Bar */}
        <div className="sticky bottom-0 z-30 bg-dark-surface-container-low border-t border-dark-outline-variant px-gutter-md py-3 flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <span className="font-body text-body-sm text-dark-on-surface-variant">Total Bayar</span>
            <span className="font-headline text-title-lg text-on-navy tabular-nums">{formatRupiah(totalWithFee)}</span>
          </div>
          <Button
            type="button"
            variant="primary"
            className="px-gutter-lg py-2.5"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Memproses..." : "Bayar Sekarang "}
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
          </Button>
        </div>
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <div className="min-h-screen bg-dark-surface px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
          <nav className="flex items-center gap-gutter-sm mb-gutter-lg">
            <Link to="/produk" className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change ease-state-change">
              Katalog
            </Link>
            <span className="font-body text-label-md text-dark-outline-variant">/</span>
            <span className="font-body text-label-lg text-dark-on-surface">Checkout</span>
          </nav>

          {error && (
            <div className="max-w-4xl mx-auto mb-gutter-lg rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
              {error}
            </div>
          )}

          {createdOrder && (
            <div className="max-w-4xl mx-auto mb-gutter-lg rounded-md border border-electric bg-dark-surface-container-low p-gutter-lg text-body-sm space-y-gutter-md">
              <div className="font-semibold text-title-md text-dark-primary">
                Pesanan Dibuat: {createdOrder.orderNumber}
              </div>
              <p className="text-dark-on-surface-variant">
                Total <strong>{formatRupiah(createdOrder.amount)}</strong> — Status Pembayaran: <strong>{createdOrder.paymentStatus}</strong>. Setelah terbayar, pesanan otomatis dikirim ke Tokovoucher.
              </p>
              {createdOrder.qrString && (
                <div className="flex flex-col items-center gap-2 py-2">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(createdOrder.qrString)}`}
                    alt="QRIS Fintar"
                    className="w-52 h-52 rounded bg-white p-2"
                  />
                  <span className="text-body-sm text-dark-on-surface-variant">Scan QRIS di atas dengan GoPay, OVO, DANA, ShopeePay, atau mobile banking</span>
                </div>
              )}
              {createdOrder.paymentCode && (
                <div className="rounded bg-dark-surface p-3 border border-dark-outline-variant flex items-center justify-between gap-2">
                  <div>
                    <div className="text-label-sm text-dark-on-surface-variant">Nomor Virtual Account / Kode Bayar</div>
                    <div className="font-mono text-title-lg text-dark-on-surface">{createdOrder.paymentCode}</div>
                  </div>
                  <Button type="button" size="sm" variant="secondary" onClick={() => navigator.clipboard.writeText(createdOrder.paymentCode || "")}>
                    Salin Kode
                  </Button>
                </div>
              )}
              {createdOrder.checkoutUrl && (
                <a
                  href={createdOrder.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded bg-electric text-on-electric font-medium"
                >
                  Buka Halaman Pembayaran Fintar
                </a>
              )}
              {createdOrder.instructions?.steps && createdOrder.instructions.steps.length > 0 && (
                <div className="space-y-1">
                  <div className="font-medium text-dark-on-surface">{createdOrder.instructions.title || "Cara Pembayaran"}</div>
                  <ul className="list-disc list-inside text-body-sm text-dark-on-surface-variant space-y-1">
                    {createdOrder.instructions.steps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex gap-3">
                <Button type="button" size="sm" onClick={handleCheckPayment} disabled={checkingStatus}>
                  {checkingStatus ? "Mengecek..." : "Cek Status Pembayaran"}
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => navigate("/history")}>
                  Lihat Riwayat Transaksi
                </Button>
              </div>
            </div>
          )}

          <div className="max-w-4xl mx-auto">
            {/* Ringkasan Pesanan */}
            <div className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg mb-gutter-lg">
              <h3 className="font-body text-title-md text-dark-on-surface mb-gutter-md">Ringkasan Pesanan</h3>
              <div className="space-y-gutter-sm">
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-md text-dark-on-surface-variant">Produk</span>
                  <span className="font-body text-body-md text-dark-on-surface">{productName}</span>
                </div>
                {brand && (
                  <div className="flex items-center justify-between gap-gutter-md">
                    <span className="font-body text-body-md text-dark-on-surface-variant">Game</span>
                    <span className="font-body text-body-md text-dark-on-surface">{brand}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-gutter-md">
                  <span className="font-body text-body-md text-dark-on-surface-variant">User ID Game</span>
                  <span className="font-mono text-mono-md text-dark-on-surface break-all">{userIdGame || "—"}</span>
                </div>
                {serverId && (
                  <div className="flex items-center justify-between gap-gutter-md">
                    <span className="font-body text-body-md text-dark-on-surface-variant">Server ID</span>
                    <span className="font-mono text-mono-md text-dark-on-surface">{serverId}</span>
                  </div>
                )}
                {adminFee > 0 && (
                  <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                    <span className="font-body text-body-md text-dark-on-surface-variant">Biaya Admin</span>
                    <span className="font-mono text-mono-md text-dark-on-surface">{formatRupiah(adminFee)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                  <span className="font-body text-label-lg text-dark-on-surface">Total</span>
                  <span className="font-mono text-mono-md text-dark-primary">{formatRupiah(totalWithFee)}</span>
                </div>
              </div>
            </div>

            {!user && (
              <div className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg mb-gutter-lg space-y-gutter-sm">
                <h3 className="font-body text-title-md text-dark-on-surface">Info Pembeli (Opsional untuk Guest)</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Anda bisa langsung bayar tanpa login. Isi nama/email jika ingin tercantum di Virtual Account atau bukti pembayaran.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                  <input
                    type="text"
                    placeholder="Nama (opsional)"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email (opsional)"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface text-body-sm"
                  />
                </div>
              </div>
            )}

            {/* Pilih Metode Pembayaran */}
            <div className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg mb-gutter-lg">
              <h3 className="font-body text-title-md text-dark-on-surface mb-gutter-md">Pilih Metode Pembayaran</h3>
              <div className="space-y-gutter-sm">
                {availableMethods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`
                      flex items-center justify-between w-full rounded-md border px-gutter-md py-gutter-sm text-left transition-colors duration-state-change ease-state-change
                      ${paymentMethod === m.id
                        ? "border-electric bg-dark-surface-container-low text-dark-primary shadow-sm"
                        : "border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container-low"}
                    `}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-dark-surface-container text-dark-on-surface-variant">
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {m.icon}
                        </span>
                      </div>
                      <div>
                        <div className="font-body text-body-md text-dark-on-surface">{m.name}</div>
                        <div className="font-body text-body-sm text-dark-on-surface-variant">{m.desc}</div>
                      </div>
                    </div>
                    {paymentMethod === m.id && (
                      <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">check</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Instruksi QRIS */}
            <div className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg">
              <h3 className="font-body text-title-md text-dark-on-surface mb-gutter-md">Instruksi Pembayaran</h3>
              <div className="flex flex-col items-center gap-gutter-md">
                <div className="flex h-32 w-32 items-center justify-center rounded-md border-2 border-dashed border-dark-outline-variant bg-dark-surface-container-low">
                  <span className="material-symbols-outlined text-4xl text-dark-outline-variant" aria-hidden="true">qr_code</span>
                </div>
                <p className="font-body text-body-md text-dark-on-surface-variant text-center max-w-md">
                  Scan QRIS dengan aplikasi e-wallet Anda. Setelah pembayaran berhasil, status akan diperbarui otomatis.
                </p>
              </div>
            </div>

            <div className="mt-gutter-lg flex items-center justify-between">
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Transaksi akan diproses otomatis setelah pembayaran terverifikasi.
              </p>
              <Button
                type="button"
                variant="primary"
                className="px-gutter-lg"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Memproses..." : "Lanjutkan Pembayaran "}
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
