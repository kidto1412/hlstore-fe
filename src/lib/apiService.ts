import { api } from './api'
import type {
  ApiResponse,
  AuthResponse,
  Game,
  Payment,
  Product,
  Transaction,
  User,
  UserRole,
  Supplier,
  SupplierBalance,
  RegisterDto,
  LoginDto,
  CreateTransactionDto,
  UpdateUserDto,
  CreateProductDto,
  UpdateProductDto,
  CreateGameDto,
  UpdateGameDto,
} from '@/types'

/* ------------------------------------------------------------------ */
/* Auth                                                               */
/* ------------------------------------------------------------------ */

export function register(dto: RegisterDto) {
  return api.post<ApiResponse<AuthResponse>>('/auth/register', dto)
}

export function login(dto: LoginDto) {
  return api.post<ApiResponse<AuthResponse>>('/auth/login', dto)
}

export function me() {
  return api.get<ApiResponse<User>>('/auth/me')
}

/* ------------------------------------------------------------------ */
/* Games                                                              */
/* ------------------------------------------------------------------ */

export function listGames() {
  return api.get<ApiResponse<Game[]>>('/games')
}

export function getGame(code: string) {
  return api.get<ApiResponse<Game>>(`/games/${code}`);
}

export function listGamesAdmin() {
  return api.get<ApiResponse<Game[]>>('/games/admin/all');
}

export function createGame(dto: CreateGameDto) {
  return api.post<ApiResponse<Game>>('/games', dto);
}

export function updateGame(id: string, dto: UpdateGameDto) {
  return api.patch<ApiResponse<Game>>(`/games/${id}`, dto);
}

export function deleteGame(id: string) {
  return api.delete<ApiResponse<void>>(`/games/${id}`);
}

/* ------------------------------------------------------------------ */
/* Products                                                           */
/* ------------------------------------------------------------------ */

export function listProducts(params?: {
  gameId?: string
  isActive?: boolean
  page?: number
  limit?: number
  search?: string
}) {
  return api.get<ApiResponse<Product[] | PaginatedResponse<Product>>>('/products', { params })
}

export function getProduct(id: string) {
  return api.get<ApiResponse<Product>>(`/products/${id}`)
}

export function createProduct(dto: CreateProductDto) {
  return api.post<ApiResponse<Product>>('/products', dto)
}

export function updateProduct(id: string, dto: UpdateProductDto) {
  return api.patch<ApiResponse<Product>>(`/products/${id}`, dto)
}

export function deleteProduct(id: string) {
  return api.delete<ApiResponse<void>>(`/products/${id}`)
}

/* ------------------------------------------------------------------ */
/* Transactions                                                       */
/* ------------------------------------------------------------------ */

export function createTransaction(dto: CreateTransactionDto) {
  return api.post<ApiResponse<Transaction>>('/transactions', dto)
}

export function listTransactions(params?: {
  userId?: string
  role?: string
  page?: number
  limit?: number
  search?: string
  status?: string
  gameId?: string
}) {
  return api.get<ApiResponse<Transaction[] | PaginatedResponse<Transaction>>>('/transactions', { params })
}

export function getTransaction(id: string) {
  return api.get<ApiResponse<Transaction>>(`/transactions/${id}`)
}

export function updateTransactionStatus(
  id: string,
  body: { status: string; failedReason?: string },
) {
  return api.patch<ApiResponse<Transaction>>(`/transactions/${id}/status`, body)
}

export function processTransaction(id: string, body: { paymentId: string }) {
  return api.post<ApiResponse<Transaction>>(`/transactions/${id}/process`, body)
}

/* ------------------------------------------------------------------ */
/* Payments                                                           */
/* ------------------------------------------------------------------ */

export function listPayments(params?: { transactionId?: string }) {
  return api.get<ApiResponse<Payment[]>>('/payments', { params })
}

export function getPayment(id: string) {
  return api.get<ApiResponse<Payment>>(`/payments/${id}`)
}

