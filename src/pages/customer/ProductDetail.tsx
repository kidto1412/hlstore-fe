import { useState, useEffect, useRef } from "react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store"
import { cn } from "@/lib/utils"
import { formatRupiah } from "@/lib/utils"
import {
  tokovoucherProdukByCode,
  listGames,
  getGameMargins,
  type GameMarginRule,
} from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

function getProductItemImage(productName: string, type: string): string {
  const s = `${productName} ${type}`.toLowerCase()
  if (s.includes("twilight")) return "/images/items/twilight-pass.jpg"
  if (s.includes("weekly") || s.includes("wdp")) return "/images/items/weekly-pass.jpg"
  if (s.includes("starlight")) return "/images/items/starlight.jpg"
  if (s.includes("first") || s.includes("2x") || s.includes("double") || s.includes("new id")) {
    return "/images/items/first-topup.jpg"
  }
  if (s.includes("voucher") || s.includes("gift") || s.includes("kode") || s.includes("card")) {
    return "/images/items/voucher.jpg"
  }
  if (s.includes("uc")) return "/images/items/uc.jpg"
  if (s.includes("robux") || s.includes("rbx")) return "/images/items/robux.jpg"
  if (
    s.includes("bundle") ||
    s.includes("paket") ||
    s.includes("chest") ||
    s.includes("box") ||
    s.includes("member") ||
    s.includes("pass") ||
    s.includes("vip") ||
    s.includes("blessing")
  ) {
    return "/images/items/bundle.jpg"
  }
  const numMatch = productName.match(/\d+/)
  const nominal = numMatch ? parseInt(numMatch[0], 10) : 0
  if (nominal >= 2000) return "/images/items/diamond-xl.jpg"
  if (nominal >= 500) return "/images/items/diamond-lg.jpg"
  if (nominal >= 100) return "/images/items/diamond-md.jpg"
  return "/images/items/diamond.jpg"
}

type PromoCategoryKey = "weekly" | "twilight" | "special" | "first" | "promo" | "normal"

const PROMO_CATEGORIES: { key: PromoCategoryKey; title: string; subtitle: string }[] = [
  { key: "weekly", title: "Weekly Diamond Pass", subtitle: "Paket mingguan hemat dengan klaim harian" },
  { key: "twilight", title: "Twilight Pass", subtitle: "Keuntungan spesial level & bonus item" },
  { key: "special", title: "Special Items", subtitle: "Starlight, membership, bundle, & voucher" },
  { key: "first", title: "First Top Up (Double Diamonds)", subtitle: "Bonus top-up pertama / New ID" },
  { key: "promo", title: "Promo & Produk Spesial Lainnya", subtitle: "Penawaran khusus & kategori promo" },
  { key: "normal", title: "Normal Top Up", subtitle: "Nominal reguler semua jumlah" },
]

function classifyProductCategory(product: SupplierProduct): PromoCategoryKey {
  const s = `${product.product_name} ${product.type}`.toLowerCase()
  if (s.includes("twilight")) return "twilight"
  if (s.includes("weekly") || s.includes("wdp")) return "weekly"
  if (s.includes("first") || s.includes("2x") || s.includes("double") || s.includes("new id")) {
    return "first"
  }
  if (
    s.includes("starlight") ||
    s.includes("member") ||
    s.includes("pass") ||
    s.includes("vip") ||
    s.includes("blessing") ||
    s.includes("special") ||
    s.includes("bundle") ||
    s.includes("voucher") ||
    s.includes("gift")
  ) {
    return "special"
  }
  if (
    s.includes("promo") ||
    s.includes("diskon") ||
    s.includes("hemat") ||
    s.includes("event") ||
    s.includes("flash")
  ) {
    return "promo"
  }
  return "normal"
}

function getGameBanner(brand?: string, productName?: string, fallbackGame?: string): string {
  for (const candidate of [brand, productName, fallbackGame]) {
    if (!candidate) continue
    const n = candidate.toLowerCase().replace(/[^a-z0-9]/g, "")
    if (n.includes("mobilelegend") || n.includes("mlbb")) return "/images/banner-ml.jpg?v=3"
    if (n.includes("freefire")) return "/images/banner-ff.jpg"
    if (n.includes("pubg")) return "/images/banner-pubg.jpg"
    if (n.includes("honorofking")) return "/images/banner-hok.jpg"
    if (n.includes("magicchess")) return "/images/banner-mc.jpg"
    if (n.includes("pointblank")) return "/images/banner-pb.jpg"
    if (n.includes("roblox") || n.includes("robux")) return "/images/banner-roblox.jpg"
  }
  return "/images/SLIDER1.jpeg"
}

