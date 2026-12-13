import { apiClient } from '@/lib/axios'
import type { BulkOrderCampaign, BulkOrderParticipant, ApiResponse, PageResponse } from '@/types'

export interface CreateCampaignRequest {
  productId: string
  vendorId: string
  targetQuantity: number
  minQuantityThreshold: number
  deadline: string
  description?: string
}

export const bulkOrderService = {
  getCampaigns: async (params: { villageName?: string; status?: string; page?: number } = {}): Promise<PageResponse<BulkOrderCampaign>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<BulkOrderCampaign>>>('/bulk-orders', { params })
    return res.data.data
  },

  getCampaign: async (id: string): Promise<BulkOrderCampaign> => {
    const res = await apiClient.get<ApiResponse<BulkOrderCampaign>>(`/bulk-orders/${id}`)
    return res.data.data
  },

  createCampaign: async (data: CreateCampaignRequest): Promise<BulkOrderCampaign> => {
    const res = await apiClient.post<ApiResponse<BulkOrderCampaign>>('/bulk-orders', data)
    return res.data.data
  },

  joinCampaign: async (id: string, quantity: number): Promise<BulkOrderParticipant> => {
    const res = await apiClient.post<ApiResponse<BulkOrderParticipant>>(`/bulk-orders/${id}/join`, { quantity })
    return res.data.data
  },

  leaveCampaign: async (id: string): Promise<void> => {
    await apiClient.post(`/bulk-orders/${id}/leave`)
  },

  getParticipants: async (id: string): Promise<BulkOrderParticipant[]> => {
    const res = await apiClient.get<ApiResponse<BulkOrderParticipant[]>>(`/bulk-orders/${id}/participants`)
    return res.data.data
  },
}