export function verifyPayment(id: string, body: { verifiedBy: string }) {
  return api.post<ApiResponse<Payment>>(`/payments/${id}/verify`, body)
}

/* ------------------------------------------------------------------ */
/* Suppliers                                                          */
/* ------------------------------------------------------------------ */

export function listSuppliers() {
  return api.get<ApiResponse<Supplier[]>>('/suppliers')
}

export function getSupplier(id: string) {
  return api.get<ApiResponse<Supplier>>(`/suppliers/${id}`)
}

export function getSupplierBalance(id: string) {
  return api.get<ApiResponse<SupplierBalance>>(`/suppliers/${id}/balance`)
}

export function pingSupplier(id: string) {
  return api.get<ApiResponse<{ ok: boolean }>>(`/suppliers/${id}/ping`)
}

/* ------------------------------------------------------------------ */
/* Resellers                                                          */
/* ------------------------------------------------------------------ */

export function registerReseller(dto: RegisterDto) {
  return api.post<ApiResponse<AuthResponse>>('/resellers/register', dto)
}

export function listResellers() {
  return api.get<ApiResponse<User[]>>('/resellers')
}

export function getReseller(id: string) {
  return api.get<ApiResponse<User>>(`/resellers/${id}`)
}

export function depositReseller(id: string, body: { amount: number }) {
  return api.post<ApiResponse<{ balance: number }>>(`/resellers/${id}/deposit`, body)
}

export function resellerDashboard() {
  return api.get<ApiResponse<any>>('/resellers/me/dashboard')
}

export function createResellerSelfDeposit(body: { amount: number; paymentMethod?: string }) {
  return api.post<ApiResponse<any>>('/resellers/me/deposit', body)
}

export function syncResellerSelfDeposit(depositId: string) {
  return api.post<ApiResponse<any>>(`/resellers/me/deposit/${depositId}/sync`)
}

/* ------------------------------------------------------------------ */
/* Owners                                                             */
/* ------------------------------------------------------------------ */

export function ownerDashboard() {
  return api.get<ApiResponse<any>>('/owner/dashboard')
}

export function ownerSalesReport(body: { startDate: string; endDate: string }) {
  return api.post<ApiResponse<any>>('/owner/sales-report', body)
}

export function ownerProfitReport() {
  return api.get<ApiResponse<any>>('/owner/profit-report')
}

export function ownerListAdmins() {
  return api.get<ApiResponse<any[]>>('/owner/admins')
}

export function ownerCreateAdmin(body: {
  name: string
  email: string
  phone?: string
  password: string
  role?: string
}) {
  return api.post<ApiResponse<any>>('/owner/admins', body)
}

export function ownerUpdateAdmin(
  userId: string,
  body: {
    name?: string
    email?: string
    phone?: string
    role?: string
    isActive?: boolean
  },
) {
  return api.patch<ApiResponse<any>>(`/owner/admins/${userId}`, body)
}

export function ownerResetAdminPassword(userId: string, password: string) {
  return api.post<ApiResponse<any>>(`/owner/admins/${userId}/reset-password`, { password })
}

export function manageAdmin(userId: string, body: { action: string }) {
  return api.post<ApiResponse<any>>(`/owner/admins/${userId}`, body)
}

export function ownerListResellers(params?: {
  page?: number
  limit?: number
  search?: string
  isActive?: string
}) {
  return api.get<ApiResponse<any[] | PaginatedResponse<any>>>('/owner/resellers', { params })
}

export function ownerUpdateResellerStatus(
  resellerId: string,
  body: { action?: 'approve' | 'reject'; isActive?: boolean; role?: string },
) {
  return api.patch<ApiResponse<any>>(`/owner/resellers/${resellerId}/status`, body)
}

export function ownerAdjustResellerBalance(
  resellerId: string,
  body: { mode: 'add' | 'subtract' | 'set'; amount: number },
) {
  return api.post<ApiResponse<any>>(`/owner/resellers/${resellerId}/balance`, body)
}

