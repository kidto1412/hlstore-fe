import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { User, ShieldCheck, CreditCard, History, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatRupiah } from "@/lib/utils"
import { useAuthStore } from "@/store"
import { me } from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

export default function Profile() {
  const { user: storeUser, token, logout } = useAuthStore()
  const [user, setUser] = useState(storeUser ?? null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (!storeUser) return
    setLoading(true)
    me()
      .then((res) => {
        setUser(res.data.data)
      })
      .catch(() => {
        // keep store user if API fails
      })
      .finally(() => setLoading(false))
  }, [storeUser])

  if (loading && !user) {
    return (
      <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
        <div className="max-w-2xl mx-auto text-center py-gutter-xl">
          <span className="material-symbols-outlined text-4xl text-dark-outline-variant mb-gutter-md block">hourglass_empty</span>
          <p className="font-body text-body-md text-dark-on-surface-variant">Memuat profil...</p>
        </div>
      </div>
    )
  }

  const currentUser = user || storeUser

  const desktop = (
    <div className="min-h-screen bg-dark-surface py-gutter-xl px-gutter-lg sm:px-gutter-xl lg:px-gutter-xl">
      <div className="max-w-2xl mx-auto">
        <nav className="flex items-center gap-gutter-sm mb-gutter-lg">
          <Link to="/" className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change ease-state-change">
            Beranda
          </Link>
          <span className="font-body text-label-md text-dark-outline-variant">/</span>
          <span className="font-body text-label-lg text-dark-on-surface">Profil Saya</span>
        </nav>

        <Card className="shadow-sm">
          <CardHeader className="pb-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-dark-surface-container-high text-dark-primary font-bold text-2xl">
                {currentUser?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold text-dark-on-surface">{currentUser?.name || "Pengguna"}</h2>
                <p className="text-sm text-dark-on-surface-variant">{currentUser?.email || "-"}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-gutter-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <Card className="border-dark-outline-variant">
                <CardHeader className="pb-gutter-md flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-dark-on-surface-variant uppercase tracking-wider">Role</div>
                    <div className="text-lg font-bold text-dark-on-surface">{currentUser?.role || "-"}</div>
                  </div>
                  <Badge variant="secondary">{currentUser?.role || "-"}</Badge>
                </CardHeader>
              </Card>
              <Card className="border-dark-outline-variant">
                <CardHeader className="pb-gutter-md flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-dark-on-surface-variant uppercase tracking-wider">Saldo</div>
                    <div className="text-lg font-bold text-dark-on-surface">{formatRupiah(currentUser?.balance ?? 0)}</div>
                  </div>
                  <Badge variant="success">Aktif</Badge>
                </CardHeader>
              </Card>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <NavCard icon={User} label="Edit Profil" desc="Ubah data pribadi dan kontak" onClick={() => {}} />
              <NavCard icon={ShieldCheck} label="Keamanan Akun" desc="Ubah password dan pengaturan" onClick={() => {}} />
              <NavCard icon={CreditCard} label="Metode Pembayaran" desc="Kelola rekening dan e-wallet" onClick={() => {}} />
            </div>

            <div className="pt-gutter-md border-t border-dark-outline-variant">
              <Button variant="outline" className="w-full" onClick={() => navigate("/history")}>
                <History className="mr-2 h-4 w-4" /> Lihat Riwayat Transaksi
              </Button>
            </div>

            <div className="pt-gutter-md border-t border-dark-outline-variant">
              <Button variant="outline" className="w-full" onClick={() => { logout(); navigate("/login") }}>
                <LogOut className="mr-2 h-4 w-4" /> Keluar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const mobile = (
    <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
      <MobileHeader title="Profil" back />
      <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-md">
        <Card className="shadow-sm">
          <CardHeader className="pb-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-dark-surface-container-high text-dark-primary font-bold text-2xl">
                {currentUser?.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-lg font-bold text-dark-on-surface">{currentUser?.name || "Pengguna"}</h2>
                <p className="text-sm text-dark-on-surface-variant">{currentUser?.email || "-"}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-gutter-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <Card className="border-dark-outline-variant">
                <CardHeader className="pb-gutter-md flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-dark-on-surface-variant uppercase tracking-wider">Role</div>
                    <div className="text-lg font-bold text-dark-on-surface">{currentUser?.role || "-"}</div>
                  </div>
                  <Badge variant="secondary">{currentUser?.role || "-"}</Badge>
                </CardHeader>
              </Card>
              <Card className="border-dark-outline-variant">
                <CardHeader className="pb-gutter-md flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-dark-on-surface-variant uppercase tracking-wider">Saldo</div>
                    <div className="text-lg font-bold text-dark-on-surface">{formatRupiah(currentUser?.balance ?? 0)}</div>
                  </div>
                  <Badge variant="success">Aktif</Badge>
                </CardHeader>
              </Card>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
              <NavCard icon={User} label="Edit Profil" desc="Ubah data pribadi dan kontak" onClick={() => {}} />
              <NavCard icon={ShieldCheck} label="Keamanan Akun" desc="Ubah password dan pengaturan" onClick={() => {}} />
              <NavCard icon={CreditCard} label="Metode Pembayaran" desc="Kelola rekening dan e-wallet" onClick={() => {}} />
            </div>

            <div className="pt-gutter-md border-t border-dark-outline-variant">
              <Button variant="outline" className="w-full" onClick={() => navigate("/history")}>
                <History className="mr-2 h-4 w-4" /> Lihat Riwayat Transaksi
              </Button>
            </div>

            <div className="pt-gutter-md border-t border-dark-outline-variant">
              <Button variant="outline" className="w-full" onClick={() => { logout(); navigate("/login") }}>
                <LogOut className="mr-2 h-4 w-4" /> Keluar
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <BottomNav />
    </div>
  )

  return (
    <div className="min-h-screen bg-dark-surface">
      {desktop}
      {mobile}
    </div>
  )
}

function NavCard({
  icon: Icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  desc: string
  onClick: () => void
}) {
  return (
    <Card className="cursor-pointer hover:bg-dark-surface-container-low transition-colors duration-state-change" onClick={onClick}>
      <CardContent className="pt-gutter-lg pb-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-dark-surface-container text-dark-on-surface-variant">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-semibold text-dark-on-surface">{label}</div>
            <div className="text-xs text-dark-on-surface-variant">{desc}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
