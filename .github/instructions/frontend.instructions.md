# Frontend Development Guidelines

**Phiên bản:** 2.0  
**Ngày cập nhật:** 2026-12-05  

---

## 📌 applyTo

**Phạm vi áp dụng:** Thư mục `ap-frontend/` và mọi code frontend  
**Người áp dụng:** Frontend developers, Copilot khi làm task frontend  
**Khi nào áp dụng:**
- Tạo/chỉnh sửa React components, pages, layouts
- Styling với Tailwind CSS
- State management (Zustand, Context API)
- Routing configuration (React Router)
- API integration (services, hooks)
- Viết frontend tests (unit, E2E)
- Responsive design, UX/UI enhancements
- Performance optimization (lazy loading, code splitting)

**Ưu tiên:** High - sau `copilot-instructions.md`  
**Các dependencies:**
- Phải tuân theo `copilot-instructions.md` trước
- Các Frontend Guidelines này có ưu tiên cao hơn general guidelines trong frontend task

---

## 📁 Frontend Project Structure

```
ap-frontend/
├── src/
│   ├── assets/                      # Hình ảnh, icon, font
│   │   ├── images/
│   │   └── icons/
│   ├── components/                  # Component tái sử dụng
│   │   ├── common/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── product/
│   │   │   ├── ProductCard.jsx
│   │   │   └── ProductList.jsx
│   │   ├── cart/
│   │   │   ├── CartItem.jsx
│   │   │   └── CartSummary.jsx
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   └── RegisterForm.jsx
│   │   ├── repair/                  # 🆕 Repair & Warranty
│   │   │   ├── RepairRequestForm.jsx
│   │   │   ├── RepairCard.jsx
│   │   │   ├── RepairTimeline.jsx
│   │   │   ├── WarrantyInfo.jsx
│   │   │   ├── ServiceCenterModal.jsx   # 🆕 Select service center
│   │   │   ├── ServiceCenterCard.jsx    # 🆕 Service center details
│   │   │   ├── ServiceOptionSelector.jsx # 🆕 Choose service type (self/standard/premium/pickup)
│   │   │   └── ServiceCenterMap.jsx     # 🆕 Map view for nearby centers
│   │   ├── service/                 # 🆕 Service (Hiring service)
│   │   │   ├── ServiceTypeCard.jsx
│   │   │   ├── ServiceTimeline.jsx
│   │   │   └── PickupDeliveryForm.jsx
│   │   └── ui/
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       ├── Modal.jsx
│   │       ├── Card.jsx
│   │       ├── PrivacyBadge.jsx      # 🆕 Data protection indicator
│   │       └── LocationPicker.jsx    # 🆕 Address/location selector
│   ├── pages/                       # Trang chính
│   │   ├── Home.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── OrderHistory.jsx
│   │   ├── Repair.jsx               # 🆕
│   │   ├── RepairDetail.jsx         # 🆕
│   │   ├── WarrantyManagement.jsx   # 🆕
│   │   ├── UserProfile.jsx
│   │   └── NotFound.jsx
│   ├── hooks/                       # Custom hooks
│   │   ├── useAuth.js
│   │   ├── useCart.js
│   │   ├── useRepair.js             # 🆕
│   │   ├── useWarranty.js           # 🆕
│   │   └── useFetch.js
│   ├── context/                     # Context API
│   │   ├── AuthContext.jsx
│   │   ├── CartContext.jsx
│   │   ├── RepairContext.jsx        # 🆕
│   │   └── WarrantyContext.jsx      # 🆕
│   ├── services/                    # API calls
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── orderService.js
│   │   ├── repairService.js         # 🆕
│   │   ├── warrantyService.js       # 🆕
│   │   ├── serviceCenterService.js  # 🆕 Service center API
│   │   ├── repairServiceService.js  # 🆕 Repair service API
│   │   └── api.js
│   ├── styles/
│   │   ├── globals.css
│   │   └── sliders.css
│   ├── utils/
│   │   ├── formatCurrency.js
│   │   ├── validation.js
│   │   └── constants.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .eslintrc.cjs
```

---

## 🎨 Pages Specification