function getGameImage(brand?: string, productName?: string, fallbackGame?: string): string {
  for (const candidate of [brand, productName, fallbackGame]) {
    if (!candidate) continue
    const n = candidate.toLowerCase().replace(/[^a-z0-9]/g, "")
    if (n.includes("mobilelegend") || n.includes("mlbb")) return "/images/game-ml.png"
    if (n.includes("freefire")) return "/images/game-ff.png"
    if (n.includes("pubg")) return "/images/game-pubg.png"
    if (n.includes("honorofking")) return "/images/game-hok.png"
    if (n.includes("magicchess")) return "/images/game-mc.png"
    if (n.includes("pointblank")) return "/images/game-pb.png"
    if (n.includes("roblox") || n.includes("robux")) return "/images/game-roblox.png"
  }
  return "/images/image_2.png"
}

interface SupplierProduct {
  buyer_sku_code: string
  product_name: string
  brand: string
  category: string
  type: string
  price: number
  desc?: string
  status?: number
}

// Normalisasi response produk Tokovoucher ({ status, rc, message, data: [...] })
// maupun envelope backend ({ status, message, data: { status, data: [...] } }).
function extractProducts(payload: any): SupplierProduct[] {
  const candidates = [
    payload?.data?.data?.data,
    payload?.data?.data,
    payload?.data,
    payload,
  ]
  for (const c of candidates) {
    if (Array.isArray(c)) {
      return c
        .filter((item: any) => item && (item.code || item.buyer_sku_code))
        .map((item: any) => ({
          buyer_sku_code: item.code ?? item.buyer_sku_code,
          product_name: item.nama_produk ?? item.product_name ?? item.code,
          brand: item.operator_produk ?? item.brand ?? "",
          category: item.category_name ?? item.category ?? "",
          type: item.jenis_name ?? item.type ?? "",
          price: Number(item.price ?? 0),
          desc: item.deskripsi ?? item.desc,
          status: item.status,
        }))
    }
  }
  return []
}

interface BackendGame {
  id: string
  code: string
  name: string
  slug?: string
}

const GAME_CODE_TO_TOKOVOUCHER_PREFIX: Record<string, string> = {
  MOBILE_LEGENDS: "ML",
  FREE_FIRE: "FF",
  PUBG_MOBILE: "PUBG",
  HONOR_OF_KING: "HOK",
  MAGIC_CHESS: "MC",
  POINT_BLANK: "PB",
  ROBLOX: "ROBUX",
}

function resolveTokovoucherPrefix(game: BackendGame | undefined, gameName: string): string {
  if (game && GAME_CODE_TO_TOKOVOUCHER_PREFIX[game.code]) {
    return GAME_CODE_TO_TOKOVOUCHER_PREFIX[game.code]
  }
  const norm = normalize(gameName)
  if (norm.includes("mobilelegends")) return "ML"
  if (norm.includes("freefire")) return "FF"
  if (norm.includes("pubg")) return "PUBG"
  if (norm.includes("honorofking")) return "HOK"
  if (norm.includes("magicchess")) return "MC"
  if (norm.includes("pointblank")) return "PB"
  if (norm.includes("roblox")) return "ROBUX"
  return gameName.trim().toUpperCase().slice(0, 6)
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "")
}

function TypeFilterBar({
  availableTypes,
  totalCount,
  selectedType,
  onSelectType,
}: {
  availableTypes: { name: string; count: number }[]
  totalCount: number
  selectedType: string
  onSelectType: (type: string) => void
}) {
  if (availableTypes.length === 0) return null

  return (
    <div className="mb-gutter-md">
      <p className="font-body text-label-sm font-semibold text-dark-on-surface-variant uppercase tracking-wider mb-gutter-sm">
        Jenis Produk
      </p>
      <div className="flex flex-wrap gap-gutter-sm">
        <Button
          variant={selectedType === "ALL" ? "primary" : "secondary"}
          size="sm"
          onClick={() => onSelectType("ALL")}
          className="justify-between"
        >
          <span>Semua</span>
          <span className="ml-1 text-[11px] opacity-80">({totalCount})</span>
        </Button>
        {availableTypes.map(({ name, count }) => (
          <Button
            key={name}
            variant={selectedType === name ? "primary" : "secondary"}
            size="sm"
            onClick={() => onSelectType(name)}
            className="justify-between"
          >
            <span>{name}</span>
            <span className="ml-1 text-[11px] opacity-80">({count})</span>
          </Button>
        ))}
      </div>
    </div>
  )
}

