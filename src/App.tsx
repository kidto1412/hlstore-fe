import { BrowserRouter, Routes, Route, Navigate, useLocation, Outlet } from "react-router-dom"
import { useAuthStore } from "@/store"
import { Navbar, Footer, AdminSidebar, OwnerSidebar, ResellerSidebar } from "@/components/layout"
import { ToastProvider } from "@/components/ui/toast"

// Customer pages
import Landing from "@/pages/customer/Landing"
import Catalog from "@/pages/customer/Catalog"
import ProductDetail from "@/pages/customer/ProductDetail"
import Checkout from "@/pages/customer/Checkout"
import Login from "@/pages/customer/Login"
import Register from "@/pages/customer/Register"
import Profile from "@/pages/customer/Profile"
import History from "@/pages/customer/History"
import Help from "@/pages/customer/Help"
import NewsList from "@/pages/customer/NewsList"
import NewsDetail from "@/pages/customer/NewsDetail"

// Owner pages
import OwnerDashboard from "@/pages/owner/Dashboard"
import OwnerSales from "@/pages/owner/SalesReports"
import OwnerProfit from "@/pages/owner/ProfitReports"
import OwnerSupplierBalance from "@/pages/owner/SupplierBalance"
import OwnerSupplierAPI from "@/pages/owner/SupplierAPI"
import OwnerPriceSettings from "@/pages/owner/PriceSettings"
import OwnerProductMgmt from "@/pages/owner/ProductManagement"
import OwnerGameManagement from "@/pages/owner/GameManagement"
import OwnerTransactionMgmt from "@/pages/owner/TransactionManagement"
import OwnerAdminMgmt from "@/pages/owner/AdminManagement"
import OwnerResellerMgmt from "@/pages/owner/ResellerManagement"
import OwnerPaymentMethods from "@/pages/owner/PaymentMethods"

// Admin pages
import AdminTransactions from "@/pages/admin/Transactions"
import AdminOrderStatus from "@/pages/admin/OrderStatus"
import AdminCustomerData from "@/pages/admin/CustomerData"
import AdminComplaints from "@/pages/admin/Complaints"
import AdminLimitedReports from "@/pages/admin/LimitedReports"
import AdminFailed from "@/pages/admin/FailedTransactions"
import AdminNewsManagement from "@/pages/admin/NewsManagement"

// Reseller pages
import ResellerRegister from "@/pages/reseller/Register"
import ResellerDashboard from "@/pages/reseller/Dashboard"
import ResellerProducts from "@/pages/reseller/Products"
import ResellerDeposit from "@/pages/reseller/Deposit"
import ResellerHistory from "@/pages/reseller/History"
import ResellerProfit from "@/pages/reseller/Profit"

function RequireAuth({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (
    allowedRoles &&
    user &&
    !allowedRoles.map((r) => r.toLowerCase()).includes(String(user.role).toLowerCase())
  ) {
    return <Navigate to="/" replace />
  }
  return <>{children}</>
}

function AuthLayout() {
  const location = useLocation()
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register"
  if (isAuthPage) return <Outlet />
  return (
    <>
      <div className="hidden lg:block"><Navbar /></div>
      <Outlet />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider />
      <Routes>
        <Route element={<AuthLayout />}>
          {/* Public */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/katalog" element={<Catalog />} />
          <Route path="/produk" element={<ProductDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/bantuan" element={<Help />} />
          <Route path="/berita" element={<NewsList />} />
          <Route path="/berita/:slug" element={<NewsDetail />} />
          <Route path="/history" element={<History />} />
          <Route path="/cek-transaksi" element={<History />} />

          {/* Customer */}
          <Route path="/profile" element={<RequireAuth allowedRoles={["customer", "reseller"]}><Profile /></RequireAuth>} />

          {/* Owner */}
          <Route
            path="/owner/*"
            element={
              <RequireAuth allowedRoles={["owner"]}>
                <div className="flex h-screen overflow-hidden">
                  <OwnerSidebar />
                  <main className="flex-1 overflow-y-auto bg-dark-surface p-6 sm:p-8 lg:p-12">
                    <Routes>
                      <Route index element={<OwnerDashboard />} />
                      <Route path="dashboard" element={<OwnerDashboard />} />
                      <Route path="pemasukan" element={<OwnerSales />} />
                      <Route path="keuntungan" element={<OwnerProfit />} />
                      <Route path="laporan-keuangan" element={<OwnerProfit />} />
                      <Route path="supplier-saldo" element={<OwnerSupplierBalance />} />
                      <Route path="api" element={<OwnerSupplierAPI />} />
                      <Route path="harga" element={<OwnerPriceSettings />} />
                      <Route path="produk" element={<OwnerProductMgmt />} />
                      <Route path="katalog-game" element={<OwnerGameManagement />} />
                      <Route path="transaksi" element={<OwnerTransactionMgmt />} />
                      <Route path="admin" element={<OwnerAdminMgmt />} />
                      <Route path="reseller" element={<OwnerResellerMgmt />} />
                      <Route path="pembayaran" element={<OwnerPaymentMethods />} />
                      <Route path="berita" element={<AdminNewsManagement />} />
                    </Routes>
                  </main>
                </div>
              </RequireAuth>
            }
          />

          {/* Admin */}
          <Route
            path="/admin/*"
            element={
              <RequireAuth allowedRoles={["admin", "owner"]}>
                <div className="flex h-screen overflow-hidden">
                  <AdminSidebar />
                  <main className="flex-1 overflow-y-auto bg-dark-surface p-6 sm:p-8 lg:p-12">
                    <Routes>
                      <Route index element={<AdminTransactions />} />
                      <Route path="transaksi" element={<AdminTransactions />} />
                      <Route path="status" element={<AdminOrderStatus />} />
                      <Route path="pelanggan" element={<AdminCustomerData />} />
                      <Route path="keluhan" element={<AdminComplaints />} />
                      <Route path="laporan" element={<AdminLimitedReports />} />
                      <Route path="gagal" element={<AdminFailed />} />
                      <Route path="berita" element={<AdminNewsManagement />} />
                    </Routes>
                  </main>
                </div>
              </RequireAuth>
            }
          />

          {/* Reseller */}
          <Route path="/reseller/register" element={<ResellerRegister />} />
          <Route
            path="/reseller/*"
            element={
              <RequireAuth allowedRoles={["reseller", "owner"]}>
                <div className="flex h-screen overflow-hidden">
                  <ResellerSidebar />
                  <main className="flex-1 overflow-y-auto bg-dark-surface p-6 sm:p-8 lg:p-12">
                    <Routes>
                      <Route index element={<ResellerDashboard />} />
                      <Route path="dashboard" element={<ResellerDashboard />} />
                      <Route path="produk" element={<ResellerProducts />} />
                      <Route path="deposit" element={<ResellerDeposit />} />
                      <Route path="history" element={<ResellerHistory />} />
                      <Route path="profit" element={<ResellerProfit />} />
                    </Routes>
                  </main>
                </div>
              </RequireAuth>
            }
          />
        </Route>
      </Routes>
      <footer className="mt-auto border-t border-navy-surface bg-navy hidden lg:block">
        <Footer />
      </footer>
    </BrowserRouter>
  )
}