### 1. Home.jsx (Trang Chủ)
**Components**:
- `HeroSlider`: Banner carousel (Swiper)
- `FeaturedProductsSlider`: Sản phẩm bán chạy (responsive 1-2-4)
- `CategoriesSlider`: Danh mục carousel
- `TestimonialsSlider`: Đánh giá khách hàng
- `Newsletter`: Email signup form

**Key Features**:
- 4 slider components (Swiper library)
- Responsive design (mobile-first)
- Auto-rotation with pause on hover
- Lazy loading images

**API Calls**:
```javascript
GET /api/products?featured=true&limit=12  // Featured products
GET /api/categories                        // Categories
GET /api/testimonials                      // Customer testimonials
POST /api/newsletter/subscribe             // Newsletter signup
```

---

### 2. Products.jsx (Danh Sách Sản Phẩm)
**Layout**: Sidebar filters (25%) + Products grid (75%)

**Components**:
- `FilterSidebar`: Category, Price Range, Rating, Stock status, Brand
- `SortDropdown`: Sort by popular, price, newest
- `SearchBar`: Real-time search
- `ProductCard`: Compact card display
- `Pagination`: Page navigation (10 items/page)

**Filters State**:
```javascript
{
  category: null,
  priceRange: [0, 10000000],
  rating: null,
  inStock: false,
  brand: null,
  sortBy: 'popular',
  page: 1,
  search: ''
}
```

**API Calls**:
```javascript
GET /api/products?
  category=${filters.category}&
  minPrice=${filters.priceRange[0]}&
  maxPrice=${filters.priceRange[1]}&
  rating=${filters.rating}&
  inStock=${filters.inStock}&
  brand=${filters.brand}&
  sort=${filters.sortBy}&
  page=${filters.page}&
  limit=10&
  search=${filters.search}

GET /api/categories
GET /api/brands
```

**UX Features**:
- Debounced search (300ms)
- Filter state in URL query params
- Loading skeleton
- Empty state message

---

### 3. ProductDetail.jsx (Chi Tiết Sản Phẩm)
**Components**:
- `ProductImageSlider`: Images carousel with thumbnails (Swiper)
- `ProductInfo`: Price, rating, stock, SKU
- `AddToCartButton`: With quantity selector
- `ProductTabs`: Description, Specs, Reviews
- `ReviewSection`: Customer reviews
- `RelatedProductsSlider`: Similar products carousel (Swiper)

**Key Features**:
- Image zoom on hover/click
- Quantity selector (min: 1, max: stock)
- Wishlist (heart icon)
- Share product (social links)
- Warranty info display
- Related products carousel
- Mobile optimized

**API Calls**:
```javascript
GET /api/products/:id              // Product details
GET /api/products/:id/reviews      // Customer reviews
GET /api/products/:id/related      // Related products
POST /api/cart                     // Add to cart
GET /api/warranties/:productId     // Warranty info
```

---

### 4. Cart.jsx (Giỏ Hàng)
**Layout**: Cart items (70%) + Summary (30%)

**Components**:
- `CartItemRow`: Product info, quantity, price
- `QuantitySelector`: +/- buttons, input field
- `CartSummary`: Subtotal, shipping, tax, total
- `PromoCodeInput`: Discount code entry
- `EmptyCart`: Message when empty

**Key Features**:
- Inline quantity updates
- Remove item with confirmation
- Apply promo code
- Free shipping threshold notification
- Stock availability check
- Persist cart in localStorage

**UX Enhancements**:
- Real-time stock updates
- Low stock warnings
- "You save $XX" for sale items
- Estimated delivery date
- Tax calculation by region

**API Calls**:
```javascript
GET /api/cart                      // Fetch cart
POST /api/cart                     // Add item
PUT /api/cart/:itemId              // Update quantity
DELETE /api/cart/:itemId           // Remove item
POST /api/promo/validate           // Validate promo code
GET /api/shipping/estimate         // Shipping estimate
```

---

### 5. Checkout.jsx (Thanh Toán)
**Multi-step Form**:
1. Shipping Address
2. Shipping Method
3. Payment Method
4. Review & Confirm

**Components**:
- `StepIndicator`: Visual step counter
- `AddressForm`: Shipping address input
- `ShippingMethodSelector`: Radio buttons
- `PaymentMethodSelector`: Card, e-wallet, bank transfer
- `OrderSummary`: Final order review

