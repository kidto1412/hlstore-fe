import { useState } from "react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"
import { createTokovoucherOrder } from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

const methods: Array<{
  id: "QRIS" | "BANK_TRANSFER" | "E_WALLET" | "RESELLER_BALANCE"
  name: string
  desc: string
  icon: string
}> = [
  { id: "QRIS", name: "QRIS (Kaserapay)", desc: "Scan QR untuk pembayaran instan", icon: "qr_code" },
  { id: "BANK_TRANSFER", name: "Virtual Account / Transfer (Kaserapay)", desc: "Transfer bank otomatis", icon: "account_balance" },
  { id: "E_WALLET", name: "E-Wallet (Kaserapay)", desc: "OVO, GoPay, Dana, ShopeePay", icon: "wallet" },
]

export default function Checkout() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const productCode = searchParams.get("product") || ""
  const productName = searchParams.get("name") || productCode || "Top-Up Game"
  const brand = searchParams.get("brand") || ""
  const price = Math.max(0, Number(searchParams.get("max_price") || 0))
  const userIdGame = searchParams.get("userid") || ""
  const serverId = searchParams.get("server") || ""

  const availableMethods =
    user?.role === "RESELLER"
      ? [
          ...methods,
          {
            id: "RESELLER_BALANCE" as const,
            name: "Saldo Deposit Reseller",
            desc: "Potong saldo deposit langsung & proses instan",
            icon: "account_balance_wallet",
          },
        ]
      : methods

  const [paymentMethod, setPaymentMethod] = useState<
    "QRIS" | "BANK_TRANSFER" | "E_WALLET" | "RESELLER_BALANCE"
  >("QRIS")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string
    status: string
    paymentStatus: string
    amount: number
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!user) {
      setError("Silakan login terlebih dahulu")
      return
    }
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
        userGameId: userIdGame,
        userServerId: serverId || undefined,
        paymentMethod,
      })
      const payload = res.data?.data
      const tx = payload?.transaction
      if (paymentMethod === "RESELLER_BALANCE") {
        navigate("/history")
        return
      }
      setCreatedOrder({
        orderNumber: tx?.orderNumber || payload?.paymentGateway?.externalReference || "-",
        status: tx?.status || "PAYMENT_PENDING",
        paymentStatus: tx?.paymentStatus || "PENDING",
        amount: tx?.customerPrice ?? price,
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
                Total {formatRupiah(createdOrder.amount)} — Menunggu pembayaran via <strong>Kaserapay</strong>. Setelah terbayar, pesanan otomatis dikirim ke Tokovoucher.
              </p>
              <Button type="button" size="sm" onClick={() => navigate("/history")}>
                Lihat Riwayat Transaksi
              </Button>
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
              <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                <span className="font-body text-label-lg text-dark-on-surface">Total</span>
                <span className="font-mono text-mono-md text-dark-primary">{formatRupiah(price)}</span>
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
            <span className="font-headline text-title-lg text-on-navy tabular-nums">{formatRupiah(price)}</span>
          </div>
          <Button
            type="button"
            variant="primary"
            className="px-gutter-lg py-2.5"
            onClick={handleSubmit}
            disabled={!user || submitting}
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
            <div className="max-w-4xl mx-auto mb-gutter-lg rounded-md border border-electric bg-dark-surface-container-low p-gutter-lg text-body-sm space-y-gutter-sm">
              <div className="font-semibold text-title-md text-dark-primary">
                Pesanan Dibuat: {createdOrder.orderNumber}
              </div>
              <p className="text-dark-on-surface-variant">
                Total {formatRupiah(createdOrder.amount)} — Menunggu pembayaran via <strong>Kaserapay</strong>. Setelah terbayar, pesanan otomatis dikirim ke Tokovoucher.
              </p>
              <Button type="button" size="sm" onClick={() => navigate("/history")}>
                Lihat Riwayat Transaksi
              </Button>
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
                <div className="flex justify-between pt-gutter-sm border-t border-dark-outline-variant">
                  <span className="font-body text-label-lg text-dark-on-surface">Total</span>
                  <span className="font-mono text-mono-md text-dark-primary">{formatRupiah(price)}</span>
                </div>
              </div>
            </div>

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
                disabled={!user || submitting}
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
