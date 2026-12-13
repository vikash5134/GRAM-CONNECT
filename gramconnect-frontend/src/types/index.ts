// ============================================================
// GramConnect — Core Type Definitions
// ============================================================

export type UserRole = 'CUSTOMER' | 'VENDOR' | 'DELIVERY_PARTNER' | 'ADMIN'

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REJECTED'

export type PaymentStatus = 'INITIATED' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED'

export type PaymentMethod = 'CASH_ON_DELIVERY' | 'RAZORPAY'

export type DeliveryType = 'PICKUP' | 'DELIVERY'

export type ProductUnit = 'KG' | 'GRAM' | 'LITRE' | 'PIECE' | 'PACKET' | 'DOZEN'

export type CampaignStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'

// ---- Auth ----
export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  profileImageUrl?: string
  isActive: boolean
  createdAt: string
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn: number
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  phone: string
  role: UserRole
  villageName?: string
}

// ---- Village ----
export interface Village {
  id: string
  name: string
  district: string
  state: string
  pincode: string
  latitude?: number
  longitude?: number
  vendorCount?: number
  productCount?: number
}

// ---- Address ----
export interface Address {
  id: string
  userId: string
  label: string
  doorNo: string
  street: string
  villageName: string
  district: string
  state: string
  pincode: string
  latitude?: number
  longitude?: number
  isDefault: boolean
}

// ---- Vendor ----
export interface VendorProfile {
  id: string
  userId: string
  storeName: string
  description: string
  categoryId: string
  categoryName: string
  villageName: string
  district: string
  phone: string
  profileImageUrl?: string
  coverImageUrl?: string
  openingTime: string
  closingTime: string
  deliveryRadius: number
  isVerified: boolean
  isActive: boolean
  rating: number
  reviewCount: number
  totalProducts: number
  createdAt: string
}

// ---- Product ----
export interface ProductCategory {
  id: string
  name: string
  description?: string
  iconUrl?: string
  productCount?: number
}

export interface Product {
  id: string
  vendorId: string
  vendorName: string
  vendorStoreName: string
  villageName: string
  categoryId: string
  categoryName: string
  name: string
  description?: string
  unit: ProductUnit
  price: number
  discountPrice?: number
  stockQuantity: number
  minOrderQuantity: number
  maxOrderQuantity?: number
  imageUrls: string[]
  isActive: boolean
  isAvailable: boolean
  lowStockThreshold: number
  expiryDate?: string
  tags?: string[]
  rating?: number
  reviewCount?: number
  createdAt: string
  updatedAt: string
}

// ---- Cart ----
export interface CartItem {
  id: string
  productId: string
  productName: string
  productImageUrl?: string
  vendorId: string
  vendorStoreName: string
  unit: ProductUnit
  price: number
  discountPrice?: number
  quantity: number
  stockQuantity: number
  subtotal: number
}

export interface Cart {
  items: CartItem[]
  vendorId?: string
  vendorStoreName?: string
  itemCount: number
  subtotal: number
  deliveryCharge: number
  discount: number
  total: number
}

// ---- Order ----
export interface OrderItem {
  id: string
  productId: string
  productName: string
  unit: ProductUnit
  quantity: number
  priceAtOrder: number
  discountPriceAtOrder?: number
  subtotal: number
  imageUrl?: string
}

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  customerName: string
  customerPhone: string
  vendorId: string
  vendorStoreName: string
  villageName: string
  items: OrderItem[]
  deliveryType: DeliveryType
  deliveryAddress?: Address
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  subtotal: number
  deliveryCharge: number
  discount: number
  total: number
  notes?: string
  cancelReason?: string
  estimatedDeliveryTime?: string
  deliveredAt?: string
  createdAt: string
  updatedAt: string
}

// ---- Payment ----
export interface Payment {
  id: string
  orderId: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  razorpayOrderId?: string
  razorpayPaymentId?: string
  transactionRef?: string
  createdAt: string
}

// ---- Delivery ----
export interface DeliveryTask {
  id: string
  orderId: string
  orderNumber: string
  deliveryPartnerId?: string
  pickupAddress: string
  dropAddress: string
  vendorStoreName: string
  customerName: string
  customerPhone: string
  villageName: string
  status: 'AVAILABLE' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'FAILED'
  estimatedDistance?: number
  estimatedTime?: number
  earnings: number
  verificationCode: string
  createdAt: string
  assignedAt?: string
  deliveredAt?: string
}

// ---- Credit Ledger ----
export interface CreditAccount {
  id: string
  vendorId: string
  customerId?: string
  customerName: string
  customerPhone: string
  villageName: string
  outstandingBalance: number
  totalCredited: number
  totalRepaid: number
  lastTransactionAt?: string
  isActive: boolean
  createdAt: string
}

export interface CreditTransaction {
  id: string
  creditAccountId: string
  type: 'CREDIT' | 'REPAYMENT' | 'ADJUSTMENT'
  amount: number
  description: string
  balanceAfter: number
  createdAt: string
}

// ---- Bulk Order ----
export interface BulkOrderCampaign {
  id: string
  creatorId: string
  creatorName: string
  vendorId: string
  vendorStoreName: string
  productId: string
  productName: string
  productUnit: ProductUnit
  targetQuantity: number
  currentQuantity: number
  pricePerUnit: number
  discountedPricePerUnit?: number
  villageName: string
  deadline: string
  status: CampaignStatus
  participantCount: number
  minQuantityThreshold: number
  isVendorAccepted: boolean
  description?: string
  createdAt: string
}

export interface BulkOrderParticipant {
  id: string
  campaignId: string
  userId: string
  userName: string
  quantity: number
  createdAt: string
}

// ---- Review ----
export interface Review {
  id: string
  orderId: string
  productId?: string
  vendorId: string
  customerId: string
  customerName: string
  rating: number
  comment?: string
  createdAt: string
}

// ---- Notification ----
export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: 'ORDER' | 'DELIVERY' | 'CREDIT' | 'BULK_ORDER' | 'STOCK' | 'SYSTEM'
  isRead: boolean
  referenceId?: string
  createdAt: string
}

// ---- Analytics ----
export interface VendorAnalytics {
  todayRevenue: number
  totalOrders: number
  pendingOrders: number
  productsInStock: number
  lowStockAlerts: number
  outstandingCredit: number
  monthlyRevenue: { month: string; revenue: number }[]
  topProducts: { productName: string; soldQuantity: number; revenue: number }[]
  orderStatusBreakdown: { status: string; count: number }[]
  weeklyOrders: { day: string; orders: number }[]
}

export interface AdminAnalytics {
  totalUsers: number
  activeVendors: number
  registeredVillages: number
  totalOrders: number
  totalTransactionVolume: number
  activeDeliveryPartners: number
  pendingVendorApprovals: number
  reportedComplaints: number
  monthlyGrowth: { month: string; users: number; orders: number; revenue: number }[]
  topVillages: { villageName: string; orderCount: number }[]
}

// ---- API Response Wrapper ----
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  timestamp: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface ApiError {
  success: false
  message: string
  errors?: Record<string, string>
  status: number
  timestamp: string
}

// ---- Complaint ----
export interface Complaint {
  id: string
  userId: string
  userName: string
  orderId?: string
  vendorId?: string
  subject: string
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  adminNotes?: string
  createdAt: string
  updatedAt: string
}
