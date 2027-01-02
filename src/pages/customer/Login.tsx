import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store"
import { login } from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!email || !password) {
      setError("Email/WA dan kata sandi harus diisi")
      return
    }
    try {
      const res = await login({ email, password })
      const payload = res.data.data as any
      const user = payload.user
      const accessToken = payload.token || payload.accessToken || ""
      localStorage.setItem("token", accessToken)
      setAuth(user, accessToken)
      const roleToPath: Record<string, string> = {
        CUSTOMER: "/",
        OWNER: "/owner/dashboard",
        RESELLER: "/reseller/dashboard",
        ADMIN: "/admin/transaksi",
      }
      navigate(roleToPath[user.role] || "/")
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login gagal, coba lagi",
      )
    }
  }

  return (
    <div className="min-h-[1024px] flex flex-col bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Masuk" back showAuthActions />
        <main className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-lg">
          {/* Brand Intro */}
          <section className="flex flex-col items-center gap-gutter-sm text-center">
            <span className="font-body text-label-md px-3 py-1 rounded-full bg-dark-surface-container-high text-on-navy">
              Portal Akun HLSTORE
            </span>
            <h1 className="font-headline text-headline-md text-dark-on-surface">
              Masuk atau Daftar Akun
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
              Akses riwayat transaksi pelanggan atau daftar akun reseller dengan harga modal khusus.
            </p>
          </section>

          <section className="flex flex-col gap-1">
            <h2 className="font-body text-title-md text-dark-on-surface">Masuk ke Akun</h2>
          </section>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Email atau Nomor WhatsApp</span>
              <input
                type="text"
                placeholder="nama@email.com / 081234567890"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="font-body text-label-md text-dark-on-surface">Kata Sandi</span>
                <a href="#" className="font-body text-label-md text-dark-primary hover:underline" onClick={(e) => e.preventDefault()}>
                  Lupa sandi?
                </a>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2.5 pr-10 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
                {error}
              </div>
            )}

            <button type="submit" className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change">
              <span className="font-body text-label-lg">Masuk ke Akun</span>
            </button>
          </form>

          <div className="mt-gutter-md text-center">
            <Button variant="secondary" className="w-full" asChild>
              <Link to="/register">Daftar Akun Baru</Link>
            </Button>
          </div>
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <div className="min-h-screen flex flex-col bg-dark-surface">
          {/* Top Navy Header */}
          <header className="w-full bg-navy text-on-navy border-b border-navy-surface">
            <div className="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between">
              <Link to="/" className="flex items-center gap-gutter-sm">
                <img src="/images/logo.jpeg" alt="HLSTORE" className="w-9 h-9 rounded-md object-cover border border-navy-surface" />
                <span className="font-headline text-title-lg text-on-navy">HLSTORE</span>
              </Link>
              <a
                href="#"
                className="font-body text-label-md text-on-navy-muted hover:text-on-navy inline-flex items-center gap-1"
                onClick={(e) => { e.preventDefault(); navigate("/") }}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span> Kembali ke Katalog Game
              </a>
            </div>
          </header>

          <div className="flex-1 flex flex-col items-center justify-center p-gutter-lg">
            <div className="w-full max-w-md flex flex-col gap-gutter-lg">
              {/* Brand Intro */}
              <div className="flex flex-col items-center gap-gutter-sm text-center">
                <a href="/" className="flex items-center gap-gutter-sm">
                  <img src="/images/logo.jpeg" alt="HLSTORE" className="w-10 h-10 rounded-md object-cover border border-navy-surface" />
                  <span className="font-headline text-headline-md text-on-navy">HLSTORE</span>
                </a>
                <span className="font-body text-label-md px-3 py-1 rounded-full bg-dark-surface-container-high text-on-navy">
                  Portal Akun HLSTORE
                </span>
                <h1 className="font-headline text-headline-md text-dark-on-surface">
                  Masuk atau Daftar Akun
                </h1>
                <p className="font-body text-body-md text-on-navy-muted max-w-md">
                  Akses riwayat transaksi pelanggan atau daftar akun reseller dengan harga modal khusus.
                </p>
              </div>

              <main className="p-gutter-xl rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-lg">
                <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-dark-on-surface">Email atau Nomor WhatsApp</span>
                    <input
                      type="text"
                      placeholder="nama@email.com / 081234567890"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-label-md text-dark-on-surface">Kata Sandi</span>
                      <a
                        href="#"
                        className="font-body text-label-md text-dark-primary hover:underline"
                        onClick={(e) => e.preventDefault()}
                      >
                        Lupa sandi?
                      </a>
                    </div>
                    <div className="relative flex items-center">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Masukkan kata sandi"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3 py-2 pr-10 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                      />
                      <button
                        type="button"
                        aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {showPassword ? "visibility_off" : "visibility"}
                        </span>
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
                  >
                    <span className="font-body text-label-lg">Masuk ke Akun</span>
                  </button>
                </form>

                <div className="mt-gutter-md flex flex-col gap-gutter-sm text-center">
                  <Button variant="secondary" className="w-full" asChild>
                    <Link to="/register">Daftar Akun Baru</Link>
                  </Button>
                </div>
              </main>

              <div className="text-center">
                <a
                  href="#"
                  className="font-body text-label-md text-on-navy-muted hover:text-on-navy inline-flex items-center gap-1"
                  onClick={(e) => { e.preventDefault(); navigate("/") }}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
                  Kembali ke Katalog Game
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
