import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listAdminTransactions, updateAdminTransactionStatus } from "@/lib/apiService"
import { useAuthStore } from "@/store"
import { formatRupiah } from "@/lib/utils"

export default function AdminFailed() {
  const { user } = useAuthStore()
  const [failed, setFailed] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchFailed = () => {
    setLoading(true)
    listAdminTransactions()
      .then((res) => {
        const all = Array.isArray(res.data?.data) ? res.data.data : []
        setFailed(all.filter((t: any) => t.status === "FAILED"))
      })
      .catch(() => setFailed([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchFailed()
  }, [])

  const markRefunded = async (id: string) => {
    if (!user?.id) return
    await updateAdminTransactionStatus(id, { status: "REFUNDED", adminId: user.id })
    fetchFailed()
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Transaksi Gagal</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Investigasi dan penandaan refund untuk transaksi yang gagal diproses supplier.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchFailed}>
          Muat Ulang
        </Button>
      </header>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Daftar Transaksi Gagal ({failed.length})</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Pelanggan</TableHead>
                <TableHead>Game</TableHead>
                <TableHead>Produk</TableHead>
                <TableHead className="text-right">Jumlah</TableHead>
                <TableHead>Alasan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Memuat...</td>
                </TableRow>
              ) : failed.length === 0 ? (
                <TableRow>
                  <td colSpan={8} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">Tidak ada transaksi gagal.</td>
                </TableRow>
              ) : (
                failed.map((f) => (
                  <TableRow key={f.id}>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{f.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{f.user?.name || f.user?.email || "Guest"}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{f.game?.name || "-"}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{f.product?.name || f.productId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(f.customerPrice)}</span></TableCell>
                    <TableCell><span className="font-body text-body-sm text-dark-on-surface-variant">{f.failedReason || "-"}</span></TableCell>
                    <TableCell><Badge variant="error">{f.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button type="button" size="sm" variant="secondary" onClick={() => markRefunded(f.id)}>
                        Tandai Refund
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </table>
        </div>
      </section>
    </div>
  )
}
