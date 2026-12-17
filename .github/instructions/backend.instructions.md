# Backend Development Guidelines

**Phiên bản:** 2.0  
**Ngày cập nhật:** 2026-12-05  

---

## 📌 applyTo

**Phạm vi áp dụng:** Thư mục `ap-backend/` và mọi code backend  
**Người áp dụng:** Backend developers, Copilot khi làm task backend  
**Khi nào áp dụng:**
- Tạo/chỉnh sửa API routes, controllers, services
- Làm việc với database (migrations, models, queries)
- Viết backend tests (unit, integration, E2E)
- Setup configuration, middleware
- Xử lý authentication, security, validation
- Optimization performance, caching strategy

**Ưu tiên:** High - sau `copilot-instructions.md`  
**Các dependencies:** 
- Phải tuân theo `copilot-instructions.md` trước
- Các Backend Guidelines này có ưu tiên cao hơn general guidelines trong backend task

---

## 📁 Backend Project Structure

```
ap-backend/
├── src/
│   ├── config/                      # Cấu hình
│   │   ├── database.js              # MySQL connection
│   │   ├── env.js                   # Environment variables
│   │   └── constants.js             # App constants
│   ├── controllers/                 # Logic xử lý
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   ├── orderController.js
│   │   ├── userController.js
│   │   ├── repairController.js      # 🆕 Repair management
│   │   ├── warrantyController.js    # 🆕 Warranty management
│   │   ├── serviceCenterController.js # 🆕 Service center management
│   │   └── repairServiceController.js # 🆕 Repair service (hiring service)
│   ├── routes/                      # API routes
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── userRoutes.js
│   │   ├── repairRoutes.js          # 🆕
│   │   ├── warrantyRoutes.js        # 🆕
│   │   ├── serviceCenterRoutes.js   # 🆕
│   │   └── repairServiceRoutes.js   # 🆕
│   ├── models/                      # MySQL models & queries
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── OrderItem.js
│   │   ├── Warranty.js              # 🆕
│   │   ├── RepairRequest.js         # 🆕
│   │   ├── RepairTimeline.js        # 🆕
│   │   ├── RepairHistory.js         # 🆕
│   │   ├── ServiceCenter.js         # 🆕 Service centers locations
│   │   ├── RepairService.js         # 🆕 Repair services (hiring options)
│   │   └── DataEncryption.js        # 🆕 Privacy & security
│   ├── services/                    # Business logic
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── cartService.js
│   │   ├── orderService.js
│   │   ├── paymentService.js
│   │   ├── repairService.js         # 🆕
│   │   ├── warrantyService.js       # 🆕
│   │   ├── serviceCenterService.js  # 🆕
│   │   ├── repairServiceService.js  # 🆕
│   │   └── encryptionService.js     # 🆕 Data privacy service
│   ├── middleware/                  # Express middleware
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── validation.js
│   │   ├── cors.js
│   │   └── requestLogger.js
│   ├── utils/                       # Utility functions
│   │   ├── passwordHash.js
│   │   ├── tokenManager.js
│   │   ├── validation.js
│   │   └── errorCodes.js
│   ├── app.js                       # Express app setup
│   └── server.js                    # Entry point
├── database/                        # SQL migrations
│   ├── migrations/
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_products.sql
│   │   ├── 003_create_carts.sql
│   │   ├── 004_create_orders.sql
│   │   ├── 005_create_order_items.sql
│   │   ├── 006_create_warranties.sql        # 🆕
│   │   ├── 007_create_repair_requests.sql   # 🆕
│   │   ├── 008_create_repair_history.sql    # 🆕
│   │   ├── 009_create_service_centers.sql   # 🆕 Service centers
│   │   ├── 010_create_repair_services.sql   # 🆕 Repair services (hiring)
│   │   └── 011_add_encryption_fields.sql    # 🆕 Privacy & security
│   └── seeds/
│       ├── seed_products.sql
│       └── seed_service_centers.sql         # 🆕 Service centers seed
├── tests/                           # Test files
│   ├── unit/
│   │   ├── authService.test.js
│   │   └── productService.test.js
│   └── integration/
│       ├── auth.test.js
│       ├── product.test.js
│       └── order.test.js
├── package.json
├── .env.example
├── .eslintrc.js
└── server.js
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register           # User registration
POST   /api/auth/login              # User login
POST   /api/auth/logout             # User logout
POST   /api/auth/refresh            # Refresh JWT token
POST   /api/auth/forgot-password    # Request password reset
POST   /api/auth/reset-password     # Reset password
GET    /api/auth/check-email        # Check email availability
POST   /api/auth/verify-email       # Email verification
```

