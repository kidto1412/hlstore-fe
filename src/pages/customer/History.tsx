import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { listTransactions } from "@/lib/apiService"
import type { Transaction } from "@/types"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

const statusFilters = ["Semua", "SUKSES", "DIPROSES", "GAGAL"]

export default function History() {
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("Semua")

  useEffect(() => {
    setLoading(true)
    listTransactions()
      .then((res) => {
        setTransactions(res.data.data || [])
      })
      .catch(() => {
        setTransactions([])
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = filter === "Semua" ? transactions : transactions.filter((tx) => tx.status === filter)

  if (loading) {
    return (
      <div className="min-h-[1024px] flex flex-col bg-dark-surface">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          <div className="text-center py-gutter-xl">
            <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
            <p className="font-body text-body-md text-dark-on-surface-variant">Memuat riwayat...</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-[1024px] flex flex-col bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Riwayat" />
        <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
          {/* Cek Status Transaksi */}
          <section className="p-gutter-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Cek Status Transaksi</h1>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={filtered[0]?.orderNumber || ""}
                placeholder="INV-..."
                className="flex-1 min-w-0 px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md"
              />
              <button type="button" className="px-4 py-2.5 rounded bg-electric text-on-electric font-body text-label-md shrink-0">
                Lacak
              </button>
            </div>
          </section>

          {/* Riwayat Transaksi Cards */}
          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-title-md text-dark-on-surface">Riwayat Transaksi</h2>
            {filtered.map((tx) => (
              <article key={tx.id} className="p-gutter-md rounded-lg bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container">
                    <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>
                    <span className="font-body text-label-sm">Sukses</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                  <span className="font-body text-label-lg text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span>
                </div>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  {tx.userGameId} • {new Date(tx.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </article>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">receipt_long</span>
                <h3 className="font-body text-title-md text-dark-on-surface mb-2">Belum ada transaksi</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                  Mulai transaksi pertama Anda melalui katalog game.
                </p>
              </div>
            )}
          </section>
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
          {/* Cek Status Transaksi Card */}
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h1 className="font-headline text-headline-lg text-dark-on-surface">Cek Status & Riwayat Transaksi</h1>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Pantau pembaruan status transaksi otomatis secara real-time berdasarkan Nomor Invoice atau akun pelanggan Anda.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-sm">
              <label className="flex-1 flex flex-col gap-1.5">
                <span className="font-body text-label-md text-dark-on-surface">Cari Nomor Invoice atau User ID</span>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant absolute left-3 pointer-events-none">
                    search
                  </span>
                  <input
                    type="text"
                    defaultValue={filtered[0]?.orderNumber || ""}
                    placeholder={filtered[0]?.orderNumber || ""}
                    className="w-full pl-10 pr-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
              </label>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
              >
                Lacak Pesanan
              </button>
            </div>

            {/* Highlighted Live Order Detail */}
            <div className="p-gutter-md rounded-md bg-dark-surface-container-low border border-dark-outline-variant grid grid-cols-1 md:grid-cols-5 gap-gutter-md items-center">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Nomor Invoice</span>
                <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">{filtered[0]?.orderNumber || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Produk & Tujuan</span>
                <span className="font-body text-body-md text-dark-on-surface">{filtered[0]?.product?.name || "—"}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Pembayaran</span>
                <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(filtered[0]?.customerPrice || 0)}</span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-md text-dark-on-surface-variant">Status Transaksi</span>
                <Badge
                  variant={
                    filtered[0]?.status === "SUCCESS" ? "success" : filtered[0]?.status === "FAILED" ? "error" : "warning"
                  }
                >
                  {filtered[0]?.status === "SUCCESS" ? "Sukses" : filtered[0]?.status === "FAILED" ? "Gagal" : "Diproses"}
                </Badge>
              </div>
              <div className="flex md:justify-end">
                <span className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">{filtered[0]?.createdAt || "—"}</span>
              </div>
            </div>
          </section>

          {/* Riwayat Transaksi Pelanggan Table */}
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-dark-on-surface">Riwayat Transaksi Terbaru</h2>
              <div className="flex items-center gap-gutter-sm">
                {statusFilters.map((f, i) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={
                      i === 0 || filter === f
                        ? "px-3 py-1.5 rounded-full bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant font-body text-label-md"
                        : "px-3 py-1.5 rounded-full bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md hover:bg-dark-surface-container-low"
                    }
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Waktu</TableHead>
                    <TableHead>Nomor Invoice</TableHead>
                    <TableHead>Game & Produk</TableHead>
                    <TableHead>ID Tujuan</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <span className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
                          {new Date(tx.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-body text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning"}
                        >
                          {tx.status === "SUCCESS" ? "Sukses" : tx.status === "FAILED" ? "Gagal" : "Diproses"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </table>
            </div>

            {filtered.length === 0 && (
              <div className="text-center py-gutter-xl">
                <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">receipt_long</span>
                <h3 className="font-body text-title-md text-dark-on-surface mb-2">Belum ada transaksi</h3>
                <p className="font-body text-body-sm text-dark-on-surface-variant max-w-xs mx-auto">
                  Mulai transaksi pertama Anda melalui katalog game.
                </p>
              </div>
            )}
          </section>
        </main>

        <footer className="bg-navy border-t border-navy-surface mt-auto">
          <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-xl grid grid-cols-1 md:grid-cols-4 gap-gutter-lg">
            <div className="md:col-span-2 flex flex-col gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">bolt</span>
                </span>
                <span className="font-headline text-title-lg text-on-navy">HLSTORE</span>
              </div>
              <p className="font-body text-body-sm text-on-navy-muted max-w-md">
                Platform top-up game otomatis 24 jam dengan integrasi API supplier resmi untuk Mobile Legends, Free Fire, dan PUBG Mobile.
              </p>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <h4 className="font-body text-label-lg text-on-navy">Layanan</h4>
              <ul className="flex flex-col gap-1.5">
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up Mobile Legends</a></li>
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up Free Fire</a></li>
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up PUBG Mobile</a></li>
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Cek Status Transaksi</a></li>
              </ul>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              <h4 className="font-body text-label-lg text-on-navy">Bantuan & Akun</h4>
              <ul className="flex flex-col gap-1.5">
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Pusat Bantuan Pelanggan</a></li>
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Riwayat Transaksi</a></li>
                <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Portal Reseller</a></li>
              </ul>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