export function manageReseller(userId: string, body: { action: string }) {
  return api.post<ApiResponse<any>>(`/owner/resellers/${userId}`, body)
}

export function listPaymentMethods() {
  return api.get<ApiResponse<any[]>>('/owner/payment-methods')
}

/* ------------------------------------------------------------------ */
/* Admins                                                             */
/* ------------------------------------------------------------------ */

export function adminListTransactions(params?: {
  page?: number
  limit?: number
  search?: string
  status?: string
  gameId?: string
}) {
  return api.get<ApiResponse<Transaction[] | PaginatedResponse<Transaction>>>('/admin/transactions', { params })
}

export function adminGetTransaction(id: string) {
  return api.get<ApiResponse<Transaction>>(`/admin/transactions/${id}`)
}

export function adminUpdateTransactionStatus(
  id: string,
  body: { status: string; adminId: string },
) {
  return api.patch<ApiResponse<Transaction>>(
    `/admin/transactions/${id}/status`,
    body,
  )
}

export function adminListCustomers(params?: {
  page?: number
  limit?: number
  search?: string
  isActive?: string
}) {
  return api.get<ApiResponse<User[] | PaginatedResponse<User>>>('/admin/customers', { params })
}

export function adminUpdateCustomer(
  id: string,
  body: { name?: string; phone?: string; isActive?: boolean },
) {
  return api.patch<ApiResponse<User>>(`/admin/customers/${id}`, body)
}

export function adminHandleComplaint(
  id: string,
  body: { message: string; adminId: string },
) {
  return api.post<ApiResponse<any>>(`/admin/transactions/${id}/complaint`, body)
}

/* ------------------------------------------------------------------ */
/* Users                                                              */
/* ------------------------------------------------------------------ */

export function listUsers() {
  return api.get<ApiResponse<User[]>>('/users')
}

export function getUser(id: string) {
  return api.get<ApiResponse<User>>(`/users/${id}`)
}

export function updateUser(id: string, dto: UpdateUserDto) {
  return api.patch<ApiResponse<User>>(`/users/${id}`, dto)
}

export function changeUserRole(id: string, body: { role: UserRole }) {
  return api.patch<ApiResponse<User>>(`/users/${id}/role`, body)
}

/* ------------------------------------------------------------------ */
/* Notifications                                                      */
/* ------------------------------------------------------------------ */

export function listNotifications(body: { userId: string }) {
  return api.get<ApiResponse<any[]>>('/notifications', { data: body });
}

export function markNotificationRead(id: string, body: { userId: string }) {
  return api.post<ApiResponse<any>>(`/notifications/${id}/read`, body);
}

/* ------------------------------------------------------------------ */
/* Digiflazz (dinonaktifkan sementara, utamakan Tokovoucher)          */
/* ------------------------------------------------------------------ */

// export interface DigiflazzPriceListDto {
//   cmd: 'prepaid' | 'pasca';
//   code?: string;
//   category?: string;
//   brand?: string;
//   type?: string;
// }
//
// export function digiflazzPriceList(params: DigiflazzPriceListDto) {
//   return api.get<ApiResponse<any>>('/digiflazz/pricelist', { params });
// }
//
// export function digiflazzPriceListPost(dto: DigiflazzPriceListDto) {
//   return api.post<ApiResponse<any>>('/digiflazz/pricelist', dto);
// }
//
// export function digiflazzSyncCatalog(dto: DigiflazzPriceListDto) {
//   return api.post<ApiResponse<any>>('/digiflazz/sync-catalog', dto);
// }
//
// export function digiflazzProductPriceByCode(code: string) {
//   return api.get<ApiResponse<any>>(`/digiflazz/pricelist/${code}`);
// }

/* ------------------------------------------------------------------ */
/* Tokovoucher (https://docs.tokovoucher.net)                         */
/* ------------------------------------------------------------------ */

export function tokovoucherMember() {
  return api.get<ApiResponse<any>>('/tokovoucher/member');
}

