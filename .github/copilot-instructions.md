# 🏪 AP Store - Hướng Dẫn Chung Cho Copilot

**Phiên bản:** 2.1  
**Ngày cập nhật:** 2026-12-08  
**Kinh nghiệm:** 10 năm Full-Stack Development  

---

## 📌 applyTo

**Phạm vi áp dụng:** Toàn bộ dự án (AP Store)  
**Người áp dụng:** Tất cả developer, Copilot agents  
**Khi nào áp dụng:**
- Khởi tạo dự án
- Bất kỳ task nào không được xác định rõ về frontend hay backend
- Quyết định thiết kế chung (cấu trúc, git workflow, security)
- Code review toàn bộ dự án

**Ưu tiên:** Luôn áp dụng trước (highest priority)  
**Kết hợp với:**
- `frontend.instructions.md` → khi làm frontend
- `backend.instructions.md` → khi làm backend

---

## 📋 Mục Tiêu Dự Án

Xây dựng platform thương mại điện tử (E-commerce) hiệu suất cao với:
- **Frontend**: React 18.x + Vite 5.x + Tailwind CSS 3.x (UI sạch, hiệu suất tối ưu)
- **Backend**: Node.js 18.x + Express 4.x + MySQL 8.x (API RESTful, database robust)
- **Tính năng chính**: Quản lý sản phẩm, giỏ hàng, đơn hàng, thanh toán
- **Tính năng mới**: Quản lý sửa chữa & bảo hành (Repair & Warranty Management)
- **QA tự động**: Tự cập nhật tính năng hoàn thành & tự test

---

## 📁 Cấu Trúc Dự Án

```
ap-store/
├── .github/
│   ├── copilot-instructions.md          # 📄 Hướng dẫn chung Copilot (file này)
│   ├── instructions/
│   │   ├── frontend.instructions.md     # Frontend-specific guidelines
│   │   └── backend.instructions.md      # Backend-specific guidelines
│   └── workflows/                       # CI/CD workflows
│       ├── test.yml
│       └── deploy.yml
│
├── ap-frontend/                         # React + Vite Project
├── ap-backend/                          # Node.js + Express Project
├── docs/                                # Tài liệu dự án
├── README.md                            # Project overview
└── .gitignore
```

---

## 🛠️ Stack Công Nghệ

### Frontend
```
React 18.x              - UI library
Vite 5.x               - Build tool (tối ưu hóa tốc độ)
Tailwind CSS 3.x       - Utility-first CSS
React Router v6        - Navigation
Zustand / Context API  - State management
Axios                  - HTTP client
React Query            - Data fetching
Swiper 11.x            - Carousel/Slider components
```

### Backend
```
Node.js 18.x          - Runtime
Express 4.x           - Web framework
MySQL 8.x             - Database
JWT                   - Authentication
Bcrypt                - Password hashing
Joi                   - Validation
```

### DevTools & Testing
```
Jest                  - Unit testing
Supertest             - API testing
ESLint + Prettier     - Code quality
```

---

## 🎨 Quy Tắc Chung (General Guidelines)

### 1. Code Quality Standards

#### ESLint & Prettier
- **Luôn bật ESLint & Prettier** từ ngày đầu
- Tự động format code trước khi commit
- Fix tất cả linting warnings
- Không disable ESLint rules trừ khi có lý do chính đáng

#### Naming Conventions
```javascript
// Files & Folders
components/        // Lowercase, PascalCase for components
services/          // Lowercase, camelCase for files
utils/             // Lowercase, camelCase for files
pages/             # PascalCase for page files (Home.jsx, Products.jsx)

// Functions & Variables
const getUserById = () => {}      // camelCase for functions
const userId = 123;               // camelCase for variables
const MAX_ATTEMPTS = 3;           // UPPER_CASE for constants

// React Components
export function ProductCard() {}  // PascalCase
export const userStore = {};      // camelCase for stores
```

