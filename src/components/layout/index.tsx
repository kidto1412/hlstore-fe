"use client"

import { Link, useNavigate, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"

export function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const role = String(user?.role || "").toLowerCase()
  const isCustomer = role === "customer"

  return (
    <header className="sticky top-0 z-30 bg-navy border-b border-navy-surface">
      <div className="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-xl">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <img src="/images/logo.jpeg" alt="HLSTORE" className="w-9 h-9 rounded-md object-cover border border-navy-surface" />
            <span className="font-headline text-title-lg text-on-navy">HLSTORE</span>
          </Link>
          <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-gutter-lg">
            <a
              href="#"
              className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change"
              onClick={(e) => { e.preventDefault(); navigate("/katalog") }}
            >
              Katalog Game
            </a>
            <a
              href="#"
              className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change"
              onClick={(e) => { e.preventDefault(); navigate("/history") }}
            >
              Cek Transaksi
            </a>
            <a
              href="#"
              className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change"
            >
              Harga Reseller
            </a>
            <a
              href="#"
              className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change"
              onClick={(e) => { e.preventDefault(); navigate("/bantuan") }}
            >
              Bantuan
            </a>
            <a
              href="#"
              className="font-body text-label-lg text-on-navy-muted hover:text-on-navy transition-colors duration-state-change"
              onClick={(e) => { e.preventDefault(); navigate("/berita") }}
            >
              Berita
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-gutter-sm">
          {user ? (
            <div className="flex items-center gap-2 ml-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-navy-surface text-on-navy border border-navy-surface font-body hover:bg-electric hover:text-on-electric transition-colors duration-state-change ease-state-change focus:outline-none focus:ring-2 focus:ring-electric focus:ring-offset-2 focus:ring-offset-navy">
                    <span className="hidden sm:block">{user.name}</span>
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-electric text-on-electric font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
                    <span className="text-sm font-semibold text-on-navy truncate">{user.name}</span>
                    {user.email && (
                      <span className="text-xs font-normal text-dark-on-surface-variant truncate">{user.email}</span>
                    )}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/profile")}>
                    <UserIcon /> Profil Saya
                  </DropdownMenuItem>
                  {role === "owner" && (
                    <>
                      <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/owner/dashboard")}>
                        Dashboard Owner
                      </DropdownMenuItem>
                      <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/owner/transaksi")}>
                        Semua Transaksi (Retry)
                      </DropdownMenuItem>
                    </>
                  )}
                  {(role === "admin" || role === "owner") && (
                    <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/admin/transaksi")}>
                      Panel Admin
                    </DropdownMenuItem>
                  )}
                  {(role === "reseller" || role === "owner") && (
                    <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/reseller/dashboard")}>
                      Panel Reseller
                    </DropdownMenuItem>
                  )}
                  {isCustomer && (
                    <DropdownMenuItem className="flex items-center gap-2.5" onSelect={() => navigate("/history")}>
                      <HistoryIcon /> Riwayat Transaksi
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2.5 text-dark-error hover:bg-dark-error-container/30 hover:text-dark-error focus:bg-dark-error-container/30 focus:text-dark-error"
                    onSelect={() => { logout(); navigate("/login") }}
                  >
                    <LogOutIcon /> Keluar
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-navy-surface text-on-navy border border-navy-surface font-body hover:bg-electric hover:text-on-electric transition-colors duration-state-change ease-state-change"
                onClick={() => navigate("/login")}
              >
                <span className="font-body text-label-lg">Masuk</span>
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded bg-electric text-on-electric font-body hover:bg-navy transition-colors duration-state-change ease-state-change"
                onClick={() => navigate("/register")}
              >
                <span className="font-body text-label-lg">Daftar</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function UserIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
}

function LogOutIcon() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  )
}

export function Footer() {
  return (
    <footer className="bg-navy border-t border-navy-surface mt-auto">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
        <div className="md:col-span-5 flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <img src="/images/logo.jpeg" alt="HLSTORE" className="w-8 h-8 rounded object-cover border border-navy-surface" />
            <span className="font-headline text-title-lg text-on-navy">HLSTORE</span>
          </div>
          <p className="font-body text-body-sm text-on-navy-muted max-w-md">
            Platform top-up game otomatis 24 jam dengan harga transparan dan proses instan untuk Mobile Legends, Free Fire, dan PUBG Mobile.
          </p>
        </div>

        <div className="md:col-span-3 flex flex-col gap-gutter-sm">
          <h4 className="font-body text-label-lg text-on-navy">Layanan</h4>
          <ul className="flex flex-col gap-1.5">
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up Mobile Legends</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up Free Fire</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Top Up PUBG Mobile</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Cek Status Transaksi</a></li>
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-gutter-sm">
          <h4 className="font-body text-label-lg text-on-navy">Bantuan</h4>
          <ul className="flex flex-col gap-1.5">
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Pusat Bantuan</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Lapor Kendala</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Cara Top Up</a></li>
          </ul>
        </div>

        <div className="md:col-span-2 flex flex-col gap-gutter-sm">
          <h4 className="font-body text-label-lg text-on-navy">Akun &amp; Mitra</h4>
          <ul className="flex flex-col gap-1.5">
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Masuk / Daftar</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Riwayat Transaksi</a></li>
            <li><a href="#" className="font-body text-body-sm text-on-navy-muted hover:text-on-navy">Portal Reseller</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-surface">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-2">
          <span className="font-body text-body-sm text-on-navy-muted">
            © 2026 HLSTORE. Layanan Top Up Otomatis 24 Jam.
          </span>
          <span className="font-body text-label-sm text-on-navy-muted">
            QRIS • Virtual Account • E-Wallet
          </span>
        </div>
      </div>
    </footer>
  );
}

function SidebarItem({ to, icon, label, active }: { to: string; icon: React.ReactNode; label: string; active?: boolean }) {
  const location = useLocation()
  const isActive = active ?? location.pathname === to
  return (
    <Link
      to={to}
      className={cn(
        "px-3 py-2 rounded font-body text-label-lg flex items-center gap-gutter-sm transition-colors duration-state-change ease-state-change",
        isActive ? "bg-dark-surface-container-low text-dark-primary" : "text-dark-on-surface-variant hover:bg-dark-surface-container-low",
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  )
}

export function OwnerSidebar() {
  return (
    <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <img src="/images/logo.jpeg" alt="HLSTORE" className="w-8 h-8 rounded object-cover border border-navy-surface" />
            <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
          </Link>
          <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-electric text-on-electric">Owner</span>
        </div>

        <nav aria-label="Menu Owner" className="flex flex-col gap-1">
          <SidebarItem to="/owner/dashboard" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">analytics</span>} label="Dashboard Penjualan" />
          <SidebarItem to="/owner/katalog-game" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">sports_esports</span>} label="Katalog Game" />
          <SidebarItem to="/owner/transaksi" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>} label="Semua Transaksi" />
          <SidebarItem to="/owner/harga" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">inventory_2</span>} label="Produk & Margin" />
          <SidebarItem to="/owner/api" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">api</span>} label="API & Saldo Supplier" />
          <SidebarItem to="/owner/supplier-saldo" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance_wallet</span>} label="Deposit Supplier" />
          <SidebarItem to="/owner/laporan-keuangan" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance</span>} label="Laporan Keuangan" />
          <SidebarItem to="/owner/reseller" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>} label="Kelola Reseller & Admin" />
          <SidebarItem to="/owner/pembayaran" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">payments</span>} label="Metode Pembayaran" />
          <SidebarItem to="/owner/berita" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">newspaper</span>} label="Manajemen Berita" />
        </nav>
      </div>

      <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
        <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">OW</span>
        <div className="flex flex-col min-w-0">
          <span className="font-body text-label-md text-dark-on-surface">Pemilik Utama</span>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Akses Penuh Sistem</span>
        </div>
      </div>
    </aside>
  )
}

export function AdminSidebar() {
  return (
    <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <img src="/images/logo.jpeg" alt="HLSTORE" className="w-8 h-8 rounded object-cover border border-navy-surface" />
            <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
          </Link>
          <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-dark-surface-container text-dark-primary">Admin</span>
        </div>

        <nav aria-label="Menu Admin" className="flex flex-col gap-1">
          <SidebarItem to="/admin/transaksi" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>} label="Transaksi" />
          <SidebarItem to="/admin/keluhan" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">support_agent</span>} label="Komplain Pelanggan" />
          <SidebarItem to="/admin/gagal" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">error</span>} label="Transaksi Gagal" />
          <SidebarItem to="/admin/pelanggan" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">group</span>} label="Data Pelanggan" />
          <SidebarItem to="/admin/laporan" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">summarize</span>} label="Laporan Terbatas" />
          <SidebarItem to="/admin/berita" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">newspaper</span>} label="Manajemen Berita" />
        </nav>

        <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-dark-on-surface">
            <span className="material-symbols-outlined text-title-md text-dark-on-surface-variant" aria-hidden="true">lock</span>
            <span className="font-body text-label-md">Akses Terbatas</span>
          </div>
          <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
            Pengaturan API key, deposit supplier, dan hapus laporan hanya tersedia untuk Owner.
          </p>
        </div>
      </div>

      <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
        <span className="w-9 h-9 rounded-full bg-dark-surface-container text-dark-primary font-headline text-label-lg flex items-center justify-center shrink-0">AD</span>
        <div className="flex flex-col min-w-0">
          <span className="font-body text-label-md text-dark-on-surface">Nadia Putri</span>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Admin Operasional</span>
        </div>
      </div>
    </aside>
  )
}

