import { apiClient } from '@/lib/axios'
import type { Product, VendorProfile, Village, ProductCategory, ApiResponse, PageResponse } from '@/types'

export interface ProductFilters {
  villageName?: string
  categoryName?: string
  categoryId?: string
  vendorId?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: 'price_asc' | 'price_desc' | 'rating' | 'newest'
  page?: number
  size?: number
}

export const marketplaceService = {
  getProducts: async (filters: ProductFilters = {}): Promise<PageResponse<Product>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Product>>>('/marketplace/products', { params: filters })
    return res.data.data
  },

  getProduct: async (id: string): Promise<Product> => {
    const res = await apiClient.get<ApiResponse<Product>>(`/marketplace/products/${id}`)
    return res.data.data
  },

  getVendors: async (filters: { villageName?: string; categoryId?: string; search?: string; page?: number } = {}): Promise<PageResponse<VendorProfile>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<VendorProfile>>>('/marketplace/vendors', { params: filters })
    return res.data.data
  },

  getVendor: async (id: string): Promise<VendorProfile> => {
    const res = await apiClient.get<ApiResponse<VendorProfile>>(`/marketplace/vendors/${id}`)
    return res.data.data
  },

  getVendorProducts: async (vendorId: string, filters: ProductFilters = {}): Promise<PageResponse<Product>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<Product>>>(`/marketplace/vendors/${vendorId}/products`, { params: filters })
    return res.data.data
  },

  getVillages: async (): Promise<Village[]> => {
    const res = await apiClient.get<ApiResponse<Village[]>>('/marketplace/villages')
    return res.data.data
  },

  getCategories: async (): Promise<ProductCategory[]> => {
    const res = await apiClient.get<ApiResponse<ProductCategory[]>>('/marketplace/categories')
    return res.data.data
  },

  getFeaturedVendors: async (): Promise<VendorProfile[]> => {
    const res = await apiClient.get<ApiResponse<VendorProfile[]>>('/marketplace/vendors/featured')
    return res.data.data
  },

  getPopularProducts: async (): Promise<Product[]> => {
    const res = await apiClient.get<ApiResponse<Product[]>>('/marketplace/products/popular')
    return res.data.data
  },
}
