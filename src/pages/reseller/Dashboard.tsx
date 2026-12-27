import { useState, useEffect } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { resellerDashboard, listProducts } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

export default function ResellerDashboard() {
  const [saldo, setSaldo] = useState("Rp 0")
  const [totalTx, setTotalTx] = useState(0)
  const [profit, setProfit] = useState("Rp 0")
  const [hemat, setHemat] = useState("0%")
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    resellerDashboard({ userId: "reseller-1" })
      .then((res) => {
        const d: any = res.data.data || {}
        setSaldo(d.balance ? formatRupiah(d.balance) : "Rp 0")
        setTotalTx(d.totalTransactions || 0)
        setProfit(d.profit ? formatRupiah(d.profit) : "Rp 0")
        setHemat(d.discount || "0%")
      })
      .catch(() => {})
      .finally(() => setLoading(false))

    listProducts()
      .then((res) => {
        setProducts(res.data.data || [])
      })
      .catch(() => setProducts([]))
  }, [])

  if (loading) {
    return <div className="min-h-[1024px] flex bg-dark-surface"><div className="text-center py-gutter-xl"><span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span><p className="font-body text-body-md text-dark-on-surface-variant">Memuat...</p></div></div>
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">
      <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between px-2">
            <a href="/" className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">bolt</span>
              </span>
              <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
            </a>
            <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-light-secondary text-light-on-secondary">Reseller</span>
          </div>
          <nav aria-label="Menu Reseller" className="flex flex-col gap-1">
            <a href="#" className="px-3 py-2.5 rounded bg-dark-surface-container-low text-dark-primary font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">dashboard</span> Dashboard Reseller</a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">sell</span> Harga Khusus Reseller</a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance_wallet</span> Saldo Deposit</a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span> Riwayat Transaksi</a>
            <a href="#" className="px-3 py-2.5 rounded text-dark-on-surface-variant hover:bg-dark-surface-container-low hover:text-dark-on-surface font-body text-label-lg flex items-center gap-gutter-sm"><span className="material-symbols-outlined text-title-md" aria-hidden="true">calculate</span> Kalkulator Keuntungan</a>
          </nav>
        </div>
        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
          <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">AR</span>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-dark-on-surface">Aldi Gaming Shop</span>
            <span className="font-body text-body-sm text-dark-on-surface-variant">Reseller Terverifikasi</span>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <h1 className="font-headline text-title-lg text-dark-on-surface">Dashboard Reseller</h1>
          <div className="flex items-center gap-gutter-sm">
            <button type="button" className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"><span className="material-symbols-outlined text-title-md" aria-hidden="true">add_card</span><span className="font-body text-label-lg">Isi Saldo Deposit</span></button>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-stretch">
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Saldo Deposit Reseller</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">account_balance_wallet</span>
              </header>
              <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{saldo}</p>
              <span className="font-body text-body-sm text-success">Siap untuk order otomatis</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Transaksi Bulan Ini</h2>
                <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">shopping_bag</span>
              </header>
              <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{totalTx} Pesanan</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">MLBB, Free Fire & PUBG</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Estimasi Keuntungan</h2>
                <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">trending_up</span>
              </header>
              <p className="font-headline text-headline-md text-success tabular-nums">{profit}</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Selisih harga jual & reseller</span>
            </CardElevated>
            <CardElevated className="h-full">
              <header className="flex items-center justify-between">
                <h2 className="font-body text-label-md text-dark-on-surface-variant">Hemat dari Harga Publik</h2>
                <span className="material-symbols-outlined text-title-md text-dark-secondary" aria-hidden="true">percent</span>
              </header>
              <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{hemat}</p>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Diskon otomatis semua game</span>
            </CardElevated>
          </section>

          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Harga Khusus Reseller</h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">Bandingkan harga modal reseller dengan harga jual eceran untuk menghitung keuntungan per transaksi.</p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button type="button" className="px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md">Mobile Legends</button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">Free Fire</button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">PUBG Mobile</button>
              </div>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead><TableHead className="text-right">Harga Publik</TableHead><TableHead className="text-right">Harga Reseller</TableHead><TableHead className="text-right">Potensi Untung</TableHead><TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => {
                    const pub = p.customerPrice || 0
                    const res = p.resellerPrice || pub * 0.9
                    return (
                      <TableRow key={p.id}>
                        <TableCell><span className="font-body text-body-md text-dark-on-surface">{p.name}</span></TableCell>
                        <TableCell className="text-right"><span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">{formatRupiah(pub)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-body text-label-lg text-dark-primary tabular-nums">{formatRupiah(res)}</span></TableCell>
                        <TableCell className="text-right"><span className="font-body text-label-lg text-success tabular-nums">+ {formatRupiah(pub - res)}</span></TableCell>
                        <TableCell className="text-right"><button type="button" className="px-3 py-1 rounded bg-electric text-on-electric font-body text-label-md hover:bg-navy">Order</button></TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
