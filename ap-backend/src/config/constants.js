export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
};

export const ERROR_CODES = {
  INVALID_INPUT: 'INVALID_INPUT',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  DATABASE_UNAVAILABLE: 'DATABASE_UNAVAILABLE',
};

export const ROLES = {
  CUSTOMER: 'customer',
  STAFF: 'staff',
  ADMIN: 'admin',
  TECHNICIAN: 'technician',
};

export const REPAIR_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
};

export const REPAIR_TRANSITIONS = {
  pending: ['accepted', 'rejected'],
  accepted: ['in_progress', 'rejected'],
  in_progress: ['completed', 'rejected'],
  completed: [],
  rejected: [],
};

// Timeline entries use a different enum than repair_requests.status
export const REPAIR_STATUS_TO_TIMELINE = {
  pending: 'submitted',
  accepted: 'approved',
  in_progress: 'in_progress',
  completed: 'completed',
  rejected: 'rejected',
};

export const WARRANTY_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  CLAIMED: 'claimed',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const SERVICE_TYPES = {
  SELF_REPAIR: 'self-repair',
  SERVICE_CENTER: 'service-center',
};

export const REPAIR_SERVICE_TYPES = ['self-repair', 'standard', 'premium', 'pickup-delivery'];

export const REPAIR_SERVICE_CATALOG = [
  { id: 'self-repair', name: 'Tự sửa', description: 'Khách tự sửa chữa, không thuê thợ ngoài' },
  { id: 'standard', name: 'Dịch vụ tiêu chuẩn', description: 'Sửa chữa cơ bản tại điểm dịch vụ' },
  { id: 'premium', name: 'Dịch vụ cao cấp', description: 'Ưu tiên xử lý và kiểm tra toàn diện' },
  {
    id: 'pickup-delivery',
    name: 'Giao nhận tại nhà',
    description: 'Điểm dịch vụ nhận và giao lại sản phẩm tại địa chỉ của khách',
  },
];

export const SHIPPING = {
  FREE_THRESHOLD: 500000,
  TAX_RATE: 0.1,
  METHODS: [
    { id: 'standard', name: 'Giao hàng tiêu chuẩn', estimate: '3-5 ngày', cost: 30000 },
    { id: 'express', name: 'Giao hàng nhanh', estimate: '1-2 ngày', cost: 50000 },
  ],
};

export const PAYMENT_METHODS = ['card', 'bank_transfer', 'e_wallet', 'cod'];

export const PRIVACY = {
  SENSITIVE_FIELDS: ['phone', 'address', 'fullName', 'email'],
};

export default {
  HTTP_STATUS,
  ERROR_CODES,
  ROLES,
  REPAIR_STATUS,
  WARRANTY_STATUS,
  ORDER_STATUS,
  SERVICE_TYPES,
};
