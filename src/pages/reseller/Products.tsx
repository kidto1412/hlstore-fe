import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import { getGameMargins, tokovoucherProdukByCode, type GameMarginRule } from "@/lib/apiService"

const GAME_PREFIX: Record<string, string> = {
  MOBILE_LEGENDS: "ML",
  FREE_FIRE: "FF",
  PUBG_MOBILE: "PUBG",
  HONOR_OF_KING: "HOK",
  MAGIC_CHESS: "MC",
  POINT_BLANK: "PB",
  ROBLOX: "ROBUX",
}

export default function ResellerProducts() {
  const navigate = useNavigate()
  const [margins, setMargins] = useState<GameMarginRule[]>([])
  const [selectedGame, setSelectedGame] = useState<GameMarginRule | null>(null)
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getGameMargins()
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : []
        setMargins(list)
        if (list.length > 0) setSelectedGame(list[0])
      })
      .catch(() => setMargins([]))
  }, [])

  useEffect(() => {
    if (!selectedGame) return
    const prefix = GAME_PREFIX[selectedGame.gameCode] || "ML"
    setLoading(true)
    tokovoucherProdukByCode(prefix)
      .then((res) => {
        const raw = res.data?.data?.data || res.data?.data || []
        setProducts(Array.isArray(raw) ? raw : [])
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [selectedGame])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Harga Khusus Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Perbandingan langsung Harga Grosir Reseller vs Harga Publik dari Tokovoucher live.
          </p>
        </div>
        {selectedGame && (
          <Button type="button" onClick={() => navigate(`/produk?game=${encodeURIComponent(selectedGame.gameName)}`)}>
            Order {selectedGame.gameName} Sekarang
          </Button>
        )}
      </header>

      <div className="flex flex-wrap gap-2">
        {margins.map((g) => (
          <Button
            key={g.gameId}
            type="button"
            size="sm"
            variant={selectedGame?.gameId === g.gameId ? "primary" : "secondary"}
            onClick={() => setSelectedGame(g)}
          >
            {g.gameName}
          </Button>
        ))}
      </div>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Harga Reseller</TableHead>
                <TableHead className="text-right">Harga Publik</TableHead>
                <TableHead className="text-right">Selisih Hemat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Memuat harga reseller...
                  </td>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <td colSpan={6} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Tidak ada produk untuk game ini.
                  </td>
                </TableRow>
              ) : (
                products.map((p) => {
                  const modal = Number(p.price || 0)
                  const flat = selectedGame?.flatFee ?? 0
                  const resellerPrice = Math.ceil(modal * (1 + (selectedGame?.resellerMarginPct ?? 2) / 100)) + flat
                  const publicPrice = Math.ceil(modal * (1 + (selectedGame?.publicMarginPct ?? 5) / 100)) + flat
                  const hemat = Math.max(0, publicPrice - resellerPrice)
                  return (
                    <TableRow key={p.code}>
                      <TableCell><span className="font-mono text-body-sm text-dark-on-surface-variant">{p.code}</span></TableCell>
                      <TableCell><span className="font-body text-body-md text-dark-on-surface">{p.nama_produk}</span></TableCell>
                      <TableCell className="text-right"><span className="font-mono text-label-lg text-dark-primary tabular-nums">{formatRupiah(resellerPrice)}</span></TableCell>
                      <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface-variant tabular-nums">{formatRupiah(publicPrice)}</span></TableCell>
                      <TableCell className="text-right"><span className="font-mono text-label-md text-success tabular-nums">+{formatRupiah(hemat)}</span></TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => navigate(`/produk?game=${encodeURIComponent(selectedGame?.gameName || "")}`)}
                        >
                          Beli
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </table>
        </div>
      </section>
    </div>
  )
}