**Form Validation**:
```javascript
{
  fullName: { required, minLength: 2 },
  email: { required, email format },
  phone: { required, vietnam phone format },
  address: { required, minLength: 5 },
  city: { required },
  province: { required },
  zipCode: { required, pattern: /^\d{5}$/ }
}
```

**Key Features**:
- Multi-step form with validation
- Save address option
- Coupon code application
- Order total update in real-time
- Loading state during payment
- Success/error messages

**API Calls**:
```javascript
POST /api/orders                   // Create order
POST /api/payments/process         // Process payment
GET /api/shipping/methods          // Available shipping
GET /api/addresses                 // Saved addresses
```

---

### 6. OrderHistory.jsx (Lịch Sử Đơn Hàng)
**Features**:
- Status badges: Pending, Processing, Shipped, Delivered, Cancelled
- Quick actions: Track, Reorder, Return
- Expandable order details
- Order timeline/tracking
- Download invoice
- Filter by status, date range
- Search by order number

**API Calls**:
```javascript
GET /api/orders                    // List orders (paginated)
GET /api/orders/:orderId           // Order details
GET /api/orders/:orderId/tracking  // Tracking info
POST /api/orders/:orderId/reorder  // Reorder
GET /api/orders/:orderId/invoice   // Download invoice
```

---

### 7. Repair.jsx (Quản Lý Sửa Chữa) 🆕

**Tabs**:
- My Repairs (Yêu cầu sửa chữa của tôi - tự sửa hoặc thuê thợ sửa ngoài)
- Warranty (Bảo hành)
- History (Lịch sử)

**Features**:
- Create new repair request modal (Tạo yêu cầu sửa chữa + chọn thuê thợ sửa ngoài hay tự sửa)
- Filter by status (Chờ xử lý, Đang sửa, Hoàn thành, Hủy), repair type (Tự sửa / Dịch vụ ngoài)
- Repair cards with status badge + thông tin dịch vụ ngoài (nếu có)
- Quick actions (View Details, Cancel, Pay, Rate)
- Timeline preview (Lộ trình sửa chữa)

**Form Fields** (New Repair Modal - Multi-Step):
```javascript
// Step 1: Issue Details (Mô tả vấn đề)
{
  product: { type: 'select', required: true },
  issueType: { type: 'select', required: true },
  description: { type: 'textarea', required: true, minLength: 20 },
  images: { type: 'file', multiple: true, maxSize: '5MB each' },
  priority: { type: 'select', required: true },
  contactPhone: { type: 'tel', required: true },
  preferredDate: { type: 'date', required: false }
}

// Step 2: Chọn Dịch Vụ Sửa Chữa (Tự Sửa hay Chọn Dịch Vụ Ngoài)
{
  repairType: { 
    type: 'radio', 
    required: true,
    options: [
      { value: 'self-repair', label: 'Tự sửa (không thuê thợ ngoài)', cost: 0 },
      { value: 'service-center', label: 'Chọn dịch vụ sửa từ service center', cost: 'Phụ thuộc dịch vụ' }
    ]
  }
}

// Step 3: Chọn Điểm Dịch Vụ (Chỉ hiển thị nếu repairType = 'service-center')
{
  serviceCenterId: { 
    type: 'modal-select', 
    required: true,
    label: 'Chọn điểm dịch vụ để sửa chữa'
  } // Opens ServiceCenterModal với danh sách các service center gần
}

// Step 4: Xác Nhận Bảo Mật Dữ Liệu 🆕 (Chỉ hiển thị nếu serviceCenterId được chọn)
{
  privacyConsent: { 
    type: 'checkbox', 
    required: true,
    label: 'Tôi đồng ý cho thợ sửa ngoài xem thông tin cần thiết (mã sản phẩm, mô tả lỗi)'
  },
  shareInfoWithCenter: { 
    type: 'checkbox', 
    required: true,
    label: 'Tôi hiểu dữ liệu cá nhân sẽ được mã hóa AES-256 trước khi gửi cho thợ sửa ngoài'
  }
}
```

**Service Selection Modal** 🆕:
- Shows nearby service centers (with distance)
- Filter by: service type, rating, working hours
- Map view option
- Service center details card (opening hours, services, rating)
- Quick book button

