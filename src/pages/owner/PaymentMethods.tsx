import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { listFintarPaymentMethods } from "@/lib/apiService"

interface FintarMethod {
  code: string
  name: string
  type: string
  status: string
}

export default function OwnerPaymentMethods() {
  const [methods, setMethods] = useState<FintarMethod[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchMethods = () => {
    setLoading(true)
    setError("")
    listFintarPaymentMethods()
      .then((res) => {
        const raw = res.data?.data
        const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []
        setMethods(list)
      })
      .catch((err: any) => {
        setError(err.response?.data?.message || err.message || "Gagal mengambil metode pembayaran dari Fintar")
        setMethods([])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchMethods()
  }, [])

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Metode Pembayaran (Fintar)</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Daftar kanal pembayaran live yang aktif pada akun Fintar merchant Anda.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fetchMethods}>
          Muat Ulang dari Fintar
        </Button>
      </header>

      {error && (
        <div className="rounded-md border border-error bg-error-container text-on-error-container p-3 text-body-sm">
          {error}
        </div>
      )}

      <section className="p-gutter-lg rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-lg text-dark-on-surface">
          Kanal Pembayaran Fintar ({methods.length})
        </h2>

        {loading ? (
          <p className="text-body-md text-dark-on-surface-variant py-6 text-center">Memuat kanal pembayaran Fintar...</p>
        ) : methods.length === 0 ? (
          <p className="text-body-md text-dark-on-surface-variant py-6 text-center">Belum ada kanal pembayaran aktif.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {methods.map((m) => {
              const isActive = m.status === "active" || m.status === "Aktif" || !m.status
              return (
                <div
                  key={m.code}
                  className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-center justify-between gap-2"
                >
                  <div className="flex flex-col">
                    <span className="font-body text-label-lg text-dark-on-surface">{m.name || m.code}</span>
                    <span className="font-mono text-body-sm text-dark-on-surface-variant">
                      {m.code} • {m.type}
                    </span>
                  </div>
                  <Badge variant={isActive ? "success" : "warning"}>
                    {isActive ? "Aktif" : m.status}
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
