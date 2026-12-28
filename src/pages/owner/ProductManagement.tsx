import { useState, useEffect } from "react"
import { CardElevated } from "@/components/ui/card-elevated"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { listProducts } from "@/lib/apiService"
import type { Product } from "@/types"

interface ProductRow {
  id: string
  name: string
  gameName: string
  customerPrice: number
  resellerPrice: number | undefined
  ownerMargin: number
  isActive: boolean
}

export default function OwnerProductMgmt() {
  const [products, setProducts] = useState<ProductRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    listProducts()
      .then((res) => {
        const data = (res.data.data || []) as Product[]
        setProducts(
          data.map((p) => ({
            id: p.id,
            name: p.name,
            gameName: p.game?.name || "-",
            customerPrice: p.customerPrice,
            resellerPrice: p.resellerPrice,
            ownerMargin: p.ownerMargin,
            isActive: p.isActive ?? false,
          })),
        )
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="min-h-[1024px] flex bg-dark-surface"><div className="text-center py-gutter-xl"><span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span><p className="font-body text-body-md text-dark-on-surface-variant">Memuat produk...</p></div></div>
  }

  return (
    <div className="min-h-[1024px] flex bg-dark-surface">

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-dark-surface-container-lowest border-b border-dark-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-title-lg text-dark-on-surface">Produk & Harga</h1>
            <p className="font-body text-body-sm text-dark-on-surface-variant">Kelola katalog produk, harga jual, dan margin untuk semua game.</p>
          </div>
        </header>

        <main className="p-gutter-lg flex flex-col gap-gutter-lg">
          <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <button type="button" className="px-3 py-1.5 rounded-full bg-electric text-on-electric font-body text-label-md">Mobile Legends</button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">Free Fire</button>
                <button type="button" className="px-3 py-1.5 rounded-full bg-dark-surface-container-lowest border border-dark-outline-variant text-dark-on-surface-variant font-body text-label-md">PUBG Mobile</button>
              </div>
              <span className="font-body text-body-sm text-dark-on-surface-variant">Daftar produk aktif dari API supplier</span>
            </div>

            <div className="w-full rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU & Produk</TableHead><TableHead className="text-right">Harga Publik</TableHead><TableHead className="text-right">Harga Reseller</TableHead><TableHead className="text-right">Untung</TableHead><TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md text-dark-on-surface">{p.name}</span>
                          <span className="font-mono text-mono-md text-dark-on-surface-variant">{p.id.slice(0, 8)} • {p.gameName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right"><span className="font-body text-body-md text-dark-on-surface-variant tabular-nums">{formatRupiah(p.customerPrice)}</span></TableCell>
                      <TableCell className="text-right"><span className="font-body text-label-lg text-dark-primary tabular-nums">{p.resellerPrice ? formatRupiah(p.resellerPrice) : "-"}</span></TableCell>
                      <TableCell className="text-right"><span className={`font-body text-label-md tabular-nums ${p.ownerMargin >= 0 ? "text-success" : "text-dark-on-surface-variant"}`}>+ {formatRupiah(p.ownerMargin)}</span></TableCell>
                      <TableCell><Badge variant={p.isActive ? "success" : "error"}><span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true"></span>{p.isActive ? "Aktif" : "Nonaktif"}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