**Components Used**:
- `ServiceOptionSelector`: Radio buttons for service types
- `ServiceCenterModal`: Modal for selecting service center
- `ServiceCenterMap`: Map showing nearby centers
- `PrivacyBadge`: Shows data protection info

**API Calls**:
```javascript
GET /api/repairs                   // List repairs
POST /api/repairs                  // Create repair (with serviceCenterId)
GET /api/repairs/:id               // Repair details
PUT /api/repairs/:id               // Update repair
DELETE /api/repairs/:id            // Cancel repair
GET /api/repairs/:id/timeline      // Timeline updates
GET /api/service-centers/near?lat=...&lng=...&radius=5 // Find nearby centers
GET /api/service-centers/:id       // Service center details
```

---

### 8. RepairDetail.jsx (Chi Tiết Sửa Chữa & Thông Tin Dịch Vụ Ngoài) 🆕

**Components**:
- `RepairHeader`: Repair ID, status (Chờ xử lý, Đang sửa, Hoàn thành), dates
- `ProductInfoCard`: Thông tin sản phẩm
- `IssueDescriptionCard`: Mô tả vấn đề + ảnh lỗi
- `WarrantyInfoCard`: Thông tin bảo hành (nếu có)
- `RepairTimeline`: Lộ trình sửa chữa (các bước xử lý)
- `ServiceInfoCard`: 🆕 Thông tin dịch vụ ngoài được chọn (nếu có)
  - Nếu tự sửa: hiển thị "Tự sửa - không có dịch vụ ngoài"
  - Nếu có dịch vụ: hiển thị tên điểm dịch vụ, thợ sửa, chi phí
- `PrivacyInfoCard`: 🆕 Trạng thái bảo mật & mã hóa dữ liệu (chỉ nếu có dịch vụ ngoài)
- `ActionButtons`: Thanh toán, hủy, đánh giá dịch vụ

**Key Features**:
- Full repair journey visibility (Toàn bộ quá trình sửa chữa)
- Timeline with technician notes (Ghi chú từ thợ sửa ngoài nếu có)
- Image gallery of issue/repair work (Ảnh vấn đề và quá trình sửa)
- Warranty coverage info (Thông tin bảo hành)
- 🆕 Service center & technician info (Thông tin điểm dịch vụ & thợ sửa được chọn - nếu có)
- 🆕 Service status tracking (Theo dõi trạng thái sửa chữa từ thợ sửa ngoài)
- 🆕 Data encryption indicator (Chỉ báo dữ liệu được mã hóa)
- Repair cost estimation (Ước tính chi phí sửa)
- Online payment option (Thanh toán trực tuyến)
- Download receipt after completion (Tải hóa đơn sau khi hoàn thành)

**Service Info Display** (Thông Tin Dịch Vụ Ngoài - nếu chọn):
```javascript
{
  serviceCenterId: number,              // Mã điểm dịch vụ
  serviceCenterName: string,            // Tên điểm dịch vụ (Service Center)
  technicianName: string,               // Tên thợ sửa được phân công
  technicianPhone: string,              // SĐT thợ sửa (encrypted)
  estimatedCompletionDate: date,        // Ngày hoàn thành dự kiến
  serviceCost: number,                  // Chi phí dịch vụ sửa (không bao gồm phụ tùng)
  status: enum                          // Trạng thái dịch vụ (scheduled/in-service/completed)
}
```

**Privacy Badge Component** 🆕 (Chỉ hiển thị nếu có dịch vụ ngoài):
- Shows "🔒 Dữ liệu của bạn được bảo vệ bằng mã hóa AES-256"
- Click to view privacy details (Xem chi tiết bảo mật)
- Shows what data is shared with repair technician (Dữ liệu nào được chia sẻ với thợ sửa ngoài)
  - ✅ Mã sản phẩm, Mô tả lỗi, Ảnh
  - ❌ SĐT (mã hóa), Địa chỉ (mã hóa), Tên (mã hóa)

**API Calls**:
```javascript
GET /api/repairs/:id                   // Repair details
GET /api/repairs/:id/timeline          // Timeline updates từ thợ sửa ngoài
PUT /api/repairs/:id/payment           // Thanh toán chi phí dịch vụ
PUT /api/repairs/:id/rate              // Đánh giá dịch vụ ngoài
```

