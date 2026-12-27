"use client"

import { Link, useLocation, useNavigate } from "react-router-dom"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface MobileHeaderProps {
  title?: string
  showAuthActions?: boolean
  back?: boolean
}

export function MobileHeader({ title, showAuthActions = false, back = false }: MobileHeaderProps) {
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-30 bg-navy border-b border-navy-surface px-gutter-md h-14 flex items-center justify-between gap-gutter-sm">
        {back ? (
          <Link to="/" aria-label="Kembali" className="w-9 h-9 rounded border border-navy-surface bg-navy-surface text-on-navy flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
          </Link>
        ) : (
          <Link to="/" className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">bolt</span>
            </span>
            {title ? <span className="font-headline text-title-md text-on-navy">{title}</span> : <span className="font-headline text-title-md text-on-navy">HLSTORE</span>}
          </Link>
        )}
        <div className="flex items-center gap-2">
          {back ? null : (
            <button
              type="button"
              className="px-3 py-1.5 rounded bg-electric text-on-electric font-body text-label-md"
              onClick={() => navigate("/login")}
            >
              Masuk
            </button>
          )}
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-9 h-9 rounded border border-navy-surface bg-navy-surface text-on-navy flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">{isMenuOpen ? "close" : "menu"}</span>
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-navy text-on-navy flex flex-col shadow-2xl transform transition-transform duration-300 ease-in-out translate-x-0"
            aria-label="Menu navigasi mobile"
          >
            <div className="p-gutter-lg flex items-center justify-between border-b border-navy-surface">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded bg-electric text-on-electric flex items-center justify-center">
                  <span className="material-symbols-outlined text-title-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">bolt</span>
                </span>
                <span className="font-headline text-title-md text-on-navy">HLSTORE</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                className="w-9 h-9 rounded border border-navy-surface bg-navy-surface text-on-navy flex items-center justify-center"
                aria-label="Tutup menu"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>
            <nav className="flex-1 p-gutter-lg flex flex-col gap-1 overflow-y-auto">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-gutter-md px-3 py-3 rounded-lg text-on-navy hover:bg-navy-surface transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">home</span>
                <span className="font-body text-label-lg">Beranda</span>
              </Link>
              <Link
                to="/history"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-gutter-md px-3 py-3 rounded-lg text-on-navy-muted hover:bg-navy-surface hover:text-on-navy transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">receipt_long</span>
                <span className="font-body text-label-lg">Riwayat Transaksi</span>
              </Link>
              <Link
                to="/reseller/dashboard"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-gutter-md px-3 py-3 rounded-lg text-on-navy-muted hover:bg-navy-surface hover:text-on-navy transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">storefront</span>
                <span className="font-body text-label-lg">Portal Reseller</span>
              </Link>
              <Link
                to="/bantuan"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-gutter-md px-3 py-3 rounded-lg text-on-navy-muted hover:bg-navy-surface hover:text-on-navy transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">help</span>
                <span className="font-body text-label-lg">Bantuan</span>
              </Link>
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-gutter-md px-3 py-3 rounded-lg text-on-navy-muted hover:bg-navy-surface hover:text-on-navy transition-colors duration-state-change border-t border-navy-surface mt-gutter-md pt-gutter-md"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">login</span>
                <span className="font-body text-label-lg">Masuk / Daftar</span>
              </Link>
            </nav>
          </aside>
        </>
      )}
    </>
  )
}

interface MobileLayoutProps {
  children: React.ReactNode
  title?: string
  showAuthActions?: boolean
  back?: boolean
}

// Layout mobile: header atas, konten scrollable di tengah, bottom nav selalu di batas bawah layar
export function MobileLayout({ children, title, showAuthActions = false, back = false }: MobileLayoutProps) {
  return (
    <div className="flex flex-col h-screen bg-dark-surface">
      <MobileHeader title={title} showAuthActions={showAuthActions} back={back} />
      <main className="flex-1 overflow-y-auto px-gutter-md py-gutter-md pb-16">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}

export function BottomNav() {
  const location = useLocation()
  const active = (path: string) => location.pathname === path

  const items = [
    { to: "/", icon: "home", label: "Beranda" },
    { to: "/history", icon: "receipt_long", label: "Transaksi" },
    { to: "/reseller/dashboard", icon: "storefront", label: "Reseller" },
    { to: "/bantuan", icon: "help", label: "Bantuan" },
  ]

  return (
    <nav aria-label="Navigasi bawah" className="fixed bottom-0 left-0 right-0 z-50 bg-dark-surface-container-low border-t border-dark-outline-variant grid grid-cols-4 py-2 px-1 pt-2 shadow-lg">
      {items.map((item) => (
        <Link
          key={item.label}
          to={item.to}
          className={cn(
            "flex flex-col items-center gap-0.5",
            active(item.to) ? "text-dark-primary" : "text-dark-on-surface-variant",
          )}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
          <span className="font-body text-label-sm">{item.label}</span>
        </Link>
      ))}
    </nav>
  )
}
