import { apiClient } from '@/lib/axios'
import type { User, VendorProfile, Order, Village, Complaint, AdminAnalytics, ApiResponse, PageResponse } from '@/types'

export const adminService = {
  getDashboard: async (): Promise<AdminAnalytics> => {
    const res = await apiClient.get<ApiResponse<AdminAnalytics>>('/admin/dashboard')
    return res.data.data
  },

  getUsers: async (params: { role?: string; search?: string; page?: number; size?: number } = {}): Promise<PageResponse<User>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<User>>>('/admin/users', { params })
    return res.data.data
  },

  suspendUser: async (id: string): Promise<User> => {
    const res = await apiClient.put<ApiResponse<User>>(`/admin/users/${id}/suspend`)
    return res.data.data
  },

  reactivateUser: async (id: string): Promise<User> => {
    const res = await apiClient.put<ApiResponse<User>>(`/admin/users/${id}/reactivate`)
    return res.data.data
  },

  getPendingVendors: async (): Promise<VendorProfile[]> => {
    const res = await apiClient.get<ApiResponse<VendorProfile[]>>('/admin/vendors/pending')
    return res.data.data
  },

  approveVendor: async (id: string): Promise<VendorProfile> => {
    const res = await apiClient.put<ApiResponse<VendorProfile>>(`/admin/vendors/${id}/approve`)
    return res.data.data
  },

  rejectVendor: async (id: string, reason: string): Promise<VendorProfile> => {
    const res = await apiClient.put<ApiResponse<VendorProfile>>(`/admin/vendors/${id}/reject`, { reason })
    return res.data.data
  },

  getOrders: async (params: { status?: string; page?: number; size?: number } = {}): Promise<PageResponse<Order>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Order>>>('/admin/orders', { params })
    return res.data.data
  },

  getVillages: async (): Promise<Village[]> => {
    const res = await apiClient.get<ApiResponse<Village[]>>('/admin/villages')
    return res.data.data
  },

  createVillage: async (data: Partial<Village>): Promise<Village> => {
    const res = await apiClient.post<ApiResponse<Village>>('/admin/villages', data)
    return res.data.data
  },

  updateVillage: async (id: string, data: Partial<Village>): Promise<Village> => {
    const res = await apiClient.put<ApiResponse<Village>>(`/admin/villages/${id}`, data)
    return res.data.data
  },

  getComplaints: async (params: { status?: string; page?: number } = {}): Promise<PageResponse<Complaint>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Complaint>>>('/admin/complaints', { params })
    return res.data.data
  },

  updateComplaint: async (id: string, data: { status: string; adminNotes?: string }): Promise<Complaint> => {
    const res = await apiClient.put<ApiResponse<Complaint>>(`/admin/complaints/${id}`, data)
    return res.data.data
  },
}