### 9. WarrantyManagement.jsx (Quản Lý Bảo Hành) 🆕

**Tabs**:
- Active Warranties
- Expired Warranties
- Claims History

**Active Warranties Tab**:
- Sort by end date
- Display warranty cards with:
  - Product name
  - Warranty type
  - Coverage details
  - Days remaining (color-coded)
  - Quick actions: View Details, File Claim

**Components**:
- `WarrantyCard`: Warranty info card with actions

**API Calls**:
```javascript
GET /api/warranties                // List active warranties
GET /api/warranties?status=expired // Expired warranties
GET /api/warranties/claims         // Warranty claims history
POST /api/warranties/:id/claim     // File warranty claim
```

---

### 10. ServiceCenters.jsx (Danh Sách Điểm Dịch Vụ - Nơi Thuê Thợ Sửa Ngoài) 🆕

**Features**:
- List all service centers (Danh sách các điểm dịch vụ để khách có thể sửa chữa)
- Filter by: location (tỉnh, thành phố), rating
- Search by center name or address (Tìm kiếm theo tên hoặc địa chỉ điểm dịch vụ)
- Sort by: distance (gần nhất), rating (cao nhất), name (A-Z)
- Service center card with:
  - Center name, address, distance (Tên điểm dịch vụ, địa chỉ, khoảng cách)
  - Opening hours (Giờ làm việc)
  - Rating & review count (Đánh giá & số bình luận)
  - Number of available technicians (Số thợ sửa có sẵn)
  - Average repair time (Thời gian sửa trung bình)
  - Quick contact button (Nút liên hệ nhanh)
  - "Select This Center" button (Nút chọn điểm dịch vụ này)

**Map Integration** 🆕 (Tích Hợp Bản Đồ):
- Display all centers on map (Hiển thị tất cả điểm dịch vụ trên bản đồ)
- Click marker to view center details (Click vào marker để xem chi tiết)
- Geolocation to find nearest centers (Dùng định vị GPS để tìm điểm gần nhất)
- Distance calculation (Tính toán khoảng cách)
- Heatmap of service density (Sơ đồ nhiệt - mật độ điểm dịch vụ)

**Components**:
- `ServiceCenterCard`: Center information card (Thẻ thông tin điểm dịch vụ)
- `ServiceCenterMap`: Map view with markers (Bản đồ hiển thị marker của từng điểm)
- `ServiceCenterFilters`: Filter sidebar (Thanh lọc bên trái)
- `ServiceCenterDetails`: Modal with full details (Modal hiển thị đầy đủ thông tin)
- `TechnicianAvailabilityBadge`: Badge showing availability (Badge hiển thị thợ sửa có sẵn)

**API Calls**:
```javascript
GET /api/service-centers              // List all service centers (Danh sách tất cả điểm dịch vụ)
GET /api/service-centers/:id          // Service center details (Chi tiết điểm dịch vụ)
GET /api/service-centers/near?lat=...&lng=...&radius=5 // Nearby centers (Điểm gần nhất)
GET /api/service-centers/:id/reviews  // Service center reviews (Đánh giá điểm dịch vụ)
POST /api/service-centers/:id/review  // Post review (Bình luận/đánh giá)
```

---

### 11. ServiceCenterDetail.jsx (Chi Tiết Điểm Dịch Vụ - Nơi Thuê Thợ Sửa Ngoài) 🆕

**Sections**:
- **Header**: Center name, address, rating (Tên điểm dịch vụ, địa chỉ, đánh giá)
- **Contact Info**: Phone, email, website (Thông tin liên hệ: SĐT, email, website)
- **Location Map**: Full screen map with directions (Bản đồ toàn màn hình với chỉ đường)
- **Working Hours**: Weekly schedule with status (Open/Closed/Coming Soon) (Giờ làm việc: lịch hàng tuần, trạng thái)
- **Services**: Available services with pricing (Dịch vụ có sẵn)
  - Service details & estimated repair time (Mô tả dịch vụ & thời gian sửa dự kiến)
  - Included in service (Bao gồm trong dịch vụ)