export function ResellerSidebar() {
  const { user } = useAuthStore()
  const displayName = user?.name || "Reseller"
  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "RS"
  return (
    <aside className="w-64 min-h-[1024px] bg-dark-surface-container-lowest border-r border-dark-outline-variant flex flex-col justify-between p-gutter-md shrink-0">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-gutter-sm">
            <img src="/images/logo.jpeg" alt="HLSTORE" className="w-8 h-8 rounded object-cover border border-navy-surface" />
            <span className="font-headline text-title-lg text-dark-on-surface">HLSTORE</span>
          </Link>
          <span className="font-body text-label-sm px-2 py-0.5 rounded-full bg-dark-secondary text-dark-on-secondary-container">Reseller</span>
        </div>

        <nav aria-label="Menu Reseller" className="flex flex-col gap-1">
          <SidebarItem to="/reseller/dashboard" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">dashboard</span>} label="Dashboard Reseller" />
          <SidebarItem to="/reseller/produk" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">sell</span>} label="Harga Khusus Reseller" />
          <SidebarItem to="/reseller/deposit" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">account_balance_wallet</span>} label="Saldo Deposit" />
          <SidebarItem to="/reseller/history" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">receipt_long</span>} label="Riwayat Transaksi" />
          <SidebarItem to="/reseller/profit" icon={<span className="material-symbols-outlined text-title-md" aria-hidden="true">calculate</span>} label="Kalkulator Keuntungan" />
        </nav>
      </div>

      <div className="p-3 rounded-md bg-dark-surface-container-low border border-dark-outline-variant flex items-center gap-gutter-sm">
        <span className="w-9 h-9 rounded-full bg-electric text-on-electric font-headline text-label-lg flex items-center justify-center shrink-0">{initials}</span>
        <div className="flex flex-col min-w-0">
          <span className="font-body text-label-md text-dark-on-surface truncate">{displayName}</span>
          <span className="font-body text-body-sm text-dark-on-surface-variant">Reseller Terverifikasi</span>
        </div>
      </div>
    </aside>
  )
}
