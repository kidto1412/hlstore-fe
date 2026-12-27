import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Smartphone, Flame, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CardInteractive } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { listGames } from "@/lib/apiService"
import type { Game } from "@/types"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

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

export default function Catalog() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get("q") || "")
  const [selected, setSelected] = useState<string | null>(searchParams.get("game") || null)
  const [games, setGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listGames()
      .then((res) => {
        setGames(res.data.data || [])
      })
      .catch(() => {
        setGames([])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = games.filter(
    (g) =>
      (!selected ||
        g.code.toLowerCase() === selected.toLowerCase() ||
        g.name.toLowerCase() === selected.toLowerCase()) &&
      (!query || g.name.toLowerCase().includes(query.toLowerCase())),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-headline text-headline-lg text-dark-on-surface mb-gutter-lg">Katalog Game</h2>
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
            <p className="font-body text-body-md text-dark-on-surface-variant">Memuat katalog...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Katalog" />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          <div className="relative">
            <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
            <input
              type="text"
              placeholder="Cari game atau produk..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <div className="flex gap-gutter-sm overflow-x-auto pb-1">
            <Button variant={selected === null ? "primary" : "secondary"} size="sm" onClick={() => setSelected(null)}>
              Semua
            </Button>
            {games.map((g) => (
              <Button
                key={g.id}
                variant={selected === g.code || selected === g.name ? "primary" : "secondary"}
                size="sm"
                onClick={() => setSelected(g.code)}
              >
                {g.name}
              </Button>
            ))}
          </div>

          <h2 className="font-headline text-title-lg text-dark-on-surface mb-gutter-md">Pilih Game</h2>
          <div className="flex flex-col gap-gutter-md">
            {filtered.map((game) => (
              <CardInteractive
                key={game.id}
                href={`/produk?game=${encodeURIComponent(game.name)}`}
                className="flex flex-col overflow-hidden"
              >
                <img src={getGameImage(game.name)} alt={game.name} className="w-full h-44 object-cover border-b border-dark-outline-variant" />
                <div className="p-gutter-md flex flex-col gap-gutter-sm">
                  <header className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-headline text-title-lg text-dark-on-surface">{game.name}</h3>
                      <Badge variant="success">Otomatis</Badge>
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant">{game.category || "Top-up game"}</p>
                  </header>
                  <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-label-md text-dark-on-surface-variant">Mulai dari</span>
                      <span className="font-body text-label-lg text-dark-primary inline-flex items-center gap-1">
                        Top Up <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                      </span>
                    </div>
                  </div>
                </div>
              </CardInteractive>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-gutter-xl">
              <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">search_off</span>
              <h3 className="font-body text-title-md text-dark-on-surface mb-2">Produk tidak ditemukan</h3>
              <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                Coba kata kunci lain atau pilih game berbeda.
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
            <div className="flex flex-col lg:flex-row gap-gutter-md mb-gutter-lg items-end">
              <div className="flex-1 relative">
                <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">search</span>
                <input
                  type="text"
                  placeholder="Cari game atau produk..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
              <div className="flex gap-gutter-sm">
                <Button variant={selected === null ? "primary" : "secondary"} onClick={() => setSelected(null)}>
                  Semua
                </Button>
                {games.map((g) => (
                  <Button
                    key={g.id}
                    variant={
                      selected === g.code || selected === g.name ? "primary" : "secondary"
                    }
                    onClick={() => setSelected(g.code)}
                  >
                    {g.name}
                  </Button>
                ))}
              </div>
            </div>

            <h2 className="font-headline text-headline-lg text-dark-on-surface mb-gutter-lg">Katalog Game</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
              {filtered.map((game) => (
                <CardInteractive
                  key={game.id}
                  href={`/produk?game=${encodeURIComponent(game.name)}`}
                  className="flex flex-col overflow-hidden"
                >
                  <img src={getGameImage(game.name)} alt={game.name} className="w-full h-48 object-cover border-b border-dark-outline-variant" />
                  <div className="p-gutter-lg flex-1 flex flex-col justify-between gap-gutter-md">
                    <header className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline text-title-lg text-dark-on-surface">{game.name}</h3>
                        <Badge variant="success">Otomatis</Badge>
                      </div>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">{game.category || "Top-up game"}</p>
                    </header>
                    <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-label-md text-dark-on-surface-variant">Mulai dari</span>
                        <span className="font-body text-label-lg text-dark-primary inline-flex items-center gap-1">
                          Top Up <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </CardInteractive>
              ))}
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">search_off</span>
                <h3 className="font-body text-title-md text-dark-on-surface mb-2">Produk tidak ditemukan</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                  Coba kata kunci lain atau pilih game berbeda.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