### Products
```
GET    /api/products                # List products (with filters)
GET    /api/products/:id            # Product details
POST   /api/products                # Create product (admin only)
PUT    /api/products/:id            # Update product (admin only)
DELETE /api/products/:id            # Delete product (admin only)
GET    /api/products/:id/reviews    # Product reviews
GET    /api/products/:id/related    # Related products
GET    /api/categories              # List categories
GET    /api/brands                  # List brands
```

### Cart
```
GET    /api/cart                    # Get user's cart
POST   /api/cart                    # Add item to cart
PUT    /api/cart/:itemId            # Update cart item quantity
DELETE /api/cart/:itemId            # Remove item from cart
DELETE /api/cart                    # Clear entire cart
POST   /api/cart/validate           # Validate cart items
```

### Orders
```
GET    /api/orders                  # List user orders (paginated)
GET    /api/orders/:orderId         # Order details
POST   /api/orders                  # Create order
PUT    /api/orders/:orderId         # Update order (admin only)
DELETE /api/orders/:orderId         # Cancel order
GET    /api/orders/:orderId/tracking    # Track order
POST   /api/orders/:orderId/reorder     # Reorder
GET    /api/orders/:orderId/invoice     # Download invoice
GET    /api/orders/admin/stats      # Order statistics (admin)
```

### Users
```
GET    /api/user/profile            # Get user profile
PUT    /api/user/profile            # Update user profile
GET    /api/user/addresses          # List user addresses
POST   /api/user/addresses          # Add address
PUT    /api/user/addresses/:id      # Update address
DELETE /api/user/addresses/:id      # Delete address
GET    /api/user/payment-methods    # List payment methods
POST   /api/user/payment-methods    # Add payment method
DELETE /api/user/payment-methods/:id # Delete payment method
PUT    /api/user/change-password    # Change password
GET    /api/user/sessions           # Active sessions
DELETE /api/user/sessions/:id       # Logout session
```

### Repair Requests 🆕
```
GET    /api/repairs                 # List user repair requests
GET    /api/repairs/:id             # Repair request details
POST   /api/repairs                 # Create repair request
PUT    /api/repairs/:id             # Update repair request
DELETE /api/repairs/:id             # Cancel repair request
GET    /api/repairs/:id/timeline    # Repair timeline/history
POST   /api/repairs/:id/timeline    # Add timeline update (admin)
PUT    /api/repairs/:id/status      # Update status (admin only)
PUT    /api/repairs/:id/cost        # Update repair cost (admin)
PUT    /api/repairs/:id/payment     # Process payment
PUT    /api/repairs/:id/rate        # Rate repair service

# Admin endpoints
GET    /api/repairs/admin/dashboard # All repair requests (admin)
GET    /api/repairs/admin/stats     # Repair statistics
```

### Service Centers 🆕 (Điểm Dịch Vụ)
```
GET    /api/service-centers         # List all service centers (with filters)
GET    /api/service-centers/:id     # Service center details
GET    /api/service-centers/near    # Find nearest service centers (by location)
POST   /api/service-centers         # Create service center (admin only)
PUT    /api/service-centers/:id     # Update service center (admin only)
DELETE /api/service-centers/:id     # Delete service center (admin only)

# Service center details include:
# - Location (address, coordinates)
# - Working hours
# - Contact info
# - Services offered
# - Ratings & reviews
```

### Repair Services 🆕 (Dịch Vụ Sửa Chữa - Thuê Dịch Vụ)
```
GET    /api/repair-services         # List available repair services
GET    /api/repair-services/:id     # Service details
POST   /api/repairs/:repairId/hire-service  # Hire repair service
GET    /api/repairs/:repairId/service-status # Get hired service status

# Service options:
# - Self-repair (không thuê dịch vụ)
# - Standard service (cơ bản)
# - Premium service (cao cấp)
# - Pickup & delivery service (giao/nhận tại nhà)
```