export default function ProductDetail() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  const rawGameParam = searchParams.get("game") ?? ""
  const [games, setGames] = useState<BackendGame[]>([])
  const [margins, setMargins] = useState<GameMarginRule[]>([])
  const [gamesLoading, setGamesLoading] = useState(true)
  const [gameFilter, setGameFilter] = useState(rawGameParam)

  // Ambil daftar game dari backend terlebih dahulu (/api/games).
  // Jika query param berupa UUID game, resolve ke nama game.
  useEffect(() => {
    let cancelled = false
    setGamesLoading(true)
    Promise.all([listGames(), getGameMargins().catch(() => null)])
      .then(([gamesRes, marginsRes]) => {
        if (cancelled) return
        const list: BackendGame[] = Array.isArray(gamesRes.data?.data) ? gamesRes.data.data : []
        setGames(list)
        if (marginsRes?.data?.data && Array.isArray(marginsRes.data.data)) {
          setMargins(marginsRes.data.data)
        }
        const looksLikeUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawGameParam)
        if (looksLikeUuid) {
          const match = list.find((g) => g.id === rawGameParam)
          setGameFilter(match?.name ?? "")
        } else {
          setGameFilter(rawGameParam)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setGames([])
          setGameFilter(rawGameParam)
        }
      })
      .finally(() => {
        if (!cancelled) setGamesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [rawGameParam])

  const [products, setProducts] = useState<SupplierProduct[]>([])
  const [typeFilter, setTypeFilter] = useState<string>("ALL")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Hanya panggil API Tokovoucher setelah user memilih game dari katalog backend.
  useEffect(() => {
    if (gamesLoading) return
    if (!gameFilter) {
      setProducts([])
      setTypeFilter("ALL")
      setLoading(false)
      setError("")
      return
    }

    let cancelled = false
    setLoading(true)
    setError("")
    setSelected(null)
    setTypeFilter("ALL")

    const matchedGame = games.find(
      (g) => normalize(g.name) === normalize(gameFilter) || normalize(g.code) === normalize(gameFilter),
    )
    const prefix = resolveTokovoucherPrefix(matchedGame, gameFilter)

    // Langsung panggil GET /produk/code?member_code=...&signature=...&kode=...
    tokovoucherProdukByCode(prefix)
      .then((res) => {
        if (cancelled) return
        const body = res.data
        const list = extractProducts(body)
        if (list.length === 0) {
          setProducts([])
          setError(
            body?.data?.error_msg ||
              body?.message ||
              `Produk dengan kode "${prefix}" tidak ditemukan di Tokovoucher.`,
          )
          return
        }
        setProducts(list)
      })
      .catch((err) => {
        if (cancelled) return
        setError(
          err.response?.data?.message ||
            err.message ||
            "Gagal memuat daftar produk dari Tokovoucher",
        )
        setProducts([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [gameFilter, games, gamesLoading])

  const gameProducts = !gameFilter
    ? products
    : products.filter((p) => {
        const needle = normalize(gameFilter)
        const brandNorm = normalize(p.brand)
        const nameNorm = normalize(p.product_name)
        if (!brandNorm) return true
        return (
          brandNorm.includes(needle) ||
          needle.includes(brandNorm) ||
          nameNorm.includes(needle)
        )
      })

  const availableTypes = (() => {
    const counts = new Map<string, number>()
    for (const p of gameProducts) {
      const key = p.type.trim()
      if (!key) continue
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
  })()

  const filteredProducts = (
    typeFilter === "ALL"
      ? gameProducts
      : gameProducts.filter((p) => p.type.trim() === typeFilter)
  )
    .slice()
    .sort((a, b) => a.price - b.price)

  const [selected, setSelected] = useState<SupplierProduct | null>(null)
  const [userIdGame, setUserIdGame] = useState("")
  const [serverId, setServerId] = useState("")
  const [latestPrice, setLatestPrice] = useState<number | null>(null)
  const [priceLoading, setPriceLoading] = useState(false)
  const userIdInputRef = useRef<HTMLInputElement>(null)

  // Ambil harga terbaru produk berdasarkan kode dari Tokovoucher (/produk/code)
  useEffect(() => {
    if (!selected) {
      setLatestPrice(null)
      return
    }
    setPriceLoading(true)
    tokovoucherProdukByCode(selected.buyer_sku_code)
      .then((res) => {
        const list = extractProducts(res.data)
        if (list.length > 0) {
          setLatestPrice(list[0].price)
        }
      })
      .catch((err) => {
        console.warn("Gagal mengambil harga terbaru dari Tokovoucher:", err.message)
      })
      .finally(() => setPriceLoading(false))
  }, [selected])

  const activeMargin = margins.find(
    (m) =>
      normalize(m.gameName) === normalize(gameFilter) ||
      normalize(m.gameCode) === normalize(gameFilter),
  )

  const calcSellingPrice = (basePrice: number): number => {
    const pct =
      user?.role === "RESELLER"
        ? (activeMargin?.resellerMarginPct ?? 2)
        : (activeMargin?.publicMarginPct ?? 5)
    const flat = activeMargin?.flatFee ?? 0
    return Math.ceil(basePrice * (1 + pct / 100)) + flat
  }

  const baseTotal = selected ? (latestPrice ?? selected.price) : 0
  const total = selected ? calcSellingPrice(baseTotal) : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">
              hourglass_empty
            </span>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Memuat produk dari Tokovoucher...
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-error mb-gutter-md block">
              error
            </span>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              {error}
            </p>
            <Button
              variant="primary"
              onClick={() => {
                window.location.reload()
              }}
            >
              Coba Lagi
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const handleProceedCheckout = () => {
    if (!selected || !userIdGame.trim()) return
    navigate(
      `/checkout?product=${encodeURIComponent(selected.buyer_sku_code)}&name=${encodeURIComponent(selected.product_name)}&userid=${encodeURIComponent(userIdGame.trim())}&server=${encodeURIComponent(serverId.trim())}&brand=${encodeURIComponent(selected.brand || gameFilter)}&max_price=${total}&supplier_price=${baseTotal}`,
    )
  }

  const heroImage = getGameImage(gameFilter, filteredProducts[0]?.brand, gameFilter)
  const heroBanner = getGameBanner(gameFilter, filteredProducts[0]?.brand, gameFilter)

  return (
    <div className="min-h-screen bg-dark-surface flex flex-col">
      {/* Mobile Header */}
      <div className="lg:hidden">
        <MobileHeader title={gameFilter || "Pilih Produk"} back />
      </div>

      <main className={cn("flex-1 lg:pb-12", selected ? "pb-40" : "pb-24")}>
        {/* Game Cover / Sampul + Header (Ourastore-style) */}
        <section className="border-b border-navy-surface bg-navy">
          {/* Top Full-Width Cover Banner (1344x420 ultra-wide, zero crop) */}
          <div className="relative w-full overflow-hidden bg-dark-surface-container-lowest">
            <img
              src={heroBanner}
              alt={`Sampul ${gameFilter || "Game"}`}
              className="w-full h-auto block"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy to-transparent pointer-events-none"
              aria-hidden="true"
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-5 sm:pb-6 -mt-12 sm:-mt-16">
            <nav className="hidden lg:flex items-center gap-2 mb-3 text-label-md">
              <Link to="/" className="text-white/80 hover:text-white transition-colors drop-shadow">
                Beranda
              </Link>
              <span className="text-white/60">/</span>
              <Link to="/katalog" className="text-white/80 hover:text-white transition-colors drop-shadow">
                Katalog
              </Link>
              <span className="text-white/60">/</span>
              <span className="text-white font-semibold drop-shadow">{gameFilter || "Pilih Produk"}</span>
            </nav>

            <div className="flex items-end gap-4 sm:gap-6">
              <img
                src={heroImage}
                alt={gameFilter || "Game"}
                className="w-20 h-24 sm:w-28 sm:h-32 rounded-xl object-cover border-2 border-electric shadow-2xl shrink-0 bg-dark-surface"
              />
              <div className="flex flex-col gap-1.5 min-w-0 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="success">Proses Otomatis 24 Jam</Badge>
                  {user?.role === "RESELLER" && (
                    <Badge variant="secondary">Harga Khusus Reseller</Badge>
                  )}
                </div>
                <h1 className="font-headline text-headline-md sm:text-headline-lg text-white truncate">
                  {gameFilter || "Pilih Game Favorit"}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-body-sm text-on-navy-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-dark-primary" aria-hidden="true">bolt</span>
                    Pengiriman 1–3 Detik
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-dark-primary" aria-hidden="true">verified_user</span>
                    100% Resmi &amp; Aman
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-dark-primary" aria-hidden="true">support_agent</span>
                    Layanan CS 24 Jam
                  </span>
                </div>
              </div>
            </div>

            {/* Game Switcher Pills */}
            <div className="flex gap-2 overflow-x-auto pt-4 mt-4 border-t border-white/10 pb-1">
              {games.map((g) => {
                const isActive = !!gameFilter && normalize(gameFilter) === normalize(g.name)
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => navigate(`/produk?game=${encodeURIComponent(g.name)}`)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-label-md whitespace-nowrap transition-all border",
                      isActive
                        ? "bg-electric text-on-electric border-electric shadow-md"
                        : "bg-navy-surface/70 text-on-navy-muted border-white/10 hover:text-white hover:border-electric/60",
                    )}
                  >
                    {g.name}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Main 2-Column Checkout Steps */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Step 1 & Step 2 */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Step 1: Masukkan Data Akun */}
            <section className="rounded-xl bg-dark-surface-container-lowest border border-dark-outline-variant overflow-hidden">
              <div className="px-5 py-3.5 bg-navy/60 border-b border-dark-outline-variant flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">
                  1
                </span>
                <div>
                  <h2 className="font-headline text-title-md text-dark-on-surface">
                    Masukkan Data Akun
                  </h2>
                  <p className="text-xs text-dark-on-surface-variant">
                    Pastikan User ID (dan Zone/Server ID jika diminta) sudah benar sebelum order.
                  </p>
                </div>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-1.5 uppercase tracking-wider">
                    User ID Game *
                  </label>
                  <Input
                    ref={userIdInputRef}
                    placeholder="Contoh: 147975279"
                    value={userIdGame}
                    onChange={(e) => setUserIdGame(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-1.5 uppercase tracking-wider">
                    Server / Zone ID (Opsional)
                  </label>
                  <Input
                    placeholder="Contoh: 2001 (khusus game ber-Server ID)"
                    value={serverId}
                    onChange={(e) => setServerId(e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Step 2: Pilih Nominal Top-Up */}
            <section className="rounded-xl bg-dark-surface-container-lowest border border-dark-outline-variant overflow-hidden">
              <div className="px-5 py-3.5 bg-navy/60 border-b border-dark-outline-variant flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">
                    2
                  </span>
                  <div>
                    <h2 className="font-headline text-title-md text-dark-on-surface">
                      Pilih Nominal Top-Up
                    </h2>
                    <p className="text-xs text-dark-on-surface-variant">
                      {filteredProducts.length} item tersedia • Klik item untuk memilih
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex flex-col gap-4">
                <TypeFilterBar
                  availableTypes={availableTypes}
                  totalCount={gameProducts.length}
                  selectedType={typeFilter}
                  onSelectType={setTypeFilter}
                />

                {filteredProducts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-2">
                      search_off
                    </span>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {!gameFilter
                        ? "Pilih game dari daftar di atas untuk memuat produk."
                        : `Produk tidak ditemukan untuk "${gameFilter}".`}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {PROMO_CATEGORIES.map((cat) => {
                      const items = filteredProducts.filter(
                        (p) => classifyProductCategory(p) === cat.key,
                      )
                      if (items.length === 0) return null
                      return (
                        <div key={cat.key} className="flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-white/10">
                            <div>
                              <h3 className="font-headline text-title-sm sm:text-title-md text-dark-on-surface">
                                {cat.title}
                              </h3>
                              <p className="text-[11px] text-dark-on-surface-variant">
                                {cat.subtitle}
                              </p>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-dark-surface-container-high text-[11px] font-semibold text-dark-on-surface-variant shrink-0">
                              {items.length} item
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {items.map((product) => {
                              const isSelected = selected?.buyer_sku_code === product.buyer_sku_code
                              const itemImg = getProductItemImage(product.product_name, product.type)
                              return (
                                <button
                                  key={product.buyer_sku_code}
                                  type="button"
                                  onClick={() => setSelected(product)}
                                  className={cn(
                                    "relative text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5",
                                    isSelected
                                      ? "bg-electric/15 border-electric shadow-[0_0_0_1px_rgba(37,99,235,0.45)]"
                                      : "bg-dark-surface-container-low border-dark-outline-variant hover:border-electric/60 hover:bg-dark-surface-container",
                                  )}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-body text-sm font-semibold text-dark-on-surface leading-snug line-clamp-2">
                                      {product.product_name}
                                    </span>
                                    {isSelected && (
                                      <span className="w-5 h-5 rounded-full bg-electric text-on-electric flex items-center justify-center text-[11px] font-bold shrink-0">
                                        ✓
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-end justify-between gap-2 pt-1 border-t border-white/5">
                                    <div className="min-w-0">
                                      <span className="block font-mono text-sm sm:text-base font-bold text-dark-primary tabular-nums">
                                        {formatRupiah(calcSellingPrice(product.price))}
                                      </span>
                                      {product.type && (
                                        <span className="block text-[10px] text-dark-on-surface-variant truncate">
                                          {product.type}
                                        </span>
                                      )}
                                    </div>
                                    <img
                                      src={itemImg}
                                      alt={product.product_name}
                                      className="w-11 h-11 rounded-lg object-cover shrink-0 border border-white/10"
                                    />
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right: Sticky Ringkasan Pesanan */}
          <div className="lg:col-span-4">
            <Card className="sticky top-6 rounded-xl border-dark-outline-variant bg-dark-surface-container-lowest">
              <CardHeader className="border-b border-dark-outline-variant pb-3">
                <CardTitle className="text-title-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-electric" aria-hidden="true">
                    receipt_long
                  </span>
                  Ringkasan Pesanan
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {selected ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
                      <img
                        src={heroImage}
                        alt={selected.product_name}
                        className="w-12 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-body text-sm font-semibold text-dark-on-surface truncate">
                          {selected.product_name}
                        </p>
                        <p className="text-xs text-dark-on-surface-variant truncate">
                          {selected.brand || gameFilter}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 text-body-sm">
                      <div className="flex justify-between">
                        <span className="text-dark-on-surface-variant">User ID</span>
                        <span className="font-mono text-dark-on-surface">
                          {userIdGame.trim() || "Belum diisi"}
                          {serverId.trim() ? ` (${serverId.trim()})` : ""}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-dark-on-surface-variant">Harga Item</span>
                        <span className="font-mono font-semibold text-dark-on-surface tabular-nums">
                          {priceLoading ? "Mengecek..." : formatRupiah(total)}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-dark-outline-variant">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-body text-label-lg text-dark-on-surface">Total Bayar</span>
                        <span className="font-headline text-title-lg text-dark-primary tabular-nums">
                          {formatRupiah(total)}
                        </span>
                      </div>
                      <p className="text-xs text-dark-outline-variant">
                        Pilih metode pembayaran (QRIS / VA / E-Wallet) di langkah berikutnya.
                      </p>
                    </div>

                    <Button
                      className="w-full py-3 font-semibold"
                      onClick={handleProceedCheckout}
                      disabled={!selected || !userIdGame.trim()}
                    >
                      {!userIdGame.trim() ? "Isi User ID Terlebih Dahulu" : "Beli Sekarang"}
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Info className="h-8 w-8 text-dark-outline-variant mx-auto mb-3" />
                    <p className="text-body-sm text-dark-on-surface-variant">
                      Isi User ID dan pilih nominal top-up untuk melihat ringkasan pesanan.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Payment Bar + Bottom Nav */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex flex-col">
        {selected && (
          <div className="bg-navy border-t border-electric/40 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]">
            <div className="min-w-0 flex-1">
              <p className="font-body text-xs text-on-navy-muted truncate">
                {selected.product_name}
              </p>
              <div className="flex items-baseline gap-2">
                <span className="font-headline text-title-md text-dark-primary tabular-nums">
                  {priceLoading ? "Mengecek..." : formatRupiah(total)}
                </span>
                {!userIdGame.trim() && (
                  <span className="text-[11px] text-amber-400 truncate">
                    • Isi User ID
                  </span>
                )}
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              className="shrink-0 px-4 py-2.5 font-semibold"
              onClick={() => {
                if (!userIdGame.trim()) {
                  userIdInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
                  userIdInputRef.current?.focus()
                  return
                }
                handleProceedCheckout()
              }}
            >
              {!userIdGame.trim() ? "Isi User ID" : "Bayar Sekarang"}
            </Button>
          </div>
        )}
        <BottomNav fixed={false} />
      </div>
    </div>
  )
}