export function tokovoucherDeposit(dto: { nominal: number; kode: string }) {
  return api.post<ApiResponse<any>>('/tokovoucher/deposit', dto);
}

export function tokovoucherProdukFull() {
  return api.get<ApiResponse<any>>('/tokovoucher/produk/full');
}

export function tokovoucherProdukByCode(kode: string) {
  return api.get<ApiResponse<any>>(`/tokovoucher/produk/code/${encodeURIComponent(kode)}`);
}

export function tokovoucherProdukCategory() {
  return api.get<ApiResponse<any>>('/tokovoucher/produk/category');
}

export function tokovoucherProdukOperator(categoryId: string) {
  return api.get<ApiResponse<any>>('/tokovoucher/produk/operator', {
    params: { id: categoryId },
  });
}

export function tokovoucherProdukJenis(operatorId: string) {
  return api.get<ApiResponse<any>>('/tokovoucher/produk/jenis', {
    params: { id: operatorId },
  });
}

export function tokovoucherProdukList(idJenis: string) {
  return api.get<ApiResponse<any>>('/tokovoucher/produk/list', {
    params: { id_jenis: idJenis },
  });
}

export function tokovoucherTransaksi(dto: {
  ref_id: string;
  produk: string;
  tujuan: string;
  server_id?: string;
}) {
  return api.post<ApiResponse<any>>('/tokovoucher/transaksi', dto);
}

export function tokovoucherTransaksiStatus(refId: string) {
  return api.get<ApiResponse<any>>('/tokovoucher/transaksi/status', {
    params: { ref_id: refId },
  });
}

export interface CreateTokovoucherOrderDto {
  supplierProductCode: string;
  productName?: string;
  brand?: string;
  price: number;
  supplierPrice?: number;
  userGameId: string;
  userServerId?: string;
  paymentMethod: string;
  customerName?: string;
  customerEmail?: string;
  idempotencyKey?: string;
}

export function createTokovoucherOrder(dto: CreateTokovoucherOrderDto) {
  return api.post<ApiResponse<any>>('/transactions/tokovoucher', dto);
}

export function trackTransaction(orderNumber: string) {
  return api.get<ApiResponse<any>>(`/transactions/track/${encodeURIComponent(orderNumber.trim())}`);
}

export function confirmAndProcessTransaction(transactionId: string) {
  return api.post<ApiResponse<any>>(`/transactions/${transactionId}/confirm-and-process`);
}

export function syncSupplierTransactionStatus(transactionId: string) {
  return api.post<ApiResponse<any>>(`/transactions/${transactionId}/sync-supplier`);
}

/* ------------------------------------------------------------------ */
/* Fintar Payment Gateway                                             */
/* ------------------------------------------------------------------ */

export function listFintarPaymentMethods() {
  return api.get<ApiResponse<any>>('/fintar/payment-methods');
}

export function syncFintarPayment(paymentId: string) {
  return api.post<ApiResponse<any>>(`/payments/${paymentId}/sync-fintar`);
}

/* ------------------------------------------------------------------ */
/* Margin per Katalog Game                                            */
/* ------------------------------------------------------------------ */

export interface GameMarginRule {
  gameId: string;
  gameCode: string;
  gameName: string;
  publicMarginPct: number;
  resellerMarginPct: number;
  flatFee: number;
}

export function getGameMargins() {
  return api.get<ApiResponse<GameMarginRule[]>>('/owner/margins');
}

export function saveGameMargins(margins: Array<Pick<GameMarginRule, 'gameId' | 'publicMarginPct' | 'resellerMarginPct' | 'flatFee'>>) {
  return api.post<ApiResponse<GameMarginRule[]>>('/owner/margins', { margins });
}

/* ------------------------------------------------------------------ */
/* Complaints / Bantuan                                               */
/* ------------------------------------------------------------------ */

export function listAdminTransactions(params?: {
  page?: number
  limit?: number
  search?: string
  status?: string
  gameId?: string
}) {
  return api.get<ApiResponse<any[] | PaginatedResponse<any>>>('/admin/transactions', { params })
}

