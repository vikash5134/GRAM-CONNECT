import { apiClient } from '@/lib/axios'
import type { Order, Review, Address, ApiResponse, PageResponse, User } from '@/types'

export interface PlaceOrderRequest {
  vendorId: string
  items: { productId: string; quantity: number }[]
  deliveryType: 'PICKUP' | 'DELIVERY'
  deliveryAddressId?: string
  paymentMethod: 'CASH_ON_DELIVERY' | 'RAZORPAY'
  notes?: string
}

export const customerService = {
  getProfile: async (): Promise<User> => {
    const res = await apiClient.get<ApiResponse<User>>('/customer/profile')
    return res.data.data
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const res = await apiClient.put<ApiResponse<User>>('/customer/profile', data)
    return res.data.data
  },

  getOrders: async (params: { status?: string; page?: number; size?: number } = {}): Promise<PageResponse<Order>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/customer/orders', { params })
    return res.data.data
  },

  getOrder: async (id: string): Promise<Order> => {
    const res = await apiClient.get<ApiResponse<Order>>(`/customer/orders/${id}`)
    return res.data.data
  },

  placeOrder: async (data: PlaceOrderRequest): Promise<Order> => {
    const res = await apiClient.post<ApiResponse<Order>>('/customer/orders', data)
    return res.data.data
  },

  cancelOrder: async (id: string, reason: string): Promise<Order> => {
    const res = await apiClient.put<ApiResponse<Order>>(`/customer/orders/${id}/cancel`, { reason })
    return res.data.data
  },

  getAddresses: async (): Promise<Address[]> => {
    const res = await apiClient.get<ApiResponse<Address[]>>('/customer/addresses')
    return res.data.data
  },

  addAddress: async (data: Partial<Address>): Promise<Address> => {
    const res = await apiClient.post<ApiResponse<Address>>('/customer/addresses', data)
    return res.data.data
  },

  updateAddress: async (id: string, data: Partial<Address>): Promise<Address> => {
    const res = await apiClient.put<ApiResponse<Address>>(`/customer/addresses/${id}`, data)
    return res.data.data
  },

  deleteAddress: async (id: string): Promise<void> => {
    await apiClient.delete(`/customer/addresses/${id}`)
  },

  submitReview: async (data: { orderId: string; vendorId: string; productId?: string; rating: number; comment?: string }): Promise<Review> => {
    const res = await apiClient.post<ApiResponse<Review>>('/customer/reviews', data)
    return res.data.data
  },

  getNotifications: async (): Promise<{ id: string; title: string; message: string; isRead: boolean; createdAt: string }[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/customer/notifications')
    return res.data.data
  },

  markNotificationRead: async (id: string): Promise<void> => {
    await apiClient.put(`/customer/notifications/${id}/read`)
  },

  initiateRazorpayPayment: async (orderId: string): Promise<{ razorpayOrderId: string; amount: number; currency: string; key: string }> => {
    const res = await apiClient.post<ApiResponse<any>>(`/customer/payments/initiate`, { orderId })
    return res.data.data
  },

  verifyRazorpayPayment: async (data: { orderId: string; razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }): Promise<void> => {
    await apiClient.post('/customer/payments/verify', data)
  },
}
