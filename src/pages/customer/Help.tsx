import { useState } from "react"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"
import { submitComplaint } from "@/lib/apiService"

const CS_WHATSAPP_NUMBER = "6285280103302"

const faqs = [
  {
    q: "Bagaimana cara melihat User ID dan Server ID Mobile Legends?",
    a: "Buka profil akun di pojok kiri atas lobi game. Angka pertama adalah User ID (contoh: 88219044), dan 4 digit di dalam tanda kurung adalah Server ID (contoh: 2145).",
  },
  {
    q: "Berapa lama pesanan diproses setelah saya membayar?",
    a: "Sistem Topupku memverifikasi pembayaran QRIS, Virtual Account, dan E-Wallet secara otomatis 24 jam. Diamond atau UC dikirim melalui API supplier dalam 3–15 detik.",
  },
  {
    q: "Apa yang harus dilakukan jika status transaksi Gagal?",
    a: "Jangan lakukan pembayaran ulang terlebih dahulu. Cek Nomor Invoice Anda atau kirimkan laporan melalui formulir di samping agar tim Admin segera membantu pengecekan.",
  },
]

export default function Help() {
  const [orderNumber, setOrderNumber] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [refundAccount, setRefundAccount] = useState("")
  const [message, setMessage] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null)

  const handleSubmitComplaint = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setFeedback(null)
    if (!message.trim()) {
      setFeedback({ type: "err", text: "Mohon isi detail kendala terlebih dahulu." })
      return
    }
    setSubmitting(true)
    const fullMessage = refundAccount.trim()
      ? `${message.trim()} | Tujuan Refund: ${refundAccount.trim()}`
      : message.trim()
    try {
      await submitComplaint({
        orderNumber: orderNumber.trim() || undefined,
        whatsapp: whatsapp.trim() || undefined,
        message: fullMessage,
      })

      const waText = [
        "Halo Admin, saya butuh bantuan transaksi top-up:",
        orderNumber.trim() ? `No. Invoice: ${orderNumber.trim()}` : null,
        whatsapp.trim() ? `No. WA: ${whatsapp.trim()}` : null,
        refundAccount.trim() ? `Rekening/E-Wallet Refund: ${refundAccount.trim()}` : null,
        `Kendala: ${message.trim()}`,
      ]
        .filter(Boolean)
        .join("\n")

      window.open(
        `https://wa.me/${CS_WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`,
        "_blank",
        "noopener,noreferrer",
      )

      setFeedback({
        type: "ok",
        text: "Laporan tersimpan ke panel Admin dan diarahkan ke WhatsApp CS (+62 852-8010-3302).",
      })
      setOrderNumber("")
      setWhatsapp("")
      setRefundAccount("")
      setMessage("")
    } catch (err: any) {
      setFeedback({
        type: "err",
        text: err.response?.data?.message || err.message || "Gagal mengirim laporan.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-[1024px] flex flex-col bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Bantuan" />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          <section className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg text-dark-on-surface">Pusat Bantuan Pelanggan</h1>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-prose">
              Temukan panduan menemukan User ID game, cara kerja verifikasi pembayaran otomatis, atau kirim laporan jika transaksi Anda terkendala.
            </p>
          </section>

          <div className="flex flex-col gap-gutter-lg">
            {/* FAQ Panduan */}
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-lg text-dark-on-surface">Pertanyaan yang Sering Diajukan</h2>

              <div className="flex flex-col gap-gutter-sm">
                {faqs.map((faq, i) => (
                  <article key={i} className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-1.5">
                    <h3 className="font-body text-title-md text-dark-on-surface">{faq.q}</h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">{faq.a}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Form Pengajuan Komplain / Bantuan */}
            <aside className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-dark-on-surface">Kirim Tiket Bantuan / Komplain</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Laporan akan masuk ke panel Admin dan diteruskan ke WhatsApp CS (+62 852-8010-3302).
                </p>
              </div>

              {feedback && (
                <div
                  className={`rounded p-3 text-body-sm border ${
                    feedback.type === "ok"
                      ? "border-success bg-success-container text-on-success-container"
                      : "border-error bg-error-container text-on-error-container"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Nomor Invoice</span>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="TOP-261226-XXXXXX"
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp</span>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  inputMode="numeric"
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Rekening / E-Wallet Tujuan Refund (Opsional)</span>
                <input
                  type="text"
                  value={refundAccount}
                  onChange={(e) => setRefundAccount(e.target.value)}
                  placeholder="Contoh: BCA 1234567890 a.n. Budi / DANA 0812..."
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Detail Kendala</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Jelaskan kendala transaksi Anda..."
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <button
                type="button"
                onClick={() => handleSubmitComplaint()}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change disabled:opacity-50"
              >
                {submitting ? "Mengirim..." : "Kirim ke Admin & WhatsApp CS"}
              </button>
            </aside>
          </div>
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          <section className="flex flex-col gap-2">
            <h1 className="font-headline text-headline-lg text-dark-on-surface">Pusat Bantuan Pelanggan</h1>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-prose">
              Temukan panduan menemukan User ID game, cara kerja verifikasi pembayaran otomatis, atau kirim laporan jika transaksi Anda terkendala.
            </p>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
            {/* FAQ Panduan */}
            <section className="lg:col-span-7 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-lg text-dark-on-surface">Pertanyaan yang Sering Diajukan</h2>

              <div className="flex flex-col gap-gutter-sm">
                {faqs.map((faq, i) => (
                  <article key={i} className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-1.5">
                    <h3 className="font-body text-title-md text-dark-on-surface">{faq.q}</h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">{faq.a}</p>
                  </article>
                ))}
              </div>
            </section>

            {/* Form Pengajuan Komplain / Bantuan */}
            <aside className="lg:col-span-5 p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-dark-on-surface">Kirim Tiket Bantuan / Komplain</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  Laporan akan masuk ke panel Admin dan diteruskan ke WhatsApp CS (+62 852-8010-3302).
                </p>
              </div>

              {feedback && (
                <div
                  className={`rounded p-3 text-body-sm border ${
                    feedback.type === "ok"
                      ? "border-success bg-success-container text-on-success-container"
                      : "border-error bg-error-container text-on-error-container"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Nomor Invoice</span>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="TOP-261226-XXXXXX"
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp</span>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="081234567890"
                  inputMode="numeric"
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Rekening / E-Wallet Tujuan Refund (Opsional)</span>
                <input
                  type="text"
                  value={refundAccount}
                  onChange={(e) => setRefundAccount(e.target.value)}
                  placeholder="Contoh: BCA 1234567890 a.n. Budi / DANA 0812..."
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Detail Kendala</span>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Jelaskan kendala transaksi Anda..."
                  className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
              </label>

              <button
                type="button"
                onClick={() => handleSubmitComplaint()}
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change disabled:opacity-50"
              >
                {submitting ? "Mengirim..." : "Kirim ke Admin & WhatsApp CS"}
              </button>
            </aside>
          </div>
        </main>
      </div>
    </div>
  )
}
