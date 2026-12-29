import { useState, useEffect } from "react"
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

  const filteredProducts =
    typeFilter === "ALL"
      ? gameProducts
      : gameProducts.filter((p) => p.type.trim() === typeFilter)

  const [selected, setSelected] = useState<SupplierProduct | null>(null)
  const [userIdGame, setUserIdGame] = useState("")
  const [serverId, setServerId] = useState("")
  const [latestPrice, setLatestPrice] = useState<number | null>(null)
  const [priceLoading, setPriceLoading] = useState(false)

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

  return (
    <div className="min-h-screen bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Pilih Produk" back />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap gap-gutter-md mb-gutter-md">
            {games.map((g) => (
              <Button
                key={g.id}
                variant={
                  !!gameFilter && normalize(gameFilter) === normalize(g.name)
                    ? "primary"
                    : "secondary"
                }
                size="sm"
                onClick={() => navigate(`/produk?game=${encodeURIComponent(g.name)}`)}
              >
                {g.name}
              </Button>
            ))}
          </div>

          <TypeFilterBar
            availableTypes={availableTypes}
            totalCount={gameProducts.length}
            selectedType={typeFilter}
            onSelectType={setTypeFilter}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">
                  search_off
                </span>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {!gameFilter
                    ? "Pilih game dari daftar di atas untuk memuat produk."
                    : `Produk tidak ditemukan untuk "${gameFilter}".`}
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <Card
                  key={product.buyer_sku_code}
                  className={cn(
                    "cursor-pointer group hover:border-electric hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change border-transparent",
                    selected?.buyer_sku_code === product.buyer_sku_code
                      ? "border-electric shadow-[0_0_0_1px_rgba(37,99,235,0.25)]"
                      : "",
                  )}
                  onClick={() => setSelected(product)}
                >
                  <img
                    src={getGameImage(product.brand, product.product_name, gameFilter)}
                    alt={product.product_name}
                    className="w-14 h-14 rounded-lg object-cover mb-gutter-md border border-dark-outline-variant"
                  />
                  <CardHeader className="pb-gutter-sm">
                    <CardTitle className="text-title-md">
                      {product.product_name}
                    </CardTitle>
                    <Badge variant="secondary">{product.brand}</Badge>
                    <div className="mt-gutter-sm text-body-md font-semibold text-dark-on-surface">
                      {formatRupiah(calcSellingPrice(product.price))}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 flex items-end justify-between">
                    <span className="text-body-sm text-dark-on-surface-variant">
                      {product.type}
                    </span>
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition-all",
                        selected?.buyer_sku_code === product.buyer_sku_code
                          ? "bg-electric text-on-electric"
                          : "bg-dark-surface-container-low border border-dark-outline-variant text-dark-outline-variant",
                      )}
                    >
                      {selected?.buyer_sku_code === product.buyer_sku_code ? "✓" : ""}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {selected && (
            <section className="p-gutter-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-md">
              <CardHeader>
                <CardTitle className="text-title-md">Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <div className="space-y-gutter-md">
                <div className="flex justify-between text-body-sm">
                  <span className="text-dark-on-surface-variant">
                    {selected.product_name}
                  </span>
                  <span className="font-semibold text-dark-on-surface">
                    {formatRupiah(calcSellingPrice(selected.price))}
                  </span>
                </div>
                <div className="flex justify-between text-body-sm text-dark-on-surface-variant">
                  <span>Game</span>
                  <span>{selected.brand}</span>
                </div>
                <div className="pt-gutter-sm border-t border-dark-outline-variant space-y-gutter-sm">
                  <div>
                    <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-gutter-sm uppercase tracking-wider">
                      User ID Game
                    </label>
                    <Input
                      placeholder="Masukkan User ID"
                      value={userIdGame}
                      onChange={(e) => setUserIdGame(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-gutter-sm uppercase tracking-wider">
                      Server / Zone ID (Opsional)
                    </label>
                    <Input
                      placeholder="Contoh: 2001 (jika game butuh Server ID)"
                      value={serverId}
                      onChange={(e) => setServerId(e.target.value)}
                    />
                  </div>
                </div>
                <div className="pt-gutter-sm border-t border-dark-outline-variant">
                  <div className="flex justify-between text-body-sm font-semibold text-dark-on-surface mb-gutter-sm">
                    <span>Total</span>
                    <span>{formatRupiah(total)}</span>
                  </div>
                  <p className="text-body-sm text-dark-outline-variant">
                    Biaya admin sudah termasuk dalam total.
                  </p>
                </div>
                <Button
                  className="w-full py-3"
                  onClick={() => {
                    if (!selected || !userIdGame) return
                    navigate(
                      `/checkout?product=${encodeURIComponent(selected.buyer_sku_code)}&name=${encodeURIComponent(selected.product_name)}&userid=${encodeURIComponent(userIdGame)}&server=${encodeURIComponent(serverId)}&brand=${encodeURIComponent(selected.brand || gameFilter)}&max_price=${total}&supplier_price=${baseTotal}`,
                    )
                  }}
                  disabled={!selected || !userIdGame}
                >
                  Lanjutkan Checkout
                </Button>
              </div>
            </section>
          )}

          {!selected && (
            <div className="text-center py-gutter-xl flex-1">
              <Info className="h-8 w-8 text-dark-outline-variant mx-auto mb-gutter-md" />
              <p className="text-body-sm text-dark-on-surface-variant">
                Pilih sebuah produk untuk memulai pesanan.
              </p>
            </div>
          )}
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
          <div className="max-w-7xl mx-auto">
            <nav className="flex items-center gap-gutter-sm mb-gutter-lg">
              <Link to="/katalog" className="font-body text-label-lg text-dark-on-surface-variant hover:text-on-navy transition-colors duration-state-change ease-state-change">
                Katalog
              </Link>
              <span className="font-body text-label-md text-dark-outline-variant">/</span>
              <span className="font-body text-label-lg text-dark-on-surface">
                Pilih Produk
              </span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <div className="lg:col-span-8 space-y-gutter-lg">
                <div className="flex flex-wrap gap-gutter-md mb-gutter-md">
                  {games.map((g) => (
                    <Button
                      key={g.id}
                      variant={
                        !!gameFilter && normalize(gameFilter) === normalize(g.name)
                          ? "primary"
                          : "secondary"
                      }
                      size="sm"
                      onClick={() => navigate(`/produk?game=${encodeURIComponent(g.name)}`)}
                    >
                      {g.name}
                    </Button>
                  ))}
                </div>

                <TypeFilterBar
                  availableTypes={availableTypes}
                  totalCount={gameProducts.length}
                  selectedType={typeFilter}
                  onSelectType={setTypeFilter}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
                  {filteredProducts.length === 0 ? (
                    <div className="col-span-full flex flex-col items-center justify-center py-gutter-xl">
                      <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">
                        search_off
                      </span>
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        {!gameFilter
                          ? "Pilih game dari daftar di atas untuk memuat produk."
                          : `Produk tidak ditemukan untuk "${gameFilter}".`}
                      </p>
                    </div>
                  ) : (
                    filteredProducts.map((product) => (
                      <Card
                        key={product.buyer_sku_code}
                        className={cn(
                          "cursor-pointer group hover:border-electric hover:bg-dark-surface-container-low transition-colors duration-state-change ease-state-change border-transparent",
                          selected?.buyer_sku_code === product.buyer_sku_code
                            ? "border-electric shadow-[0_0_0_1px_rgba(37,99,235,0.25)]"
                            : "",
                        )}
                        onClick={() => setSelected(product)}
                      >
                        <img
                          src={getGameImage(product.brand, product.product_name, gameFilter)}
                          alt={product.product_name}
                          className="w-14 h-14 rounded-lg object-cover mb-gutter-md border border-dark-outline-variant"
                        />
                        <CardHeader className="pb-gutter-sm">
                          <CardTitle className="text-title-md">
                            {product.product_name}
                          </CardTitle>
                          <Badge variant="secondary">{product.brand}</Badge>
                          <div className="mt-gutter-sm text-body-md font-semibold text-dark-on-surface">
                            {formatRupiah(calcSellingPrice(product.price))}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0 flex items-end justify-between">
                          <span className="text-body-sm text-dark-on-surface-variant">
                            {product.type}
                          </span>
                          <div
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition-all",
                              selected?.buyer_sku_code === product.buyer_sku_code
                                ? "bg-electric text-on-electric"
                                : "bg-dark-surface-container-low border border-dark-outline-variant text-dark-outline-variant",
                            )}
                          >
                            {selected?.buyer_sku_code === product.buyer_sku_code ? "✓" : ""}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              <div className="lg:col-span-4">
                <Card className="sticky top-gutter-lg">
                  <CardHeader>
                    <CardTitle className="text-title-lg">Ringkasan Pesanan</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {selected ? (
                      <div className="space-y-gutter-md">
                        <div className="flex justify-between text-body-sm">
                          <span className="text-dark-on-surface-variant">
                            {selected.product_name}
                          </span>
                          <span className="font-semibold text-dark-on-surface">
                            {formatRupiah(calcSellingPrice(selected.price))}
                          </span>
                        </div>
                        <div className="flex justify-between text-body-sm text-dark-on-surface-variant">
                          <span>Game</span>
                          <span>{selected.brand}</span>
                        </div>
                        <div className="pt-gutter-sm border-t border-dark-outline-variant space-y-gutter-sm">
                          <div>
                            <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-gutter-sm uppercase tracking-wider">
                              User ID Game
                            </label>
                            <Input
                              placeholder="Masukkan User ID"
                              value={userIdGame}
                              onChange={(e) => setUserIdGame(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-label-sm font-semibold text-dark-on-surface-variant mb-gutter-sm uppercase tracking-wider">
                              Server / Zone ID (Opsional)
                            </label>
                            <Input
                              placeholder="Contoh: 2001 (jika game butuh Server ID)"
                              value={serverId}
                              onChange={(e) => setServerId(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="pt-gutter-sm border-t border-dark-outline-variant">
                          <div className="flex justify-between text-body-sm font-semibold text-dark-on-surface mb-gutter-sm">
                            <span>Total</span>
                            <span>{formatRupiah(total)}</span>
                          </div>
                          <p className="text-body-sm text-dark-outline-variant">
                            Biaya admin sudah termasuk dalam total.
                          </p>
                        </div>
                        <Button
                          className="w-full py-3"
                          onClick={() => {
                            if (!selected || !userIdGame) return
                            navigate(
                              `/checkout?product=${encodeURIComponent(selected.buyer_sku_code)}&name=${encodeURIComponent(selected.product_name)}&userid=${encodeURIComponent(userIdGame)}&server=${encodeURIComponent(serverId)}&brand=${encodeURIComponent(selected.brand || gameFilter)}&max_price=${total}&supplier_price=${baseTotal}`,
                            )
                          }}
                          disabled={!selected || !userIdGame}
                        >
                          Lanjutkan Checkout
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-gutter-xl">
                        <Info className="h-8 w-8 text-dark-outline-variant mx-auto mb-gutter-md" />
                        <p className="text-body-sm text-dark-on-surface-variant">
                          Pilih sebuah produk untuk memulai pesanan.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
