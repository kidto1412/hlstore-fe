import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { CardInteractive } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"
import { listGames, listPublicNews, type NewsArticle } from "@/lib/apiService"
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
  const [newsList, setNewsList] = useState<NewsArticle[]>([])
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
    Promise.all([
      listGames()
        .then((res) => setGames(res.data.data || []))
        .catch(() => setGames([])),
      listPublicNews({ page: 1, limit: 3 })
        .then((res) => setNewsList(res.data.data?.items || []))
        .catch(() => setNewsList([])),
    ]).finally(() => setLoading(false))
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
                    className="w-full h-auto block"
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

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 items-stretch mt-gutter-md">
            {filteredGames.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">search_off</span>
                <p className="font-body text-body-md text-dark-on-surface-variant">Game tidak ditemukan.</p>
              </div>
            ) : (
              filteredGames.map((game) => (
                <CardInteractive
                  key={game.id}
                  href={`/produk?game=${encodeURIComponent(game.name)}`}
                  className="flex flex-col overflow-hidden rounded-xl border border-dark-outline-variant bg-dark-surface-container-low hover:border-electric transition-all group"
                  onClick={() => navigate(`/produk?game=${encodeURIComponent(game.name)}`)}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={getGameImage(game.name)}
                      alt={game.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-2 sm:p-3 pt-6">
                      <h3 className="font-headline text-xs sm:text-title-sm text-white leading-tight line-clamp-2 text-center">
                        {game.name}
                      </h3>
                    </div>
                  </div>
                </CardInteractive>
              ))
            )}
          </div>
        </section>

        {/* Berita & Promo Terbaru */}
        <section className="px-gutter-lg py-gutter-lg">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-headline text-headline-sm sm:text-headline-md text-dark-on-surface">
                Berita &amp; Promo Terbaru
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Informasi promo diamond, update game, dan pengumuman resmi HLSTORE.
              </p>
            </div>
            <Link
              to="/berita"
              className="text-xs sm:text-sm font-semibold text-electric hover:underline shrink-0"
            >
              Lihat Semua Berita →
            </Link>
          </div>

          {newsList.length === 0 ? (
            <div className="p-6 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low text-center text-sm text-dark-on-surface-variant">
              Belum ada berita atau promo terbaru saat ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {newsList.map((item) => (
                <Link
                  key={item.id}
                  to={`/berita/${item.slug}`}
                  className="group rounded-xl border border-dark-outline-variant bg-dark-surface-container-low hover:border-electric transition-all overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/9] w-full bg-dark-surface-container overflow-hidden">
                    <img
                      src={item.coverImage || "/images/SLIDER1.jpeg"}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1 gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default">{item.category}</Badge>
                      <span className="text-[11px] text-dark-on-surface-variant">
                        {new Date(item.publishedAt || item.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3 className="font-headline text-title-sm sm:text-title-md text-dark-on-surface group-hover:text-electric transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    {item.excerpt && (
                      <p className="font-body text-xs sm:text-body-sm text-dark-on-surface-variant line-clamp-2">
                        {item.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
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