#### Comments
- **Chỉ comment code cần clarification**
- Không comment hiển nhiên
- Giải thích LẠI_SAO, không phải CÁI GÌ
```javascript
// ✅ Good - Giải thích logic
// Skip deleted items to prevent cascading errors
const activeItems = items.filter(item => !item.deleted_at);

// ❌ Bad - Comment rõ ràng
// Loop through items
items.forEach(item => {
```

### 2. Git Workflow

#### Commit Messages
```bash
# Format: <type>(<scope>): <subject>
# type: feat|fix|refactor|docs|test|chore
# scope: component|api|auth|cart|etc

git commit -m "feat(product): add product filter functionality"
git commit -m "fix(cart): correct total calculation"
git commit -m "docs(readme): update setup instructions"
```

#### Branch Strategy
```bash
# Feature branch
git checkout -b feature/product-filter

# Bugfix branch
git checkout -b bugfix/cart-calculation

# Always squash before merge
git merge --squash feature/product-filter
```

#### PR Guidelines
- Descriptive title & description
- Link related issues
- Screenshots for UI changes
- Self-review before requesting review
- Minimum 1 approval before merge

### 3. Security Best Practices

- **Luôn validate input** từ user
- **Luôn hash password** (bcrypt)
- **Luôn verify JWT token** trên backend
- **Không commit secrets/credentials** (use .env files)
- **Sanitize outputs** để prevent XSS
- **Parameterized queries** để prevent SQL injection
- **CORS configuration** chỉ allow trusted domains

### 4. Performance Guidelines

#### Frontend
- Lazy loading cho images
- Code splitting per route
- Bundle size < 200KB (gzipped)
- LCP < 2.5s, FCP < 1.8s

#### Backend
- Query optimization (indexes)
- Caching strategy (Redis)
- Rate limiting
- Database connection pooling
- API response time < 200ms

### 5. Testing Strategy

#### Unit Tests
```bash
npm test -- authService.test.js
npm test -- productService.test.js
```

#### Integration Tests
```bash
npm run test:integration
# Tests for: Auth, Products, Cart, Orders
```

#### E2E Tests (Recommended)
```bash
npm run test:e2e
# Tests complete user flow
```

**Rule**: Viết test KHI viết code, không phải SAU

### 6. Documentation

- Keep README.md updated
- API documentation (Swagger/OpenAPI)
- Architecture decisions in `docs/`
- Database schema documentation
- Setup guide (SETUP.md)
- Deployment guide (DEPLOYMENT.md)

---

## 🆕 Tính Năng Mới & Nâng Cao

### 1. Repair Service with External Technician Hiring
- **Mô tả**: Khách gọi/tới cửa hàng → Nhân viên tiếp nhận & nhập thông tin → Admin chọn tự sửa hoặc gửi tới service center
- **Frontend Components**: 6 components (RepairRequestForm, ServiceOptionSelector, ServiceCenterModal, ServiceCenterCard, DataSharingNotice, PrivacyConsentCheckboxes)
- **Backend Tables**: repair_requests, repair_services, service_centers, repair_timelines
- **API Endpoints**: 15+ endpoints cho repair management
- **Workflow**: 
  1. 👨 Khách gọi/tới cửa hàng yêu cầu sửa chữa
  2. 👨‍💼 Nhân viên tiếp nhận → Nhập thông tin (mô tả lỗi, ảnh, dữ liệu khách)
  3. 👨‍💼 Admin xem request → Chọn tự sửa HOẶC gửi tới service center
  4. 👨‍💼 Nếu gửi service center → Admin chọn điểm dịch vụ & thợ sửa
  5. 👨‍🔧 Thợ sửa nhận được yêu cầu (dữ liệu được mã hóa)
  6. 👨‍🔧 Thợ sửa cập nhật progress → Khách xem timeline

### 2. Privacy & Data Protection
- **Encryption**: AES-256 for sensitive data (phone, address, name)
- **Transparency**: Clear data sharing notice for users
- **Consent**: Explicit checkbox from staff before sharing with technician
- **Audit Log**: Track all data access attempts
- **Role-based Access**: Only authorized technicians can decrypt
- **Data Flow**: Nhân viên nhập → Mã hóa → Service Center → Chỉ thợ được phân công decrypt