- **Staff Info**: 🔒 Manager name & contact (encrypted) (Thông tin nhân viên: quản lý - mã hóa)
- **Technicians**: Available technicians with specialization (Danh sách thợ sửa có sẵn với chuyên môn)
  - Technician name (Tên thợ)
  - Experience years (Năm kinh nghiệm)
  - Specialty areas (Lĩnh vực chuyên môn)
  - Rating (Đánh giá từ khách)
- **Reviews**: Customer reviews and ratings (Đánh giá khách hàng)
- **Selection Section**: "Select This Center" button (Nút "Chọn Điểm Dịch Vụ Này")

**Responsive Design**:
- Mobile: Stack sections vertically, map below (Xếp theo chiều dọc, bản đồ dưới)
- Desktop: Sidebar with info, map on right (Thanh bên trái info, bản đồ phải)
- Tablet: 2-column layout (Bố cục 2 cột)

---

### 12. UserProfile.jsx (Hồ Sơ Người Dùng)

**Tabs**:
- Profile Information
- Addresses
- Payment Methods
- Security Settings
- Notifications Preferences

**Profile Information Tab**:
- Avatar upload
- Full name, email, phone, DOB, gender
- Edit & save functionality

**Addresses Tab**:
- Add/Edit/Delete addresses
- Set default address
- Display address details

**Payment Methods Tab**:
- Add payment method
- Set default payment method
- Delete payment method

**Security Settings Tab**:
- Change password
- Two-factor authentication
- Active sessions management

**API Calls**:
```javascript
GET /api/user/profile              // Get profile
PUT /api/user/profile              // Update profile
GET /api/user/addresses            // Get addresses
POST /api/user/addresses           // Add address
PUT /api/user/addresses/:id        // Update address
DELETE /api/user/addresses/:id     // Delete address
GET /api/user/payment-methods      // Get payment methods
POST /api/user/payment-methods     // Add payment method
DELETE /api/user/payment-methods/:id // Delete payment method
PUT /api/user/change-password      // Change password
GET /api/user/sessions             // Active sessions
DELETE /api/user/sessions/:id      // Logout session
```

---

## 🎠 Slider Components (Reusable) 🆕

### Setup
```bash
npm install swiper react-swiper
```

### Components Location
```
components/sliders/
├── HeroSlider.jsx
├── FeaturedProductsSlider.jsx
├── CategoriesSlider.jsx
├── TestimonialsSlider.jsx
├── ProductImageSlider.jsx
├── SliderConfig.js
└── styles/sliders.css
```

### Features
✅ Responsive (1-2-4 items on mobile-tablet-desktop)  
✅ Auto-rotation with pause on hover  
✅ Touch/swipe + keyboard navigation  
✅ Lazy loading images  
✅ ARIA labels & accessibility  

---

## 🎯 Routing Configuration (App.jsx)

```jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/common/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Protected Routes */}
      <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
      <Route path="/repairs" element={<ProtectedRoute><Repair /></ProtectedRoute>} />
      <Route path="/repairs/:id" element={<ProtectedRoute><RepairDetail /></ProtectedRoute>} />
      <Route path="/warranty" element={<ProtectedRoute><WarrantyManagement /></ProtectedRoute>} />
      <Route path="/service-centers" element={<ProtectedRoute><ServiceCenters /></ProtectedRoute>} />
      <Route path="/service-centers/:id" element={<ProtectedRoute><ServiceCenterDetail /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
      
      {/* Admin Routes */}
      <Route path="/admin/repairs" element={<ProtectedRoute adminOnly><RepairAdminDashboard /></ProtectedRoute>} />
      
      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
```

---

## 🔐 Data Privacy & Security for Frontend (Bảo Mật Dữ Liệu Khách Khi Thuê Thợ Sửa Ngoài) 🆕

### Privacy Protection Features (Tính Năng Bảo Vệ Dữ Liệu)

1. **Encryption Indicator (Chỉ Báo Mã Hóa)**
   - Display 🔒 badge when data is encrypted (Hiển thị badge khi dữ liệu được mã hóa)
   - Show tooltip: "Dữ liệu của bạn được bảo vệ bằng mã hóa AES-256"
   - Clear visual indicator on repair forms để khách hiểu dữ liệu an toàn

