import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  phone: z.string().min(10, 'Nomor telepon tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Konfirmasi password tidak cocok',
})

export const checkoutSchema = z.object({
  productId: z.string().min(1, 'Produk harus dipilih'),
  userIdGame: z.string().min(1, 'User ID game harus diisi'),
  serverId: z.string().optional(),
  paymentMethod: z.string().min(1, 'Metode pembayaran harus dipilih'),
})

export const productSchema = z.object({
  gameId: z.string().min(1, 'Game harus dipilih'),
  name: z.string().min(1, 'Nama produk harus diisi'),
  type: z.enum(['diamond', 'membership', 'uc']),
  nominal: z.string().min(1, 'Nominal harus diisi'),
  price: z.number().positive('Harga harus lebih dari 0'),
  stock: z.number().nonnegative('Stok tidak boleh negatif'),
  isPopular: z.boolean().optional(),
})

export const gameSchema = z.object({
  name: z.string().min(1, 'Nama game harus diisi'),
  slug: z.string().min(1, 'Slug harus diisi'),
  category: z.string().min(1, 'Kategori harus diisi'),
  description: z.string().min(1, 'Deskripsi harus diisi'),
})

export const priceSettingsSchema = z.object({
  productId: z.string(),
  customerPrice: z.number().positive(),
  resellerPrice: z.number().nonnegative(),
})