### 3. Service Center Management
- **Location-based Discovery**: Admin tìm service centers gần nhất
- **Technician Assignment**: Admin chọn thợ sửa phù hợp
- **Rating System**: User reviews & ratings cho service centers
- **Working Hours**: Flexible schedule management
- **Admin Control**: Admin quản lý tất cả service center interactions

---

## 📊 API Endpoints Overview

### Authentication (5 endpoints)
```
POST   /api/auth/register           - User registration
POST   /api/auth/login              - User login
POST   /api/auth/logout             - User logout
POST   /api/auth/refresh            - Refresh JWT token
POST   /api/auth/verify-email       - Email verification
```

### Products (6 endpoints)
```
GET    /api/products                - List products (paginated, filterable)
GET    /api/products/:id            - Product details
POST   /api/products                - Create product (admin only)
PUT    /api/products/:id            - Update product (admin only)
DELETE /api/products/:id            - Delete product (admin only)
GET    /api/products/:id/reviews    - Product reviews
```

### Cart (5 endpoints)
```
GET    /api/cart                    - Get user's cart
POST   /api/cart                    - Add item to cart
PUT    /api/cart/:itemId            - Update quantity
DELETE /api/cart/:itemId            - Remove item
DELETE /api/cart                    - Clear entire cart
```

### Orders (8 endpoints)
```
GET    /api/orders                  - List user's orders
GET    /api/orders/:orderId         - Order details
POST   /api/orders                  - Create new order
PUT    /api/orders/:orderId         - Update order
DELETE /api/orders/:orderId         - Cancel order
GET    /api/orders/:orderId/tracking    - Track order
POST   /api/orders/:orderId/reorder     - Reorder
GET    /api/orders/:orderId/invoice     - Download invoice
```

### Repair Management (15+ endpoints) 🆕
```
# Staff endpoints (tiếp nhận & nhập thông tin từ khách)
POST   /api/repairs                 - Staff creates repair (tiếp nhận từ khách)
GET    /api/repairs/staff/pending   - Staff view pending repairs
PUT    /api/repairs/:id/details     - Staff update repair details

# Admin endpoints (quản lý & chọn dịch vụ sửa)
GET    /api/repairs/admin/all       - Admin dashboard: all repairs
GET    /api/repairs/admin/stats     - Repair statistics
PUT    /api/repairs/:id/status      - Admin update status (admin only)
PUT    /api/repairs/:id/assign      - 🔑 Admin assign to service center (admin only)
PUT    /api/repairs/:id/technician  - 🔑 Admin assign technician (admin only)
PUT    /api/repairs/:id/cost        - Admin update repair cost
PUT    /api/repairs/:id/payment     - Process payment
GET    /api/repairs/:id/timeline    - View timeline updates

# Customer endpoints (xem progress)
GET    /api/repairs/:id             - Customer view their repair details
GET    /api/repairs/:id/timeline    - Customer view repair timeline
PUT    /api/repairs/:id/rate        - Customer rate service (after completion)

# Service center endpoints
GET    /api/service-centers         - List all service centers
GET    /api/service-centers/:id     - Service center details
GET    /api/service-centers/near    - Find nearest centers (for admin search)
POST   /api/repairs/:id/hire-service - Hire/assign to service center (admin)
```

### Warranty Management (5 endpoints) 🆕
```
GET    /api/warranties              - List user's warranties
GET    /api/warranties/:id          - Warranty details
POST   /api/warranties              - Register warranty
PUT    /api/warranties/:id          - Update warranty (admin)
POST   /api/warranties/:id/claim    - File warranty claim
```

**Total: 50+ endpoints** → Xem chi tiết tại `ap-backend/README.md`

---

## 🗄️ Database Schema Overview

### Core Tables (5)
```
users                  - User accounts & profiles
products               - Product catalog
orders                 - Customer orders
order_items            - Order line items
cart_items             - Shopping cart items
```

