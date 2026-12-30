import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store"
import { register, registerReseller } from "@/lib/apiService"
import { MobileHeader, BottomNav } from "@/components/mobile/Shell"

type Tab = "pelanggan" | "reseller"

export default function Register() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [tab, setTab] = useState<Tab>("pelanggan")
  const [error, setError] = useState("")

  const [regName, setRegName] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regPhone, setRegPhone] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [regConfirmPassword, setRegConfirmPassword] = useState("")

  const [resellerName, setResellerName] = useState("")
  const [resellerPhone, setResellerPhone] = useState("")
  const [resellerEmail, setResellerEmail] = useState("")
  const [resellerPassword, setResellerPassword] = useState("")
  const [pendingMessage, setPendingMessage] = useState("")

  const roleToPath: Record<string, string> = {
    CUSTOMER: "/",
    OWNER: "/owner/dashboard",
    RESELLER: "/reseller/dashboard",
    ADMIN: "/admin/transaksi",
  }

  const handleRegisterCustomer = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!regName || !regEmail || !regPhone || !regPassword || !regConfirmPassword) {
      setError("Semua field harus diisi")
      return
    }
    if (regPassword !== regConfirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok")
      return
    }
    try {
      const res = await register({
        email: regEmail,
        password: regPassword,
        name: regName,
        phone: regPhone,
        role: "CUSTOMER",
      })
      const payload = res.data.data as any
      const user = payload.user
      const accessToken = payload.token || payload.accessToken || ""
      localStorage.setItem("token", accessToken)
      setAuth(user, accessToken)
      navigate(roleToPath[user.role] || "/")
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Pendaftaran gagal, coba lagi",
      )
    }
  }

  const handleRegisterReseller = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setPendingMessage("")
    if (!resellerName.trim() || !resellerPhone.trim() || !resellerEmail.trim() || !resellerPassword) {
      setError("Semua field harus diisi")
      return
    }
    if (resellerPassword.length < 6) {
      setError("Password minimal 6 karakter")
      return
    }
    try {
      const res = await registerReseller({
        email: resellerEmail.trim(),
        password: resellerPassword,
        name: resellerName.trim(),
        phone: resellerPhone.trim(),
        role: "RESELLER",
      })
      const payload = res.data.data as any
      const user = payload?.user
      const accessToken = payload?.token || payload?.accessToken || ""
      if (payload?.status === "PENDING_APPROVAL" || !accessToken) {
        setPendingMessage(
          payload?.message ||
            "Pendaftaran reseller berhasil! Akun Anda berstatus Menunggu Verifikasi (Pending) oleh Owner.",
        )
        return
      }
      localStorage.setItem("token", accessToken)
      setAuth(user, accessToken)
      navigate(roleToPath[user.role] || "/")
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Pendaftaran reseller gagal, coba lagi",
      )
    }
  }

  const tabClass = (active: boolean) =>
    `py-2 px-2 rounded font-body text-label-md transition-colors duration-state-change ease-state-change ${
      active
        ? "bg-dark-surface-container-lowest text-dark-primary border border-dark-outline-variant"
        : "text-dark-on-surface-variant hover:text-dark-on-surface"
    }`

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface">
      {/* ===== MOBILE VIEW ===== */}
      <div className="lg:hidden flex flex-col h-screen bg-dark-surface">
        <MobileHeader title="Daftar" back />
        <main className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md pb-16 lg:pb-0 flex flex-col gap-gutter-lg">
          <section className="flex flex-col items-center gap-gutter-sm text-center">
            <span className="font-body text-label-md px-3 py-1 rounded-full bg-dark-surface-container-high text-on-navy">
              Portal Akun HLSTORE
            </span>
            <h1 className="font-headline text-headline-md text-dark-on-surface">Daftar Akun</h1>
            <p className="font-body text-body-md text-dark-on-surface-variant max-w-md">
              Daftar sebagai pelanggan atau mitra reseller dengan harga modal khusus.
            </p>
          </section>

          <div
            role="tablist"
            aria-label="Jenis akun"
            className="grid grid-cols-2 gap-1 p-1 rounded bg-dark-surface-container-low border border-dark-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "pelanggan"}
              id="tab-pelanggan"
              onClick={() => setTab("pelanggan")}
              className={tabClass(tab === "pelanggan")}
            >
              Pelanggan
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "reseller"}
              id="tab-reseller"
              onClick={() => setTab("reseller")}
              className={tabClass(tab === "reseller")}
            >
              Reseller
            </button>
          </div>

          <form
            id="panel-pelanggan"
            onSubmit={handleRegisterCustomer}
            className={`flex flex-col gap-gutter-md ${tab !== "pelanggan" ? "hidden" : "flex"}`}
          >
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Nama Lengkap</span>
              <input
                type="text"
                placeholder="Contoh: Rizky Pratama"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Email</span>
              <input
                type="email"
                placeholder="nama@email.com"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp</span>
              <input
                type="tel"
                placeholder="081234567890"
                inputMode="numeric"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Buat Kata Sandi</span>
              <input
                type="password"
                placeholder="Minimal 6 karakter"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Konfirmasi Kata Sandi</span>
              <input
                type="password"
                placeholder="Ulangi kata sandi"
                value={regConfirmPassword}
                onChange={(e) => setRegConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            {error && (
              <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
                {error}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded bg-electric text-on-electric font-body text-label-lg mt-1"
            >
              Daftar Pelanggan
            </button>
          </form>

          <form
            id="panel-reseller"
            onSubmit={handleRegisterReseller}
            className={`flex flex-col gap-gutter-md ${tab !== "reseller" ? "hidden" : "flex"}`}
          >
            <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant">
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Akun Reseller mendapatkan harga modal khusus untuk MLBB, Free Fire, dan PUBG Mobile serta saldo deposit otomatis.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Nama Toko / Usaha</span>
              <input
                type="text"
                placeholder="Contoh: Aldi Gaming Shop"
                value={resellerName}
                onChange={(e) => setResellerName(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp Aktif</span>
              <input
                type="tel"
                placeholder="081234567890"
                inputMode="numeric"
                value={resellerPhone}
                onChange={(e) => setResellerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-body text-label-md text-dark-on-surface">Email & Kata Sandi</span>
              <input
                type="email"
                placeholder="toko@email.com"
                value={resellerEmail}
                onChange={(e) => setResellerEmail(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
              />
              <input
                type="password"
                placeholder="Kata sandi"
                value={resellerPassword}
                onChange={(e) => setResellerPassword(e.target.value)}
                className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric mt-gutter-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded bg-electric text-on-electric font-body text-label-lg mt-1"
            >
              Ajukan Akun Reseller
            </button>
            {pendingMessage && (
              <div className="p-3 rounded-md bg-dark-surface-container-low border border-electric text-body-sm text-dark-on-surface">
                {pendingMessage}
              </div>
            )}
          </form>

          <div className="text-center mt-gutter-md">
            <Button variant="secondary" className="w-full" asChild>
              <Link to="/login">Sudah punya akun? Masuk</Link>
            </Button>
          </div>
        </main>
        <BottomNav />
      </div>

      {/* ===== DESKTOP VIEW ===== */}
      <div className="hidden lg:block">
        <div className="min-h-[1024px] flex flex-col items-center justify-center p-gutter-lg bg-dark-surface">
          <div className="w-full max-w-md flex flex-col gap-gutter-lg">
            <div className="flex flex-col items-center gap-gutter-sm text-center">
              <a href="/" className="flex items-center gap-gutter-sm">
                <img src="/images/logo.jpeg" alt="HLSTORE" className="w-10 h-10 rounded-md object-cover border border-navy-surface" />
                <span className="font-headline text-headline-md text-on-navy">HLSTORE</span>
              </a>
              <p className="font-body text-body-md text-on-navy-muted">
                Daftar sebagai pelanggan atau mitra reseller dengan harga modal khusus.
              </p>
            </div>

            <main className="p-gutter-xl rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant flex flex-col gap-gutter-lg">
              <div role="tablist" aria-label="Jenis akun" className="grid grid-cols-2 gap-1 p-1 rounded bg-dark-surface-container-low border border-dark-outline-variant">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "pelanggan"}
                  id="tab-pelanggan"
                  onClick={() => setTab("pelanggan")}
                  className={tabClass(tab === "pelanggan")}
                >
                  Pelanggan
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "reseller"}
                  id="tab-reseller"
                  onClick={() => setTab("reseller")}
                  className={tabClass(tab === "reseller")}
                >
                  Reseller
                </button>
              </div>

              <form
                id="panel-pelanggan"
                onSubmit={handleRegisterCustomer}
                className={`flex flex-col gap-gutter-md ${tab !== "pelanggan" ? "hidden" : "flex"}`}
              >
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Nama Lengkap</span>
                  <input
                    type="text"
                    placeholder="Contoh: Rizky Pratama"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Email</span>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp</span>
                  <input
                    type="tel"
                    placeholder="081234567890"
                    inputMode="numeric"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Buat Kata Sandi</span>
                  <input
                    type="password"
                    placeholder="Minimal 6 karakter"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Konfirmasi Kata Sandi</span>
                  <input
                    type="password"
                    placeholder="Ulangi kata sandi"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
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
                  <span className="font-body text-label-lg">Daftar Pelanggan</span>
                </button>
              </form>

              <form
                id="panel-reseller"
                onSubmit={handleRegisterReseller}
                className={`flex flex-col gap-gutter-md ${tab !== "reseller" ? "hidden" : "flex"}`}
              >
                <div className="p-3 rounded bg-dark-surface-container border border-dark-outline-variant">
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Akun Reseller mendapatkan harga modal khusus untuk MLBB, Free Fire, dan PUBG Mobile serta saldo deposit otomatis.
                  </p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Nama Toko / Usaha</span>
                  <input
                    type="text"
                    placeholder="Contoh: Aldi Gaming Shop"
                    value={resellerName}
                    onChange={(e) => setResellerName(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Nomor WhatsApp Aktif</span>
                  <input
                    type="tel"
                    placeholder="081234567890"
                    inputMode="numeric"
                    value={resellerPhone}
                    onChange={(e) => setResellerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-mono text-mono-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="font-body text-label-md text-dark-on-surface">Email & Kata Sandi</span>
                  <input
                    type="email"
                    placeholder="toko@email.com"
                    value={resellerEmail}
                    onChange={(e) => setResellerEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric"
                  />
                  <input
                    type="password"
                    placeholder="Kata sandi"
                    value={resellerPassword}
                    onChange={(e) => setResellerPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-dark-surface-container-low border border-dark-outline-variant text-dark-on-surface font-body text-body-md placeholder:text-dark-outline focus:border-electric focus:ring-1 focus:ring-electric mt-gutter-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
                >
                  <span className="font-body text-label-lg">Ajukan Akun Reseller</span>
                </button>
              </form>
            </main>

            <div className="text-center">
              <Button variant="secondary" className="w-full" asChild>
                <Link to="/login">Sudah punya akun? Masuk</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
