export type UserRole = 'CUSTOMER' | 'ADMIN' | 'OWNER' | 'RESELLER'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: UserRole
  avatar?: string
  balance?: number
  createdAt?: string
}

export interface Game {
  id: string
  name: string
  code: string
  slug?: string
  icon?: string
  category?: string
  description?: string
  isActive?: boolean
}

export interface Product {
  id: string
  gameId: string
  supplierProductId?: string
  name: string
  type: 'DIAMOND' | 'MEMBERSHIP' | 'UC'
  nominal: number
  description?: string
  customerPrice: number
  resellerPrice?: number
  ownerMargin: number
  isPopular?: boolean
  isActive?: boolean
  game?: Game
  createdAt?: string
  updatedAt?: string
}

export interface Transaction {
  id: string
  orderNumber: string
  userId: string
  gameId: string
  productId: string
  userGameId: string
  userServerId?: string
  customerPrice: number
  resellerId?: string
  resellerPrice?: number
  ownerProfit: number
  idempotencyKey?: string
  status: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED'
  paymentStatus: 'PENDING' | 'SUCCESS' | 'FAILED'
  supplierTransactionId?: string
  supplierResponse?: any
  failedReason?: string
  processedAt?: string
  createdAt: string
  updatedAt: string
  user?: User
  game?: Game
  product?: Product
  payments?: Payment[]
}

export interface Payment {
  id: string
  transactionId: string
  status: 'PENDING' | 'SUCCESS' | 'FAILED'
  verifiedAt?: string
  verifiedBy?: string
  createdAt: string
  updatedAt: string
}

export interface Supplier {
  id: string
  name: string
  code?: string
  balance?: number
  currency?: string
  updatedAt?: string
}

export interface SupplierBalance {
  id: string
  name: string
  balance: number
  currency: string
  updatedAt: string
}

export interface SupplierAPIStatus {
  id: string
  name: string
  status: 'active' | 'timeout' | 'error'
  lastChecked: string
  latency?: number
}

export interface ApiResponse<T = unknown> {
  data: T
  message: string
  status: boolean
}

export interface AuthResponse {
  user: User
  token: string
}

// Request DTOs
export interface RegisterDto {
  email: string
  password: string
  name: string
  phone?: string
  role?: UserRole
}

export interface LoginDto {
  email: string
  password: string
}

export interface CreateTransactionDto {
  gameId: string
  productId: string
  userGameId: string
  userServerId?: string
  idempotencyKey?: string
}

export interface UpdateUserDto {
  name?: string
  email?: string
  phone?: string
  isActive?: boolean
}

export interface CreateProductDto {
  gameId: string
  supplierProductId?: string
  name: string
  type: 'DIAMOND' | 'MEMBERSHIP' | 'UC'
  nominal: number
  description?: string
  customerPrice: number
  resellerPrice?: number
  ownerMargin: number
  isPopular?: boolean
}

export interface UpdateProductDto {
  supplierProductId?: string;
  name?: string;
  type?: 'DIAMOND' | 'MEMBERSHIP' | 'UC';
  nominal?: number;
  description?: string;
  customerPrice?: number;
  resellerPrice?: number;
  ownerMargin?: number;
  isPopular?: boolean;
  isActive?: boolean;
}

// Game CRUD DTOs
export interface CreateGameDto {
  name: string;
  code: 'MOBILE_LEGENDS' | 'FREE_FIRE' | 'PUBG_MOBILE';
  slug: string;
  isActive?: boolean;
}

export interface UpdateGameDto {
  name?: string;
  slug?: string;
  isActive?: boolean;
}