### Financial Tables (2)
```
payments               - Payment records
promo_codes            - Discount codes
```

### Repair & Warranty Tables (4) 🆕
```
repair_requests        - Repair requests từ khách
                         (staff nhập → admin chọn tự sửa HOẶC gửi service center)
service_centers        - Service center locations & info (admin chọn)
repair_services        - External repair technician services (admin assigned)
repair_timelines       - Repair status history & timeline (admin & technician updates)
```

### Warranty & Privacy Tables (2) 🆕
```
warranties             - Product warranty records
privacy_logs           - Audit log for data access tracking
```

**Total: 11 tables** → Database schema design complete

---

## 📊 Tailwind CSS Guidelines

### ✅ Allowed Patterns
```jsx
// Simple colors
<div className="bg-white text-gray-900">

// Hover effects (không gradient)
<button className="bg-blue-600 hover:bg-blue-700">

// Basic shadows
<div className="shadow-md rounded-lg">

// Flexbox, Grid, Spacing
<div className="flex justify-between items-center px-4 py-2">
```

### ❌ Avoid/Restrict
```jsx
// NO gradient backgrounds
<div className="bg-gradient-to-r from-blue-500 to-purple-600">

// Keep shadows minimal
<div className="shadow-2xl rounded-3xl">

// Keep designs clean & professional
```

---

## 🎯 Development Workflow

```
1. Create feature branch
   git checkout -b feature/name

2. Code implementation
   # Write code + tests

3. Run tests locally
   npm test

4. Run linter
   npm run lint
   npm run lint:fix  # Auto-fix

5. Commit with message
   git commit -m "feat: description"

6. Push & create PR
   git push origin feature/name

7. Wait for CI/CD pipeline
   # GitHub Actions runs tests automatically

8. Code review
   # Request review from team

9. Merge & deploy
   git merge --squash && git push origin main
```

---

## 🚀 Setup Hướng Dẫn

### Prerequisites
```bash
Node.js 18+ installed
MySQL 8+ running
Git configured
```

### Frontend Setup
```bash
cd ap-frontend
npm install
npm run dev
# Access: http://localhost:5173
```

### Backend Setup
```bash
cd ap-backend
npm install
# Create .env file (copy from .env.example)
npm run migrate      # Run database migrations
npm run seed         # Seed sample data
npm run dev
# Server runs on: http://localhost:5000
```

### Database Setup
```bash
# Create database
mysql -u root -p
CREATE DATABASE ecommerce_db;

# Run migrations
npm run migrate
```

---

## 📌 Key Principles (10 năm kinh nghiệm)

1. **Code Quality**: ESLint + Prettier từ ngày đầu
2. **Testing**: Viết test khi viết code, không phải sau
3. **Documentation**: Giữ updated, cùng lúc code
4. **Git Workflow**: Squash commits, meaningful messages
5. **Performance**: Measure before optimize
6. **Security**: Input validation, never trust client
7. **Scalability**: Design with growth in mind
8. **Team Communication**: Clear PR descriptions, code reviews

---

## 🔧 Troubleshooting Common Issues

### Database Connection Error
```bash
# Check MySQL is running
mysql -u root -p
# Verify .env DATABASE_URL is correct
```

### CORS Error
```javascript
// backend/src/middleware/cors.js
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### Port Already in Use
```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in .env
```

---

## 📚 Learning Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Express.js Guide](https://expressjs.com)
- [MySQL Documentation](https://dev.mysql.com)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)

---

## 📞 Support & Contact

For questions or issues:
- Create GitHub Issue
- Review this documentation
- Check specific instructions in `/instructions/`
- Contact development team

---

**Happy Coding! 🚀**

Với sự kiên trì và theo đúng quy trình, bạn sẽ có một platform thương mại điện tử chuyên nghiệp, hiệu suất cao và dễ bảo trì.

---

*Last Updated: 2026-12-08*  
*Version: 2.1*
