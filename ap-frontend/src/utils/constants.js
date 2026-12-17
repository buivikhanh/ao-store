export const REPAIR_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  REJECTED: 'rejected',
};

export const REPAIR_STATUS_LABEL = {
  pending: 'Chờ Xử Lý',
  accepted: 'Đã Chấp Nhận',
  in_progress: 'Đang Sửa',
  completed: 'Hoàn Thành',
  rejected: 'Bị Từ Chối',
};

export const REPAIR_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const REPAIR_PRIORITY_LABEL = {
  low: 'Thấp',
  medium: 'Trung Bình',
  high: 'Cao',
  urgent: 'Cấp Tốc',
};

export const ISSUE_CATEGORY = {
  HARDWARE: 'hardware',
  SOFTWARE: 'software',
  DAMAGE: 'damage',
  MALFUNCTION: 'malfunction',
  OTHER: 'other',
};

export const ISSUE_CATEGORY_LABEL = {
  hardware: 'Lỗi Phần Cứng',
  software: 'Lỗi Phần Mềm',
  damage: 'Hư Hỏng',
  malfunction: 'Trục Trặc',
  other: 'Khác',
};

export const SERVICE_TYPE = {
  SELF_REPAIR: 'self-repair',
  SERVICE_CENTER: 'service-center',
  STANDARD: 'standard',
  PREMIUM: 'premium',
  PICKUP_DELIVERY: 'pickup-delivery',
};

export const WARRANTY_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  CLAIMED: 'claimed',
};

export const WARRANTY_STATUS_LABEL = {
  active: 'Đang Bảo Hành',
  expired: 'Hết Hạn',
  claimed: 'Đã Yêu Cầu',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const ORDER_STATUS_LABEL = {
  pending: 'Chờ Xử Lý',
  processing: 'Đang Xử Lý',
  shipped: 'Đã Gửi',
  delivered: 'Đã Giao',
  cancelled: 'Đã Hủy',
};

export const PAYMENT_METHOD = {
  CARD: 'card',
  BANK_TRANSFER: 'bank_transfer',
  E_WALLET: 'e_wallet',
  COD: 'cod',
};

export const PAYMENT_METHOD_LABEL = {
  card: 'Thẻ Tín Dụng',
  bank_transfer: 'Chuyển Khoản Ngân Hàng',
  e_wallet: 'Ví Điện Tử',
  cod: 'Thanh Toán Khi Nhận Hàng',
};

export const PAGINATION = {
  ITEMS_PER_PAGE: 10,
  PRODUCTS_PER_PAGE: 12,
};

export const API_TIMEOUT = 10000;
