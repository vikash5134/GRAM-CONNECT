import { apiClient } from '@/lib/axios'
import type { DeliveryTask, ApiResponse, PageResponse } from '@/types'

export const deliveryService = {
  getAvailable: async (): Promise<DeliveryTask[]> => {
    const res = await apiClient.get<ApiResponse<DeliveryTask[]>>('/delivery/available')
    return res.data.data
  },

  getAssigned: async (): Promise<DeliveryTask[]> => {
    const res = await apiClient.get<ApiResponse<DeliveryTask[]>>('/delivery/assigned')
    return res.data.data
  },

  getHistory: async (params: { page?: number; size?: number } = {}): Promise<PageResponse<DeliveryTask>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<DeliveryTask>>>('/delivery/history', { params })
    return res.data.data
  },

  acceptDelivery: async (id: string): Promise<DeliveryTask> => {
    const res = await apiClient.post<ApiResponse<DeliveryTask>>(`/delivery/accept/${id}`)
    return res.data.data
  },

  updateStatus: async (id: string, status: string, verificationCode?: string): Promise<DeliveryTask> => {
    const res = await apiClient.put<ApiResponse<DeliveryTask>>(`/delivery/${id}/status`, { status, verificationCode })
    return res.data.data
  },

  updateLocation: async (id: string, latitude: number, longitude: number): Promise<void> => {
    await apiClient.post(`/delivery/${id}/location`, { latitude, longitude })
  },

  getEarnings: async (): Promise<{ today: number; week: number; month: number; total: number; deliveries: { date: string; earnings: number }[] }> => {
    const res = await apiClient.get<ApiResponse<any>>('/delivery/earnings')
    return res.data.data
  },
}
