import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import { getGameMargins, listGames, saveGameMargins, type GameMarginRule } from "@/lib/apiService"

const SAMPLE_MODAL = 20000

export default function OwnerPriceSettings() {
  const [margins, setMargins] = useState<GameMarginRule[]>([])
  const [selectedGameId, setSelectedGameId] = useState<string>("ALL")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null)

  const [globalPublicPct, setGlobalPublicPct] = useState(5)
  const [globalResellerPct, setGlobalResellerPct] = useState(2)
  const [globalFlatFee, setGlobalFlatFee] = useState(0)

  const fetchMargins = async () => {
    setLoading(true)
    try {
      const res = await getGameMargins()
      const list = Array.isArray(res.data?.data) ? res.data.data : []
      if (list.length > 0) {
        setMargins(list)
        return
      }
      // Fallback jika tabel Game masih kosong / endpoint baru belum terisi
      const gamesRes = await listGames()
      const games = Array.isArray(gamesRes.data?.data) ? gamesRes.data.data : []
      setMargins(
        games.map((g: any) => ({
          gameId: g.id,
          gameCode: g.code,
          gameName: g.name,
          publicMarginPct: 5,
          resellerMarginPct: 2,
          flatFee: 0,
        })),
      )
    } catch {
      try {
        const gamesRes = await listGames()
        const games = Array.isArray(gamesRes.data?.data) ? gamesRes.data.data : []
        setMargins(
          games.map((g: any) => ({
            gameId: g.id,
            gameCode: g.code,
            gameName: g.name,
            publicMarginPct: 5,
            resellerMarginPct: 2,
            flatFee: 0,
          })),
        )
        setFeedback({
          type: "err",
          text: "Endpoint /api/owner/margins belum aktif di backend. Pastikan backend di VPS sudah git pull, npm run build, dan pm2 reload.",
        })
      } catch {
        setMargins([])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMargins()
  }, [])

  const updateRow = (gameId: string, field: "publicMarginPct" | "resellerMarginPct" | "flatFee", value: number) => {
    setMargins((prev) =>
      prev.map((m) => (m.gameId === gameId ? { ...m, [field]: Number.isFinite(value) ? value : 0 } : m)),
    )
  }

  const applyGlobal = () => {
    setMargins((prev) =>
      prev.map((m) => ({
        ...m,
        publicMarginPct: globalPublicPct,
        resellerMarginPct: globalResellerPct,
        flatFee: globalFlatFee,
      })),
    )
    setFeedback({
      type: "ok",
      text: "Margin global diterapkan ke semua game di tabel. Klik 'Simpan Semua Margin' untuk menyimpan ke server.",
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setFeedback(null)
    try {
      const res = await saveGameMargins(
        margins.map((m) => ({
          gameId: m.gameId,
          publicMarginPct: m.publicMarginPct,
          resellerMarginPct: m.resellerMarginPct,
          flatFee: m.flatFee,
        })),
      )
      setMargins(Array.isArray(res.data?.data) ? res.data.data : margins)
      setFeedback({
        type: "ok",
        text: "Margin per katalog game berhasil disimpan dan langsung aktif di halaman produk pelanggan.",
      })
    } catch (err: any) {
      setFeedback({
        type: "err",
        text: err.response?.data?.message || err.message || "Gagal menyimpan margin",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">
            Pengaturan Margin per Katalog Game
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Harga jual otomatis dihitung dari modal live Tokovoucher + margin game di bawah ini.
          </p>
        </div>
        <Button type="button" onClick={handleSave} disabled={saving || loading}>
          {saving ? "Menyimpan..." : "Simpan Semua Margin"}
        </Button>
      </header>

      {feedback && (
        <div
          className={`rounded-md border p-3 text-body-sm ${
            feedback.type === "ok"
              ? "border-success bg-success-container text-on-success-container"
              : "border-error bg-error-container text-on-error-container"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Pengaturan Margin Global */}
      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-end">
        <label className="flex flex-col gap-1.5">
          <span className="font-body text-label-md text-dark-on-surface">Default Margin Publik (%)</span>
          <input
            type="number"
            min={0}
            step={0.5}
            value={globalPublicPct}
            onChange={(e) => setGlobalPublicPct(Number(e.target.value))}
            className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-body text-label-md text-dark-on-surface">Default Margin Reseller (%)</span>
          <input
            type="number"
            min={0}
            step={0.5}
            value={globalResellerPct}
            onChange={(e) => setGlobalResellerPct(Number(e.target.value))}
            className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-body text-label-md text-dark-on-surface">Biaya Tetap Tambahan (Rp)</span>
          <input
            type="number"
            min={0}
            step={100}
            value={globalFlatFee}
            onChange={(e) => setGlobalFlatFee(Number(e.target.value))}
            className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
          />
        </label>
        <Button type="button" variant="secondary" onClick={applyGlobal}>
          Terapkan ke Semua Game
        </Button>
      </section>

      {/* Tabel Margin per Game */}
      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              Daftar Margin per Game ({margins.length})
            </h2>
            <select
              value={selectedGameId}
              onChange={(e) => setSelectedGameId(e.target.value)}
              className="px-3 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-sm"
            >
              <option value="ALL">Semua Katalog Game</option>
              {margins.map((m) => (
                <option key={m.gameId} value={m.gameId}>
                  {m.gameName}
                </option>
              ))}
            </select>
          </div>
          <span className="font-body text-body-sm text-dark-on-surface-variant">
            Simulasi dihitung dari contoh modal {formatRupiah(SAMPLE_MODAL)}
          </span>
        </div>

        {loading ? (
          <p className="text-body-md text-dark-on-surface-variant py-6 text-center">Memuat aturan margin...</p>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <TableHeader>
                <TableRow>
                  <TableHead>Katalog Game</TableHead>
                  <TableHead>Margin Publik (%)</TableHead>
                  <TableHead>Margin Reseller (%)</TableHead>
                  <TableHead>Biaya Tetap (Rp)</TableHead>
                  <TableHead className="text-right">Simulasi Publik</TableHead>
                  <TableHead className="text-right">Simulasi Reseller</TableHead>
                  <TableHead className="text-right">Untung Publik</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(selectedGameId === "ALL" ? margins : margins.filter((m) => m.gameId === selectedGameId)).map((m) => {
                  const simPublik = Math.ceil(SAMPLE_MODAL * (1 + m.publicMarginPct / 100)) + m.flatFee
                  const simReseller = Math.ceil(SAMPLE_MODAL * (1 + m.resellerMarginPct / 100)) + m.flatFee
                  const untung = simPublik - SAMPLE_MODAL
                  return (
                    <TableRow key={m.gameId}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md font-medium text-dark-on-surface">{m.gameName}</span>
                          <span className="font-mono text-body-sm text-dark-on-surface-variant">{m.gameCode}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={m.publicMarginPct}
                          onChange={(e) => updateRow(m.gameId, "publicMarginPct", Number(e.target.value))}
                          className="w-24 px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
                        />
                      </TableCell>
                      <TableCell>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={m.resellerMarginPct}
                          onChange={(e) => updateRow(m.gameId, "resellerMarginPct", Number(e.target.value))}
                          className="w-24 px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
                        />
                      </TableCell>
                      <TableCell>
                        <input
                          type="number"
                          min={0}
                          step={100}
                          value={m.flatFee}
                          onChange={(e) => updateRow(m.gameId, "flatFee", Number(e.target.value))}
                          className="w-28 px-2.5 py-1.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(simPublik)}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-mono text-body-md text-dark-primary tabular-nums">{formatRupiah(simReseller)}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="success">+ {formatRupiah(untung)}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
