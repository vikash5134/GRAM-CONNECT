import { apiClient } from '@/lib/axios'
import type { Product, Order, VendorProfile, VendorAnalytics, ApiResponse, PageResponse, CreditAccount, CreditTransaction, BulkOrderCampaign, Notification } from '@/types'

export interface CreateProductRequest {
  name: string
  description?: string
  categoryId: string
  unit: string
  price: number
  discountPrice?: number
  stockQuantity: number
  minOrderQuantity: number
  maxOrderQuantity?: number
  lowStockThreshold: number
  expiryDate?: string
  tags?: string[]
  imageUrls?: string[]
}

export const vendorService = {
  getDashboard: async (): Promise<VendorAnalytics> => {
    const res = await apiClient.get<ApiResponse<VendorAnalytics>>('/vendor/dashboard')
    return res.data.data
  },

  getProfile: async (): Promise<VendorProfile> => {
    const res = await apiClient.get<ApiResponse<VendorProfile>>('/vendor/profile')
    return res.data.data
  },

  updateProfile: async (data: Partial<VendorProfile>): Promise<VendorProfile> => {
    const res = await apiClient.put<ApiResponse<VendorProfile>>('/vendor/profile', data)
    return res.data.data
  },

  // Products
  getProducts: async (params: { page?: number; size?: number; search?: string } = {}): Promise<PageResponse<Product>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Product>>>('/vendor/products', { params })
    return res.data.data
  },

  createProduct: async (data: CreateProductRequest): Promise<Product> => {
    const res = await apiClient.post<ApiResponse<Product>>('/vendor/products', data)
    return res.data.data
  },

  updateProduct: async (id: string, data: Partial<CreateProductRequest>): Promise<Product> => {
    const res = await apiClient.put<ApiResponse<Product>>(`/vendor/products/${id}`, data)
    return res.data.data
  },

  deleteProduct: async (id: string): Promise<void> => {
    await apiClient.delete(`/vendor/products/${id}`)
  },

  uploadProductImage: async (file: File): Promise<string> => {
    const form = new FormData()
    form.append('file', file)
    const res = await apiClient.post<ApiResponse<{ url: string }>>('/vendor/products/upload-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.data.url
  },

  // Orders
  getOrders: async (params: { status?: string; page?: number; size?: number } = {}): Promise<PageResponse<Order>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/vendor/orders', { params })
    return res.data.data
  },

  getOrder: async (id: string): Promise<Order> => {
    const res = await apiClient.get<ApiResponse<Order>>(`/vendor/orders/${id}`)
    return res.data.data
  },

  updateOrderStatus: async (id: string, status: string, reason?: string): Promise<Order> => {
    const res = await apiClient.put<ApiResponse<Order>>(`/vendor/orders/${id}/status`, { status, reason })
    return res.data.data
  },

  // Analytics
  getAnalytics: async (period?: string): Promise<VendorAnalytics> => {
    const res = await apiClient.get<ApiResponse<VendorAnalytics>>('/vendor/analytics', { params: { period } })
    return res.data.data
  },

  exportSalesReport: async (): Promise<Blob> => {
    const res = await apiClient.get('/vendor/analytics/export', { responseType: 'blob' })
    return res.data
  },

  // Credit Ledger
  getCreditAccounts: async (): Promise<CreditAccount[]> => {
    const res = await apiClient.get<ApiResponse<CreditAccount[]>>('/vendor/credit/accounts')
    return res.data.data
  },

  createCreditAccount: async (data: Partial<CreditAccount>): Promise<CreditAccount> => {
    const res = await apiClient.post<ApiResponse<CreditAccount>>('/vendor/credit/accounts', data)
    return res.data.data
  },

  getCreditHistory: async (accountId: string): Promise<CreditTransaction[]> => {
    const res = await apiClient.get<ApiResponse<CreditTransaction[]>>(`/vendor/credit/accounts/${accountId}/history`)
    return res.data.data
  },

  addCreditTransaction: async (data: { creditAccountId: string; type: string; amount: number; description: string }): Promise<CreditTransaction> => {
    const res = await apiClient.post<ApiResponse<CreditTransaction>>('/vendor/credit/transactions', data)
    return res.data.data
  },

  // Bulk Orders
  getBulkOrders: async (): Promise<BulkOrderCampaign[]> => {
    const res = await apiClient.get<ApiResponse<BulkOrderCampaign[]>>('/vendor/bulk-orders')
    return res.data.data
  },

  acceptBulkOrder: async (id: string): Promise<BulkOrderCampaign> => {
    const res = await apiClient.put<ApiResponse<BulkOrderCampaign>>(`/vendor/bulk-orders/${id}/accept`)
    return res.data.data
  },

  // Inventory
  adjustStock: async (productId: string, quantity: number, reason: string): Promise<Product> => {
    const res = await apiClient.post<ApiResponse<Product>>(`/vendor/inventory/adjust`, { productId, quantity, reason })
    return res.data.data
  },

  getInventoryTransactions: async (): Promise<{
    id: string; productId: string; productName: string; type: string;
    quantity: number; stockBefore: number; stockAfter: number; notes?: string; createdAt: string
  }[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/vendor/inventory/transactions')
    return res.data.data
  },

  // Customers & Deliveries
  getCustomers: async (): Promise<{
    customerId: string; name: string; email: string; phone: string;
    totalOrders: number; totalSpent: number; outstandingCredit: number; lastOrderAt?: string
  }[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/vendor/customers')
    return res.data.data
  },

  getDeliveries: async (): Promise<{
    id: string; orderId: string; orderNumber: string; orderStatus: string; status: string;
    customerName: string; customerPhone?: string; pickupAddress: string; dropAddress?: string;
    verificationCode?: string; earnings: number; partnerName?: string; partnerPhone?: string;
    createdAt: string; deliveredAt?: string
  }[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/vendor/deliveries')
    return res.data.data
  },

  // Notifications & Settings
  getNotifications: async (): Promise<Notification[]> => {
    const res = await apiClient.get<ApiResponse<Notification[]>>('/vendor/notifications')
    return res.data.data
  },

  markNotificationRead: async (id: string): Promise<void> => {
    await apiClient.put(`/vendor/notifications/${id}/read`)
  },

  markAllNotificationsRead: async (): Promise<void> => {
    await apiClient.put('/vendor/notifications/read-all')
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.put('/vendor/settings/password', { currentPassword, newPassword })
  },
}
