import { useEffect, useState } from "react"
import { TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatRupiah } from "@/lib/utils"
import { tokovoucherMember, listFintarPaymentMethods } from "@/lib/apiService"

interface ApiHealthRow {
  name: string
  detail: string
  latency: string
  status: string
  variant: "success" | "warning" | "error"
}

export default function OwnerSupplierAPI() {
  const [rows, setRows] = useState<ApiHealthRow[]>([])
  const [tokovoucherSaldo, setTokovoucherSaldo] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  const checkAll = async () => {
    setLoading(true)
    const nextRows: ApiHealthRow[] = []

    // 1. Cek Tokovoucher API
    const tvStart = performance.now()
    try {
      const tvRes = await tokovoucherMember()
      const tvMs = Math.round(performance.now() - tvStart)
      const tvBody: any = tvRes.data?.data || tvRes.data
      const saldo = Number(tvBody?.data?.saldo ?? tvBody?.saldo ?? 0)
      const ok = tvBody?.status === 1 || Number.isFinite(saldo)
      setTokovoucherSaldo(Number.isFinite(saldo) ? saldo : null)
      nextRows.push({
        name: "Tokovoucher API (Supplier Top-Up)",
        detail: tvBody?.data?.nama
          ? `Member: ${tvBody.data.nama} • Saldo: ${formatRupiah(saldo)}`
          : tvBody?.error_msg || `Saldo: ${formatRupiah(saldo)}`,
        latency: `${tvMs}ms`,
        status: ok && !tvBody?.error_msg ? "Terhubung" : tvBody?.error_msg || "Bermasalah",
        variant: ok && !tvBody?.error_msg ? (tvMs > 1500 ? "warning" : "success") : "error",
      })
    } catch (err: any) {
      const tvMs = Math.round(performance.now() - tvStart)
      nextRows.push({
        name: "Tokovoucher API (Supplier Top-Up)",
        detail: err.response?.data?.message || err.message || "Gagal terhubung",
        latency: `${tvMs}ms`,
        status: "Terputus",
        variant: "error",
      })
    }

    // 2. Cek Fintar Payment Gateway API
    const fnStart = performance.now()
    try {
      const fnRes = await listFintarPaymentMethods()
      const fnMs = Math.round(performance.now() - fnStart)
      const raw: any = fnRes.data?.data
      const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []
      nextRows.push({
        name: "Fintar Payment Gateway",
        detail: `${list.length} kanal pembayaran aktif`,
        latency: `${fnMs}ms`,
        status: "Terhubung",
        variant: fnMs > 1500 ? "warning" : "success",
      })
    } catch (err: any) {
      const fnMs = Math.round(performance.now() - fnStart)
      nextRows.push({
        name: "Fintar Payment Gateway",
        detail: err.response?.data?.message || err.message || "Gagal terhubung",
        latency: `${fnMs}ms`,
        status: "Terputus",
        variant: "error",
      })
    }

    setRows(nextRows)
    setLoading(false)
  }

  useEffect(() => {
    checkAll()
  }, [])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Koneksi API &amp; Saldo Supplier</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Monitoring live koneksi dan saldo ke Tokovoucher serta Fintar Payment Gateway.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={checkAll} disabled={loading}>
          {loading ? "Mengecek..." : "Ping Ulang API"}
        </Button>
      </header>

      {tokovoucherSaldo !== null && (
        <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex items-center justify-between">
          <div>
            <div className="font-body text-label-md text-dark-on-surface-variant">Saldo Tokovoucher Real-Time</div>
            <div className="font-headline text-headline-lg text-dark-primary tabular-nums">
              {formatRupiah(tokovoucherSaldo)}
            </div>
          </div>
          <Badge variant={tokovoucherSaldo >= 50000 ? "success" : "warning"}>
            {tokovoucherSaldo >= 50000 ? "Saldo Cukup" : "Saldo Menipis — Segera Top-Up"}
          </Badge>
        </section>
      )}

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">Status Koneksi API Live</h2>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <TableHeader>
              <TableRow>
                <TableHead>Layanan API</TableHead>
                <TableHead>Detail</TableHead>
                <TableHead className="text-right">Latensi</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <td colSpan={4} className="px-4 py-6 text-center text-body-sm text-dark-on-surface-variant">
                    Mengecek koneksi API...
                  </td>
                </TableRow>
              ) : (
                rows.map((api) => (
                  <TableRow key={api.name}>
                    <TableCell>
                      <span className="font-body text-body-md font-medium text-dark-on-surface">{api.name}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">{api.detail}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-mono text-mono-md text-dark-on-surface-variant">{api.latency}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={api.variant}>{api.status}</Badge>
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
