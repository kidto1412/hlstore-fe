import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/store"
import { registerReseller } from "@/lib/apiService"

export default function ResellerRegister() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [pendingMessage, setPendingMessage] = useState("")
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()

  const roleToPath: Record<string, string> = {
    CUSTOMER: "/",
    OWNER: "/owner/dashboard",
    RESELLER: "/reseller/dashboard",
    ADMIN: "/admin/transaksi",
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setPendingMessage("")
    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError("Semua field wajib diisi")
      return
    }
    if (password.length < 6) {
      setError("Password minimal 6 karakter")
      return
    }
    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok")
      return
    }
    try {
      const res = await registerReseller({
        email: email.trim(),
        password,
        name: name.trim(),
        phone: phone.trim(),
        role: "RESELLER",
      })
      const payload = res.data.data as any
      const token = payload?.token || payload?.accessToken
      if (payload?.status === "PENDING_APPROVAL" || !token) {
        setPendingMessage(
          payload?.message ||
            "Pendaftaran berhasil! Akun reseller Anda berstatus Menunggu Verifikasi (Pending) oleh Owner. Silakan login setelah disetujui.",
        )
        return
      }
      setAuth(payload.user, token)
      navigate(roleToPath[payload.user?.role] || "/")
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Pendaftaran reseller gagal, coba lagi",
      )
    }
  }

  return (
    <div className="min-h-screen bg-dark-surface flex items-center justify-center px-gutter-lg">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-gutter-md text-center mb-gutter-lg">
          <span className="w-10 h-10 rounded bg-electric text-on-electric flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined text-title-lg" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">store</span>
          </span>
          <h2 className="font-headline text-headline-lg text-dark-on-surface">Daftar Akun Reseller</h2>
          <p className="font-body text-body-md text-dark-on-surface-variant">
            Daftar sebagai mitra penjualan dengan harga grosir dan saldo deposit sendiri.
          </p>
        </div>

        <div className="rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant p-gutter-lg">
          <form onSubmit={handleSubmit} className="space-y-gutter-md">
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-dark-on-surface">Nama Lengkap / Nama Toko</span>
              <Input placeholder="Masukkan nama toko" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-dark-on-surface">Email</span>
              <Input type="email" placeholder="nama@email.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-dark-on-surface">Nomor Telepon</span>
              <Input placeholder="08123456789" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-dark-on-surface">Password</span>
              <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-body text-label-md text-dark-on-surface">Konfirmasi Password</span>
              <Input type="password" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            {error && (
              <div className="rounded-md border border-error bg-error-container text-on-error-container p-gutter-sm text-body-sm">
                {error}
              </div>
            )}
            {pendingMessage && (
              <div className="rounded-md border border-electric bg-dark-surface-container-low text-dark-on-surface p-gutter-sm text-body-sm space-y-2">
                <p>{pendingMessage}</p>
                <Button type="button" variant="secondary" size="sm" className="w-full" onClick={() => navigate("/login")}>
                  Ke Halaman Login
                </Button>
              </div>
            )}
            <Button type="submit" variant="primary" className="w-full">
              Daftar <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
            </Button>
          </form>
        </div>

        <div className="mt-gutter-md flex flex-col gap-gutter-sm text-center">
          <Button variant="secondary" className="w-full" asChild>
            <Link to="/login">Masuk ke akun</Link>
          </Button>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Sudah punya akun?{" "}
            <Link to="/login" className="text-dark-primary font-label text-label-lg hover:text-dark-primary transition-colors duration-state-change ease-state-change">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
