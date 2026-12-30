import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  listFintarPaymentMethods,
  getPaymentConfigs,
  savePaymentConfigs,
  getPaymentGatewayStatus,
  type PaymentChannelConfig,
} from "@/lib/apiService"

interface FintarMethod {
  code: string
  name: string
  type: string
  status: string
}

export default function OwnerPaymentMethods() {
  const [methods, setMethods] = useState<FintarMethod[]>([])
  const [configs, setConfigs] = useState<Record<string, PaymentChannelConfig>>({})
  const [gateway, setGateway] = useState<{
    provider: string
    baseUrl: string
    hasApiKey: boolean
    hasWebhookSecret: boolean
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState("")
  const [error, setError] = useState("")

  const fetchMethods = () => {
    setLoading(true)
    setError("")
    Promise.all([
      listFintarPaymentMethods(),
      getPaymentConfigs().catch(() => ({ data: { data: [] } })),
      getPaymentGatewayStatus().catch(() => ({ data: { data: null } })),
    ])
      .then(([fintarRes, cfgRes, gwRes]) => {
        const raw = fintarRes.data?.data
        const list: FintarMethod[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : []
        const withCheckout: FintarMethod[] = [
          ...list,
          ...(list.some((m) => m.code === "checkout")
            ? []
            : [{ code: "checkout", name: "Fintar Checkout", type: "hosted", status: "active" }]),
        ]
        setMethods(withCheckout)

        const cfgList: PaymentChannelConfig[] = Array.isArray(cfgRes.data?.data) ? cfgRes.data.data : []
        const map: Record<string, PaymentChannelConfig> = {}
        for (const m of withCheckout) {
          const code = String(m.code || "").toLowerCase()
          const saved = cfgList.find((c) => c.code === code)
          map[code] = saved ?? { code, isActive: true, adminFee: 0, adminFeePct: 0 }
        }
        setConfigs(map)
        if (gwRes.data?.data) setGateway(gwRes.data.data)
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

  const updateConfig = (code: string, patch: Partial<PaymentChannelConfig>) => {
    const key = code.toLowerCase()
    setConfigs((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { code: key, isActive: true, adminFee: 0, adminFeePct: 0 }),
        ...patch,
      },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setFeedback("")
    setError("")
    try {
      await savePaymentConfigs(Object.values(configs))
      setFeedback("Pengaturan channel pembayaran & biaya admin berhasil disimpan dan langsung aktif di Checkout.")
      fetchMethods()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Gagal menyimpan pengaturan metode pembayaran")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-dark-on-surface">Metode Pembayaran (Fintar)</h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Atur channel pembayaran aktif/nonaktif, biaya admin per channel, dan pantau status payment gateway.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <Button type="button" variant="secondary" size="sm" onClick={fetchMethods}>
            Muat Ulang dari Fintar
          </Button>
          <Button type="button" size="sm" disabled={saving || loading} onClick={handleSave}>
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </header>

      {feedback && (
        <div className="rounded-md border border-success bg-success-container text-on-success-container p-3 text-body-sm">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-error bg-error-container text-on-error-container p-3 text-body-sm">
          {error}
        </div>
      )}

      {gateway && (
        <section className="p-gutter-md rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <div>
            <span className="text-label-sm text-dark-on-surface-variant block">Provider &amp; Base URL</span>
            <span className="font-mono text-body-sm text-dark-on-surface">
              {gateway.provider} • {gateway.baseUrl}
            </span>
          </div>
          <div>
            <span className="text-label-sm text-dark-on-surface-variant block">API Key Fintar</span>
            <Badge variant={gateway.hasApiKey ? "success" : "error"}>
              {gateway.hasApiKey ? "Terpasang (.env)" : "Belum Diatur"}
            </Badge>
          </div>
          <div>
            <span className="text-label-sm text-dark-on-surface-variant block">Webhook Secret (HMAC)</span>
            <Badge variant={gateway.hasWebhookSecret ? "success" : "warning"}>
              {gateway.hasWebhookSecret ? "Aktif & Terverifikasi" : "Belum Diatur"}
            </Badge>
          </div>
        </section>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {methods.map((m) => {
              const code = String(m.code || "").toLowerCase()
              const cfg = configs[code] || { code, isActive: true, adminFee: 0, adminFeePct: 0 }
              return (
                <div
                  key={m.code}
                  className="p-gutter-md rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-body text-label-lg text-dark-on-surface">{m.name || m.code}</span>
                      <span className="font-mono text-body-sm text-dark-on-surface-variant">
                        {m.code} • {m.type}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateConfig(code, { isActive: !cfg.isActive })}
                      className={`px-3 py-1 rounded-full text-label-sm font-semibold ${
                        cfg.isActive
                          ? "bg-success-container text-on-success-container"
                          : "bg-error-container text-on-error-container"
                      }`}
                    >
                      {cfg.isActive ? "Aktif" : "Nonaktif"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dark-outline-variant">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-dark-on-surface-variant">Biaya Admin (Rp)</span>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={cfg.adminFee}
                        onChange={(e) => updateConfig(code, { adminFee: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-full px-2 py-1 rounded bg-dark-surface border border-dark-outline-variant text-dark-on-surface font-mono text-body-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] text-dark-on-surface-variant">Biaya Admin (%)</span>
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={cfg.adminFeePct}
                        onChange={(e) => updateConfig(code, { adminFeePct: Math.max(0, Number(e.target.value) || 0) })}
                        className="w-full px-2 py-1 rounded bg-dark-surface border border-dark-outline-variant text-dark-on-surface font-mono text-body-sm"
                      />
                    </label>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