### Warranties 🆕
```
GET    /api/warranties              # List user warranties
GET    /api/warranties/:id          # Warranty details
POST   /api/warranties              # Create/register warranty
PUT    /api/warranties/:id          # Update warranty (admin)
DELETE /api/warranties/:id          # Cancel warranty (admin)
GET    /api/warranties?status=active # Active warranties
GET    /api/warranties?status=expired # Expired warranties
GET    /api/warranties/claims       # Warranty claims history
POST   /api/warranties/:id/claim    # File warranty claim
```

### Shipping & Payment
```
GET    /api/shipping/methods        # Available shipping methods
GET    /api/shipping/estimate       # Estimate shipping cost
POST   /api/payments/process        # Process payment
POST   /api/promo/validate          # Validate promo code
```

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(20),
  avatar_url VARCHAR(255),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other'),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  two_factor_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_email (email),
  KEY idx_active_users (is_active, created_at)
);
```

### Products Table
```sql
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sku VARCHAR(100) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  discount_price DECIMAL(10, 2),
  category_id INT NOT NULL,
  brand_id INT,
  stock_quantity INT DEFAULT 0,
  images JSON, -- Array of image URLs
  specifications JSON, -- Product specs
  warranty_months INT DEFAULT 12,
  rating DECIMAL(3, 2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (brand_id) REFERENCES brands(id),
  KEY idx_category (category_id),
  KEY idx_active (is_active),
  FULLTEXT INDEX idx_search (name, description)
);
```

### Orders Table
```sql
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  subtotal DECIMAL(10, 2) NOT NULL,
  shipping_cost DECIMAL(10, 2) DEFAULT 0,
  tax DECIMAL(10, 2) DEFAULT 0,
  total DECIMAL(10, 2) NOT NULL,
  promo_code VARCHAR(50),
  discount_amount DECIMAL(10, 2) DEFAULT 0,
  shipping_address TEXT,
  billing_address TEXT,
  shipping_method VARCHAR(50),
  payment_method VARCHAR(50),
  payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
  tracking_number VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  KEY idx_user_orders (user_id, created_at),
  KEY idx_status (status),
  KEY idx_tracking (tracking_number)
);
```

### Warranties Table 🆕
```sql
CREATE TABLE warranties (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  warranty_type ENUM('standard', 'extended', 'premium') DEFAULT 'standard',
  warranty_period INT NOT NULL, -- số tháng
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  status ENUM('active', 'expired', 'claimed') DEFAULT 'active',
  coverage TEXT, -- mô tả bảo hành
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  KEY idx_user_warranty (user_id, end_date),
  KEY idx_product_warranty (product_id, status),
  KEY idx_warranty_status (status, end_date)
);
```

### Repair Requests Table 🆕
```sql
CREATE TABLE repair_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  warranty_id INT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  service_center_id INT, -- 🆕 Selected service center (nullable if self-repair)
  issue_description TEXT NOT NULL,
  issue_category ENUM('hardware', 'software', 'damage', 'malfunction', 'other') NOT NULL,
  images JSON, -- JSON array of image URLs
  status ENUM('pending', 'accepted', 'in_progress', 'completed', 'rejected') DEFAULT 'pending',
  priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
  estimated_completion_date DATETIME,
  actual_completion_date DATETIME,
  repair_cost DECIMAL(10, 2),
  repair_notes TEXT,
  is_encrypted BOOLEAN DEFAULT true, -- 🆕 Data privacy flag
  encrypted_data LONGTEXT, -- 🆕 Encrypted personal info
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (warranty_id) REFERENCES warranties(id),
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id), -- 🆕
  KEY idx_user_repair (user_id, status),
  KEY idx_repair_status (status, created_at),
  KEY idx_warranty_repair (warranty_id, status),
  KEY idx_priority (priority),
  KEY idx_service_center (service_center_id) -- 🆕
);
```

### Service Centers Table 🆕 (Điểm Dịch Vụ)
```sql
CREATE TABLE service_centers (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(500) NOT NULL,
  city VARCHAR(100) NOT NULL,
  province VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  opening_hours JSON, -- { "monday": "08:00-17:00", ... }
  services JSON, -- Array of service types
  manager_id INT,
  rating DECIMAL(3, 2) DEFAULT 0,
  review_count INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (manager_id) REFERENCES users(id),
  KEY idx_city (city, is_active),
  KEY idx_location (latitude, longitude),
  FULLTEXT INDEX idx_search (name, address, city)
);
```

### Repair Services Table 🆕 (Dịch Vụ Sửa Chữa - Thuê Dịch Vụ)
```sql
CREATE TABLE repair_services (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  service_type ENUM('self-repair', 'standard', 'premium', 'pickup-delivery') DEFAULT 'standard',
  service_center_id INT NOT NULL,
  hired_at DATETIME,
  estimated_completion DATETIME,
  service_cost DECIMAL(10, 2) DEFAULT 0,
  pickup_included BOOLEAN DEFAULT false,
  delivery_included BOOLEAN DEFAULT false,
  pickup_address TEXT,
  delivery_address TEXT,
  pickup_scheduled_date DATETIME,
  delivery_scheduled_date DATETIME,
  status ENUM('pending', 'scheduled', 'in-service', 'completed', 'cancelled') DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id),
  FOREIGN KEY (service_center_id) REFERENCES service_centers(id),
  KEY idx_repair_service (repair_id),
  KEY idx_service_center_service (service_center_id, status),
  KEY idx_service_status (status, created_at)
);
```

### Data Privacy Table 🆕 (Bảo Mật Thông Tin)
```sql
CREATE TABLE privacy_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  user_id INT NOT NULL,
  action ENUM('view', 'access', 'encrypt', 'decrypt', 'share') NOT NULL,
  accessed_by_user_id INT, -- Who accessed the data
  accessed_by_role ENUM('admin', 'technician', 'customer_service') NOT NULL,
  field_accessed VARCHAR(255), -- Which fields were accessed
  accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  user_agent TEXT,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (accessed_by_user_id) REFERENCES users(id),
  KEY idx_repair_logs (repair_id, accessed_at),
  KEY idx_user_logs (user_id, accessed_at),
  KEY idx_action (action, accessed_at)
);
```

### Repair Timeline Table 🆕
```sql
CREATE TABLE repair_timelines (
  id INT PRIMARY KEY AUTO_INCREMENT,
  repair_id INT NOT NULL,
  status_change ENUM('submitted', 'reviewed', 'approved', 'rejected', 
                      'in_progress', 'waiting_parts', 'testing', 
                      'completed', 'delivered', 'cancelled') NOT NULL,
  description TEXT,
  notes TEXT,
  updated_by INT, -- admin/technician ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (repair_id) REFERENCES repair_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id),
  KEY idx_repair_timeline (repair_id, created_at)
);
```

---

## 🔐 Authentication & Security

### JWT Token Strategy
```javascript
// Generate token (issued on login)
const token = jwt.sign(
  { userId: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Verify token (on every protected request)
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### Password Hashing
```javascript
// Hash password on registration
const hashedPassword = await bcrypt.hash(password, 10);

// Compare password on login
const isPasswordValid = await bcrypt.compare(password, user.password_hash);
```

### Input Validation
```javascript
// Use Joi for validation
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  fullName: Joi.string().min(2).required()
});

const { error, value } = schema.validate(req.body);
if (error) return res.status(400).json({ error: error.details });
```

### Data Privacy & Security for Repair Service 🆕

#### Encryption Strategy
```javascript
// Encrypt sensitive customer data (phone, address, etc.)
// Use AES-256 encryption with environment key

// encryptionService.js
const crypto = require('crypto');

export class EncryptionService {
  static encrypt(data, key = process.env.ENCRYPTION_KEY) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    let encrypted = cipher.update(data, 'utf-8', 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  }
  
  static decrypt(encryptedData, key = process.env.ENCRYPTION_KEY) {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    let decrypted = decipher.update(parts[1], 'hex', 'utf-8');
    decrypted += decipher.final('utf-8');
    return decrypted;
  }
}
```

#### Privacy Logging
```javascript
// Log all data access for audit trail
const logDataAccess = async (repairId, userId, action, fields, accessedBy) => {
  await db.query(
    'INSERT INTO privacy_logs (repair_id, user_id, action, field_accessed, accessed_by_user_id, accessed_by_role, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [repairId, userId, action, JSON.stringify(fields), accessedBy.id, accessedBy.role, ipAddress, userAgent]
  );
};
```

#### Field-Level Encryption
```javascript
// Sensitive fields that must be encrypted:
const SENSITIVE_FIELDS = [
  'phone_number',
  'address', 
  'email',
  'full_name',
  'date_of_birth',
  'id_number'
];

## 🔧 Repair Service Implementation Details 🆕

### Hiring External Repair Technicians (Thuê Thợ Sửa Ngoài) 🆕
Khách hàng có 2 lựa chọn khi tạo yêu cầu sửa chữa:
1. **Tự sửa** (Self-Repair) - Không thuê dịch vụ, serviceCenterId = null
2. **Chọn dịch vụ sửa ngoài** (Service Center) - Thuê thợ từ service center được chọn

```javascript
// Service types: Đơn giản hóa chỉ cần 2 lựa chọn
const SERVICE_TYPES = {
  SELF_REPAIR: 'self-repair',           // Không thuê thợ, tự sửa
  SERVICE_CENTER: 'service-center'      // Chọn điểm dịch vụ để sửa (loại dịch vụ định nghĩa tại service center)
};

// Create repair with external technician hiring option
POST /api/repairs
Body: {
  productId: number,
  orderOrWarrantyId: number,
  issueDescription: string,
  issueCategory: string,
  images: string[],
  priority: string,
  // 🆕 Hiring external technician options
  serviceCenterId: number | null        // Service Center ID (null = tự sửa, số = chọn dịch vụ sửa ngoài)
}
Response: {
  repairId, 
  serviceCenterId,                      // null nếu tự sửa, ID nếu chọn dịch vụ sửa ngoài
  createdAt
}
```

### Service Center Selection Logic (Chọn Điểm Dịch Vụ Thuê Thợ Sửa)
```javascript
// Logic khi tạo yêu cầu sửa chữa:
// 1. If serviceCenterId = null → Tự sửa (self-repair) - KHÔNG thuê thợ sửa ngoài
// 2. If serviceCenterId provided → Chọn dịch vụ sửa ngoài từ Service Center đó
//    * Khách chọn service center, hệ thống tạo entry trong repair_services
//    * Service center sẽ chọn loại dịch vụ (standard/premium/pickup) dựa trên khả năng của họ

// Tìm kiếm Service Center gần nhất để chọn thuê thợ sửa ngoài
GET /api/service-centers/near?latitude=10.7769&longitude=106.7009&radius=5
Response: [
  {
    id, name, address, city,
    distance: "2.3 km away",
    rating, reviewCount,
    openingHours,
    services: ['repair', 'warranty', 'pickup-delivery'],
    techniciansAvailable: 5,            // Số thợ sửa có sẵn
    averageRepairTime: "3-5 ngày"       // Thời gian sửa trung bình
  }
]
```

### Privacy & Encryption in Repair Flow (Bảo Mật Dữ Liệu Khách Hàng)
```javascript
// 1. When repair is created with external technician:
//    - Collect sensitive info (phone, address, full name)
//    - Encrypt sensitive fields with AES-256
//    - Store is_encrypted = true in repair_requests
//    - Thợ sửa ngoài chỉ nhận được thông tin cần thiết (mã sản phẩm, mô tả lỗi)

// 2. Access Control (Kiểm soát quyền truy cập):
//    - Only service center technician can view encrypted customer data
//    - Decrypt only on authorized requests
//    - Log ALL data access attempts (audit trail)

// 3. Data Sharing Rules (Quy tắc chia sẻ dữ liệu với thợ sửa ngoài):
//    - NEVER send unencrypted phone/address to service center
//    - Only send necessary info (product ID, issue description)
//    - Sensitive data (phone, address, name) decrypted ONLY for authorized technician
//    - Log mỗi lần decrypt để audit
```

---

## 🧪 Backend Testing

### Unit Tests (Jest)
```javascript
describe('authService', () => {
  test('should hash password correctly', async () => {
    // Test password hashing
  });
  
  test('should validate email format', () => {
    // Test email validation
  });
});

// 🆕 Encryption Tests
describe('encryptionService', () => {
  test('should encrypt and decrypt data correctly', () => {
    const data = '0123456789';
    const encrypted = EncryptionService.encrypt(data);
    const decrypted = EncryptionService.decrypt(encrypted);
    expect(decrypted).toBe(data);
  });
  
  test('should produce different ciphertext for same plaintext', () => {
    const data = 'test@example.com';
    const enc1 = EncryptionService.encrypt(data);
    const enc2 = EncryptionService.encrypt(data);
    expect(enc1).not.toBe(enc2); // Different due to random IV
  });
});

// 🆕 Service Center Tests
describe('serviceCenterService', () => {
  test('should find nearest service centers by distance', async () => {
    const centers = await serviceCenterService.findNearest(10.77, 106.70, 5);
    expect(centers).toBeDefined();
    expect(centers.every(c => c.distance <= 5)).toBe(true);
  });
});
```

### Integration Tests (Supertest)
```javascript
describe('POST /api/auth/register', () => {
  test('should register new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });
});

// 🆕 Repair Service Tests
describe('POST /api/repairs (with service center)', () => {
  test('should create repair with service center selected', async () => {
    const res = await request(app)
      .post('/api/repairs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: 1,
        orderId: 1,
        issueDescription: 'Screen broken',
        issueCategory: 'damage',
        serviceCenterId: 1,
        serviceType: 'standard'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.serviceCenterId).toBe(1);
    expect(res.body.serviceType).toBe('standard');
  });
  
  test('should create repair without service (self-repair)', async () => {
    const res = await request(app)
      .post('/api/repairs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productId: 1,
        orderId: 1,
        issueDescription: 'Battery issue',
        issueCategory: 'malfunction',
        serviceCenterId: null, // Self-repair
        serviceType: 'self-repair'
      });
    
    expect(res.status).toBe(201);
    expect(res.body.serviceCenterId).toBeNull();
  });
});
```

---

## 🚀 Backend Development Commands

```bash
# Development
npm run dev

# Run migrations
npm run migrate

# Seed database
npm run seed

# ESLint
npm run lint
npm run lint:fix

# Test
npm test
npm run test:watch

# Production build
npm run build
npm start
```

---

## 🔧 Express App Setup

### app.js Example
```javascript
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import repairRoutes from './routes/repairRoutes.js';
import warrantyRoutes from './routes/warrantyRoutes.js';

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/repairs', repairRoutes);
app.use('/api/warranties', warrantyRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
```

---

## 📌 Backend Checklist

- [ ] Database migrations created & tested
- [ ] Authentication implemented (JWT + bcrypt)
- [ ] Input validation on all endpoints
- [ ] Error handling & proper HTTP status codes
- [ ] API documentation (Swagger/OpenAPI)
- [ ] Database indexes optimized
- [ ] Rate limiting implemented
- [ ] CORS configured properly
- [ ] Environment variables setup (.env)
- [ ] Logging implemented (console, file)
- [ ] Database connection pooling
- [ ] Query caching strategy
- [ ] API response format standardized
- [ ] Security headers configured
- [ ] SQL injection prevention
- [ ] XSS protection measures

---

## 🔄 Repair & Warranty Endpoints Details

### Create Repair Request
```
POST /api/repairs
Body: {
  productId: number,
  orderOrWarrantyId: number, // warranty_id nếu có
  issueDescription: string,
  issueCategory: enum,
  images: string[],
  priority: enum,
  contactPhone: string,
  preferredDate?: date
}
Response: { repairId, status, createdAt }
```

### Get Repair Details
```
GET /api/repairs/:id
Response: {
  id, productId, productName, orderId,
  issueDescription, issueCategory,
  status, priority, images,
  createdAt, estimatedCompletionDate,
  repairCost, warranty: { ... }
}
```

### Update Repair Status (Admin)
```
PUT /api/repairs/:id/status
Body: { status: enum, notes: string }
Response: { success, message, updatedRepair }
```

---

## 📦 Backend Dependencies (package.json)

```json
{
  "dependencies": {
    "express": "^4.18.0",
    "mysql2": "^3.6.0",
    "dotenv": "^16.3.0",
    "jsonwebtoken": "^9.1.0",
    "bcrypt": "^5.1.0",
    "joi": "^17.11.0",
    "cors": "^2.8.5",
    "nodemailer": "^6.9.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^6.3.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0",
    "nodemon": "^3.0.0"
  }
}
```

---

**Happy Backend Coding! 🚀**

*Last Updated: 2026-12-05*  
*Version: 2.0*
