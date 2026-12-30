import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { CardInteractive } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"
import { listGames } from "@/lib/apiService"
import type { Game } from "@/types"

function getGameImage(name?: string): string {
  if (!name) return "/images/image_2.png"
  const n = name.toLowerCase().replace(/[^a-z0-9]/g, "")
  if (n.includes("mobilelegend") || n.includes("mlbb")) return "/images/game-ml.png"
  if (n.includes("freefire")) return "/images/game-ff.png"
  if (n.includes("pubg")) return "/images/game-pubg.png"
  if (n.includes("honorofking")) return "/images/game-hok.png"
  if (n.includes("magicchess")) return "/images/game-mc.png"
  if (n.includes("pointblank")) return "/images/game-pb.png"
  if (n.includes("roblox") || n.includes("robux")) return "/images/game-roblox.png"
  return "/images/image_2.png"
}

export default function Landing() {
  const navigate = useNavigate()
  const [games, setGames] = useState<Game[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [activeSlide, setActiveSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const heroSlides = [
    { id: "slider-1", name: "HLSTORE Promo 1", image: "/images/SLIDER1.jpeg" },
    { id: "slider-2", name: "HLSTORE Promo 2", image: "/images/SLIDER2.jpeg" },
    { id: "slider-3", name: "HLSTORE Promo 3", image: "/images/SLIDER3.jpeg" },
  ]

  useEffect(() => {
    if (heroSlides.length <= 1 || isPaused) return
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length)
    }, 4000)
    return () => window.clearInterval(timer)
  }, [heroSlides.length, isPaused])

  useEffect(() => {
    if (activeSlide >= heroSlides.length) {
      setActiveSlide(0)
    }
  }, [activeSlide, heroSlides.length])

  useEffect(() => {
    setLoading(true)
    listGames()
      .then((res) => {
        setGames(res.data.data || [])
      })
      .catch(() => setGames([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-dark-surface items-center justify-center">
        <span className="material-symbols-outlined text-4xl text-dark-outline-variant animate-pulse">
          hourglass_empty
        </span>
      </div>
    )
  }

  const filteredGames = games.filter(
    (g) =>
      !searchQuery ||
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.description || "").toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface">
      {/* ===== MOBILE HEADER (hanya layar kecil) ===== */}
      <div className="lg:hidden">
        <MobileHeader title="HLSTORE" showAuthActions />
      </div>

      <main className="flex-1 overflow-y-auto pb-16 lg:pb-0">
        {/* Hero Banner Slider */}
        <section className="px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
          <div
            className="relative w-full overflow-hidden rounded-lg border border-navy-surface bg-navy group"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${activeSlide * 100}%)` }}
            >
              {heroSlides.map((slide) => (
                <div key={slide.id} className="relative w-full shrink-0">
                  <img
                    src={slide.image}
                    alt={slide.name}
                    className="w-full h-56 sm:h-72 md:h-96 lg:h-[440px] object-cover"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              aria-label="Slide sebelumnya"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-electric flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              aria-label="Slide berikutnya"
              onClick={() =>
                setActiveSlide((prev) => (prev + 1) % heroSlides.length)
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 text-white hover:bg-electric flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2">
              {heroSlides.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`Pilih ${slide.name}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === activeSlide
                      ? "w-6 bg-electric"
                      : "w-2.5 bg-white/60 hover:bg-white/90"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="p-gutter-md rounded-md bg-navy border border-navy-surface flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
            <div className="relative flex-1 flex items-center">
              <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 pointer-events-none">search</span>
              <input
                type="text"
                placeholder="Cari nama game (Mobile Legends, Free Fire, PUBG Mobile)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <Button variant="primary" className="shrink-0 px-gutter-lg" onClick={() => navigate("/katalog")}>
              Lihat Semua Katalog
            </Button>
          </div>
        </section>

        {/* Katalog Game */}
        <section className="px-gutter-lg py-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-lg text-dark-on-surface">Katalog Game Populer</h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Pilih game favorit Anda untuk melihat nominal diamond, membership, dan UC resmi.
              </p>
            </div>
            <span className="font-body text-label-md px-3 py-1 rounded-full bg-dark-surface-container-high text-dark-on-surface">{games.length} Game Aktif • Proses Instan</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {filteredGames.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">search_off</span>
                <p className="font-body text-body-md text-dark-on-surface-variant">Game tidak ditemukan.</p>
              </div>
            ) : (
              filteredGames.map((game) => (
                <CardInteractive key={game.id} href={`#order-${game.id}`} className="flex flex-col overflow-hidden" onClick={() => navigate(`/produk?game=${encodeURIComponent(game.name)}`)}>
                  <div className="relative">
                    <img src={getGameImage(game.name)} alt={game.name} className="w-full h-64 object-cover border-b border-dark-outline-variant" />
                    <span className="font-body text-label-md absolute top-3 right-3 px-2.5 py-1 rounded-full bg-navy text-on-navy border border-navy-surface">Otomatis 24 Jam</span>
                  </div>
                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                    <header className="flex flex-col gap-1">
                      <h3 className="font-headline text-title-lg text-dark-on-surface">{game.name}</h3>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">{game.description || "Katalog resmi dari supplier"}</p>
                    </header>
                    <div className="pt-gutter-sm border-t border-dark-outline-variant">
                      <a
                        href={`#order-${game.id}`}
                        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change"
                        onClick={(e) => {
                          e.preventDefault()
                          navigate(`/produk?game=${encodeURIComponent(game.name)}`)
                        }}
                      >
                        <span className="font-body text-label-lg">Top Up Sekarang</span>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                      </a>
                    </div>
                  </div>
                </CardInteractive>
              ))
            )}
          </div>
        </section>

        {/* Keunggulan Sistem Otomatis & Ajakan Reseller */}
        <section className="px-gutter-lg py-gutter-lg">
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-md">
                <span className="w-10 h-10 rounded bg-dark-surface-container-high text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-title-md text-dark-on-surface">Verifikasi Pembayaran Otomatis</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Pesanan langsung dikirim ke API supplier begitu pembayaran QRIS, VA, atau E-Wallet terkonfirmasi.
                  </p>
                </div>
              </div>
              <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-md">
                <span className="w-10 h-10 rounded bg-dark-surface-container-high text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">shield</span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-title-md text-dark-on-surface">Anti Transaksi Ganda</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Sistem idempotensi mencegah pemotongan saldo atau pengiriman diamond ganda jika terjadi klik berulang.
                  </p>
                </div>
              </div>
              <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-md">
                <span className="w-10 h-10 rounded bg-dark-surface-container-high text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">notifications_active</span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-title-md text-dark-on-surface">Notifikasi Status Real-time</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Pembaruan status otomatis dari Menunggu Pembayaran hingga Sukses dikirim via WhatsApp & halaman riwayat.
                  </p>
                </div>
              </div>
              <div className="p-gutter-lg rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-md">
                <span className="w-10 h-10 rounded bg-dark-surface-container-high text-dark-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">support_agent</span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-body text-title-md text-dark-on-surface">Penanganan Transaksi Gagal</h3>
                  <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                    Jika supplier mengalami kendala, sistem otomatis melakukan pengecekan ulang atau dibantu Admin.
                  </p>
                </div>
              </div>
            </div>

            <aside className="p-gutter-lg rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-body text-label-md self-start px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container">Program Reseller</span>
                <h3 className="font-headline text-headline-md text-dark-on-surface">Gabung Reseller & Dapat Harga Khusus</h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Nikmati harga modal lebih rendah untuk MLBB, Free Fire, dan PUBG Mobile, kelola saldo deposit, serta pantau perhitungan keuntungan otomatis.
                </p>
              </div>
              <Button variant="primary" className="w-full px-gutter-lg">
                Daftar Akun Reseller
              </Button>
            </aside>
          </section>
        </section>
      </main>

      {/* ===== MOBILE BOTTOM NAV (hanya layar kecil) ===== */}
      <div className="lg:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