2. **Minimal Data Sharing (Chia Sẻ Dữ Liệu Tối Thiểu)**
   - Only send necessary information to external repair technician (Chỉ gửi thông tin cần thiết cho thợ sửa ngoài)
   - Don't share: phone, address, full name, DOB (không chia sẻ: SĐT, địa chỉ, tên, DOB)
   - Only share: product ID, issue description, images (chỉ chia sẻ: mã sản phẩm, mô tả lỗi, ảnh)
   - Clear "Required" vs "Optional" labels để khách biết dữ liệu nào bắt buộc

3. **Data Sharing Transparency (Minh Bạch Chia Sẻ Dữ Liệu)**
   - Show exactly what data will be shared with repair technician (Hiển thị rõ dữ liệu nào sẽ gửi cho thợ sửa ngoài)
   - Explicit consent checkbox required (Yêu cầu tích vào checkbox đồng ý)
   - Privacy policy link on repair form để khách đọc chi tiết
   - Show encryption method (AES-256) để xây dựng lòng tin

4. **Privacy Components (Component Bảo Mật)**
   ```jsx
   // PrivacyBadge Component - Chỉ báo dữ liệu được bảo vệ
   export function PrivacyBadge() {
     return (
       <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
         <LockIcon size={16} />
         <span>🔒 Bảo vệ bằng mã hóa AES-256</span>
         <InfoIcon className="cursor-help" onClick={() => setShowDetails(true)} />
       </div>
     );
   }
   
   // Data Sharing Notice - Thông báo những dữ liệu chia sẻ với thợ sửa ngoài
   export function DataSharingNotice({ techniciansName = '' }) {
     return (
       <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
         <p className="text-sm font-semibold mb-3 text-blue-900">
           📋 Những thông tin sẽ gửi cho thợ sửa ngoài ({techniciansName}):
         </p>
         <div className="grid md:grid-cols-2 gap-4">
           <div>
             <p className="text-xs font-semibold text-green-700 mb-2">✅ Được Chia Sẻ (Công Khai):</p>
             <ul className="text-xs space-y-1 text-gray-700">
               <li>• Mã sản phẩm</li>
               <li>• Mô tả lỗi</li>
               <li>• Ảnh chụp lỗi</li>
               <li>• Độ ưu tiên sửa</li>
             </ul>
           </div>
           <div>
             <p className="text-xs font-semibold text-orange-700 mb-2">🔒 Được Mã Hóa (AES-256):</p>
             <ul className="text-xs space-y-1 text-gray-700">
               <li>• Số điện thoại (mã hóa)</li>
               <li>• Địa chỉ (mã hóa)</li>
               <li>• Tên khách hàng (mã hóa)</li>
               <li>• Email (mã hóa)</li>
             </ul>
           </div>
         </div>
       </div>
     );
   }
   
   // Privacy Consent Checkbox
   export function PrivacyConsentCheckboxes() {
     return (
       <div className="space-y-3 p-4 bg-gray-50 rounded">
         <label className="flex items-start gap-3 cursor-pointer">
           <input type="checkbox" required className="mt-1" />
           <span className="text-sm text-gray-700">
             Tôi đồng ý cho thợ sửa ngoài xem thông tin cần thiết 
             (mã sản phẩm, mô tả lỗi, ảnh) để có thể sửa chữa
           </span>
         </label>
         <label className="flex items-start gap-3 cursor-pointer">
           <input type="checkbox" required className="mt-1" />
           <span className="text-sm text-gray-700">
             Tôi hiểu dữ liệu cá nhân (SĐT, địa chỉ, tên) sẽ được 
             <strong> mã hóa AES-256 </strong>trước khi gửi cho thợ sửa ngoài
           </span>
         </label>
         <p className="text-xs text-gray-500 mt-2">
           🔐 Chỉ thợ sửa được phân công mới có thể giải mã thông tin của bạn
         </p>
       </div>
     );
   }
   ```

