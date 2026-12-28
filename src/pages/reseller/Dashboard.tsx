import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { CardElevated } from "@/components/ui/card-elevated"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { resellerDashboard } from "@/lib/apiService"
import { formatRupiah } from "@/lib/utils"

export default function ResellerDashboard() {
  const navigate = useNavigate()
  const [balance, setBalance] = useState(0)
  const [totalTx, setTotalTx] = useState(0)
  const [totalSpent, setTotalSpent] = useState(0)
  const [estimatedProfit, setEstimatedProfit] = useState(0)
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    resellerDashboard()
      .then((res) => {
        const d: any = res.data?.data || {}
        setBalance(Number(d.balance || 0))
        setTotalTx(Number(d.totalTransactions || 0))
        setTotalSpent(Number(d.totalSpent || 0))
        setEstimatedProfit(Number(d.estimatedProfit || 0))
        setTransactions(Array.isArray(d.transactions) ? d.transactions : [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="text-center py-gutter-xl">
        <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
        <p className="font-body text-body-md text-dark-on-surface-variant">Memuat dashboard reseller...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Dashboard Reseller</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Ringkasan saldo deposit, transaksi, dan estimasi keuntungan reseller Anda.
          </p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate("/katalog")}>
            Order Top-Up
          </Button>
          <Button type="button" onClick={() => navigate("/reseller/deposit")}>
            Isi Saldo Deposit
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-gutter-md items-stretch">
        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Saldo Deposit</h2>
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">account_balance_wallet</span>
          </header>
          <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{formatRupiah(balance)}</p>
          <span className="font-body text-body-sm text-success">Siap untuk order instan</span>
        </CardElevated>

        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Transaksi</h2>
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">receipt_long</span>
          </header>
          <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{totalTx}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Semua pesanan Anda</span>
        </CardElevated>

        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Total Belanja Sukses</h2>
            <span className="material-symbols-outlined text-title-md text-dark-primary" aria-hidden="true">shopping_cart</span>
          </header>
          <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">{formatRupiah(totalSpent)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Akumulasi modal reseller</span>
        </CardElevated>

        <CardElevated className="h-full">
          <header className="flex items-center justify-between">
            <h2 className="font-body text-label-md text-dark-on-surface-variant">Estimasi Keuntungan</h2>
            <span className="material-symbols-outlined text-title-md text-success" aria-hidden="true">trending_up</span>
          </header>
          <p className="font-headline text-headline-md text-success tabular-nums">{formatRupiah(estimatedProfit)}</p>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Selisih jual publik vs reseller</span>
        </CardElevated>
      </section>

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-dark-on-surface">Transaksi Terbaru</h2>
          <Button type="button" variant="secondary" size="sm" onClick={() => navigate("/reseller/history")}>
            Lihat Semua
          </Button>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Game &amp; Produk</TableHead>
                <TableHead>Tujuan</TableHead>
                <TableHead className="text-right">Harga Reseller</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <td colSpan={5} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Belum ada transaksi. Klik "Order Top-Up" untuk mulai transaksi pertama Anda.
                  </td>
                </TableRow>
              ) : (
                transactions.slice(0, 5).map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface">{tx.orderNumber}</span></TableCell>
                    <TableCell><span className="font-body text-body-md text-dark-on-surface">{tx.product?.name || tx.productId}</span></TableCell>
                    <TableCell><span className="font-mono text-mono-md text-dark-on-surface-variant">{tx.userGameId}</span></TableCell>
                    <TableCell className="text-right"><span className="font-mono text-body-md text-dark-on-surface tabular-nums">{formatRupiah(tx.customerPrice)}</span></TableCell>
                    <TableCell>
                      <Badge variant={tx.status === "SUCCESS" ? "success" : tx.status === "FAILED" ? "error" : "warning"}>
                        {tx.status}
                      </Badge>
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