export function updateAdminTransactionStatus(
  id: string,
  body: { status: string; adminId: string; failedReason?: string },
) {
  return api.patch<ApiResponse<any>>(`/admin/transactions/${id}/status`, body)
}

export function listAdminCustomers(params?: {
  page?: number
  limit?: number
  search?: string
  isActive?: string
}) {
  return api.get<ApiResponse<any[] | PaginatedResponse<any>>>('/admin/customers', { params })
}

export function submitComplaint(dto: {
  orderNumber?: string;
  whatsapp?: string;
  message: string;
}) {
  return api.post<ApiResponse<any>>('/admin/complaints', dto);
}

export function listComplaints(params?: { page?: number; limit?: number }) {
  return api.get<ApiResponse<any[] | PaginatedResponse<any>>>('/admin/complaints', { params });
}

export function replyComplaint(
  id: string,
  reply: string,
  status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED',
) {
  return api.post<ApiResponse<any>>(`/admin/complaints/${id}/reply`, { reply, status });
}

export interface PaymentChannelConfig {
  code: string;
  isActive: boolean;
  adminFee: number;
  adminFeePct: number;
}

export function getPaymentGatewayStatus() {
  return api.get<ApiResponse<{ provider: string; baseUrl: string; hasApiKey: boolean; hasWebhookSecret: boolean }>>('/owner/payment-gateway-status');
}

export function getPaymentConfigs() {
  return api.get<ApiResponse<PaymentChannelConfig[]>>('/owner/payment-configs');
}

export function savePaymentConfigs(configs: PaymentChannelConfig[]) {
  return api.post<ApiResponse<PaymentChannelConfig[]>>('/owner/payment-configs', { configs });
}

/* ------------------------------------------------------------------ */
/* Pagination & News / Berita                                         */
/* ------------------------------------------------------------------ */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export function extractPaginated<T>(payload: T[] | PaginatedResponse<T> | undefined | null): PaginatedResponse<T> {
  if (!payload) {
    return { items: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  }
  if (Array.isArray(payload)) {
    return {
      items: payload,
      pagination: { page: 1, limit: payload.length || 20, total: payload.length, totalPages: 1 },
    };
  }
  return {
    items: Array.isArray(payload.items) ? payload.items : [],
    pagination: payload.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 },
  };
}

export type NewsStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  category: string;
  status: NewsStatus;
  isFeatured: boolean;
  authorId: string | null;
  author?: { id: string; name: string; email?: string } | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export function listPublicNews(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  featured?: boolean;
}) {
  return api.get<ApiResponse<PaginatedResponse<NewsArticle>>>('/news', { params });
}

export function getPublicNews(slugOrId: string) {
  return api.get<ApiResponse<NewsArticle>>(`/news/${encodeURIComponent(slugOrId)}`);
}

export function adminListNews(params?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: string;
}) {
  return api.get<ApiResponse<PaginatedResponse<NewsArticle>>>('/admin/news', { params });
}

export function adminGetNews(id: string) {
  return api.get<ApiResponse<NewsArticle>>(`/admin/news/${id}`);
}

export function adminCreateNews(dto: {
  title: string;
  slug?: string;
  excerpt?: string | null;
  content: string;
  coverImage?: string | null;
  category?: string;
  status?: NewsStatus;
  isFeatured?: boolean;
}) {
  return api.post<ApiResponse<NewsArticle>>('/admin/news', dto);
}

export function adminUpdateNews(
  id: string,
  dto: Partial<{
    title: string;
    slug?: string;
    excerpt?: string | null;
    content: string;
    coverImage?: string | null;
    category?: string;
    status?: NewsStatus;
    isFeatured?: boolean;
  }>,
) {
  return api.patch<ApiResponse<NewsArticle>>(`/admin/news/${id}`, dto);
}

export function adminDeleteNews(id: string) {
  return api.delete<ApiResponse<{ deleted: boolean; id: string }>>(`/admin/news/${id}`);
}