5. **Consent Management (Quản Lý Sự Đồng Ý)**
   ```jsx
   // On repair form submit - Khi gửi form sửa chữa với thuê thợ sửa ngoài
   const handleRepairSubmit = async (formData) => {
     // Require explicit consent (Yêu cầu tích vào checkbox đồng ý)
     if (!formData.privacyConsent || !formData.shareInfoWithCenter) {
       showError('Bạn phải đồng ý với các điều khoản bảo mật & chia sẻ dữ liệu');
       return;
     }
     
     // Nếu không thuê thợ sửa ngoài (self-repair)
     if (formData.serviceType === 'self-repair') {
       // Dữ liệu không gửi cho bất kỳ ai
       console.log('Tự sửa - không có dữ liệu nào gửi cho bên thứ ba');
     } else {
       // Nếu thuê thợ sửa ngoài - hiển thị xác nhận
       const confirmMsg = `
         📋 XÁC NHẬN THÔNG TIN GỬI CHO THỢ SỬA NGOÀI:
         
         Điểm dịch vụ: ${serviceCenterName}
         Loại dịch vụ: ${formData.serviceType}
         
         ✅ Thông tin được chia sẻ (công khai):
         - Mã sản phẩm: ${formData.product}
         - Mô tả lỗi: ${formData.description.substring(0, 50)}...
         - Ảnh lỗi: ${formData.images.length} ảnh
         
         🔒 Thông tin được mã hóa AES-256:
         - Số điện thoại (mã hóa)
         - Địa chỉ (mã hóa)
         - Tên khách hàng (mã hóa)
         
         Bạn đồng ý tiếp tục?
       `;
       
       if (window.confirm(confirmMsg)) {
         submitRepair(formData);
       }
     }
   };
   ```
     }
   };
   ```

---

## 📝 Component Development Best Practices

### 1. Component Structure
```jsx
// ✅ Good - Clear component structure
export function ProductCard({ product, onAddToCart }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <img src={product.image} alt={product.name} />
      <h3 className="font-semibold mt-2">{product.name}</h3>
      <p className="text-blue-600 font-bold">${product.price}</p>
      <button onClick={() => onAddToCart(product.id)}>
        Add to Cart
      </button>
    </div>
  );
}
```

### 2. Custom Hooks
```javascript
// ✅ Good - Reusable logic
export function useCart() {
  const [items, setItems] = useState([]);
  
  const addItem = (product) => {
    // Add logic
  };
  
  const removeItem = (id) => {
    // Remove logic
  };
  
  return { items, addItem, removeItem };
}
```

### 3. Context Management
```jsx
// ✅ Good - Context for auth
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  
  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}
```

---

## 🎨 Styling Rules

### Tailwind CSS
- Use utility classes for styling
- Keep designs clean & minimal
- NO gradient backgrounds
- Simple colors (white, gray, blue, red, green)
- Basic shadows (shadow-md, shadow-lg)

### File Organization
```css
/* globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom utilities */
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700;
  }
}
```

---

## 🧪 Testing Frontend Components

### Unit Tests (Jest)
```javascript
describe('ProductCard', () => {
  test('should render product name', () => {
    // Test render
  });
  
  test('should call onAddToCart when button clicked', () => {
    // Test click handler
  });
});
```

### E2E Tests (Recommended)
```javascript
// Complete user flow test
// Register → Browse → Add to Cart → Checkout
```

---

## 📦 Frontend Dependencies (package.json)

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "@tanstack/react-query": "^5.0.0",
    "swiper": "^11.0.0",
    "react-swiper": "^11.0.0",
    "tailwindcss": "^3.3.0",
    "zustand": "^4.4.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0",
    "postcss": "^8.4.32",
    "autoprefixer": "^10.4.16"
  }
}
```

---

## 🚀 Frontend Development Commands

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# ESLint
npm run lint
npm run lint:fix

# Format with Prettier
npm run format

# Test
npm test
npm run test:watch
npm run test:coverage
```

---

## 📌 Frontend Checklist

- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Accessibility (ARIA labels, semantic HTML)
- [ ] Performance (lazy loading, code splitting)
- [ ] Error handling (error boundaries, toast notifications)
- [ ] Loading states (skeleton screens, spinners)
- [ ] Empty states (helpful messages)
- [ ] Form validation (client-side + error messages)
- [ ] API error handling (network errors, 404, 500)
- [ ] Authentication (protected routes, token refresh)
- [ ] SEO (meta tags, structured data)

---

**Happy Frontend Coding! 🎨**

*Last Updated: 2026-12-05*  
*Version: 2.0*
