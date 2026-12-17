# 📚 AP Store - Copilot Documentation

Chào mừng bạn đến với AP Store! Tài liệu này giúp hướng dẫn tất cả developers trong dự án.

## 🗂️ Cấu Trúc Tài Liệu

```
.github/
├── README.md                           # 📄 File này - Hướng dẫn tài liệu
├── copilot-instructions.md             # 📋 Quy tắc chung (tất cả developers)
├── RESTRUCTURE_SUMMARY.md              # 📊 Tóm tắt tái cấu trúc
└── instructions/
    ├── frontend.instructions.md        # 🎨 Frontend guidelines (React/Vite)
    └── backend.instructions.md         # 🚀 Backend guidelines (Node/Express/MySQL)
```

---

## 🎯 Hướng Dẫn Nhanh

### 📋 Mọi Developer PHẢI Đọc
1. **[copilot-instructions.md](./copilot-instructions.md)** - Quy tắc chung cho tất cả
   - Code Quality Standards
   - Git Workflow & Commit Messages
   - Security Best Practices
   - Performance Guidelines
   - Testing Strategy

### 🎨 Frontend Developers
2. **[instructions/frontend.instructions.md](./instructions/frontend.instructions.md)**
   - Project Structure
   - Pages Specifications (Home, Products, Cart, etc.)
   - Component Best Practices
   - Tailwind CSS Guidelines
   - Routing & State Management
   - Testing Frontend Components
   - Frontend Checklist

### 🚀 Backend Developers
3. **[instructions/backend.instructions.md](./instructions/backend.instructions.md)**
   - API Endpoints Documentation (25+ endpoints)
   - Database Schema & SQL
   - Authentication & Security
   - Express App Setup
   - Repair & Warranty Features
   - Backend Testing
   - Backend Checklist

---

## 📊 Nội Dung Tài Liệu

### General Guidelines (Copilot Instructions)
- ✅ **Code Quality**: ESLint, Prettier, Naming Conventions
- ✅ **Git Workflow**: Commit messages, Branch strategy, PR guidelines
- ✅ **Security**: Password hashing, JWT, Input validation, XSS protection
- ✅ **Performance**: Frontend optimization, Backend caching, Query optimization
- ✅ **Testing**: Unit tests, Integration tests, E2E tests
- ✅ **Documentation**: README, API docs, Schema documentation

### Frontend Instructions
- ✅ **10+ Pages**: Home, Products, ProductDetail, Cart, Checkout, Orders, Repair, Warranty, Profile
- ✅ **Components**: ProductCard, CartItem, RepairCard, WarrantyInfo, etc.
- ✅ **Sliders**: Hero, FeaturedProducts, Categories, Testimonials, ProductImages (Swiper)
- ✅ **State Management**: Context API, Custom Hooks, Services
- ✅ **Routing**: React Router v6 configuration
- ✅ **Styling**: Tailwind CSS best practices
- ✅ **Testing**: Jest, Component tests, E2E

### Backend Instructions
- ✅ **API Endpoints**: Authentication, Products, Cart, Orders, Users, Repair, Warranty (25+ endpoints)
- ✅ **Database Schema**: Users, Products, Orders, Warranties, Repairs, Timeline (8 tables)
- ✅ **Authentication**: JWT token strategy, Password hashing, Middleware
- ✅ **Models & Services**: User, Product, Cart, Order, Warranty, Repair models
- ✅ **Controllers**: Business logic implementation
- ✅ **Testing**: Unit tests, Integration tests, Supertest
- ✅ **Express Setup**: App configuration, Middleware setup, Error handling

---

## 🚀 Khởi Động Nhanh

### 1. Clone Repository
```bash
git clone <repo-url>
cd ap-store
```

### 2. Đọc Tài Liệu
```bash
# Tất cả developers đều đọc
# .github/copilot-instructions.md

# Frontend developers đọc
# .github/instructions/frontend.instructions.md

# Backend developers đọc
# .github/instructions/backend.instructions.md
```

### 3. Setup Dự Án

**Frontend**:
```bash
cd ap-frontend
npm install
npm run dev
# Access: http://localhost:5173
```

**Backend**:
```bash
cd ap-backend
npm install
npm run migrate
npm run seed
npm run dev
# Server: http://localhost:5000
```

### 4. Follow Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature

# Code implementation + tests
# ...

# Commit with proper message
git commit -m "feat(scope): description"

# Push & create PR
git push origin feature/your-feature
```

---

## 📋 Checklists

### Frontend Development Checklist
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Accessibility (ARIA labels, semantic HTML)
- [ ] Performance (lazy loading, code splitting)
- [ ] Error handling (error boundaries, toast)
- [ ] Form validation (client-side + messages)
- [ ] API error handling
- [ ] Authentication (protected routes)
- [ ] Tests passing (Jest + E2E)
- [ ] ESLint passing (no warnings)
- [ ] Prettier formatted code

### Backend Development Checklist
- [ ] Database migrations created
- [ ] API endpoints implemented
- [ ] Input validation on all endpoints
- [ ] Authentication implemented (JWT)
- [ ] Error handling with proper HTTP status
- [ ] API documentation updated
- [ ] Database indexes optimized
- [ ] Rate limiting implemented
- [ ] Tests passing (Jest + Supertest)
- [ ] Security checks passed

---

## 🎓 Key Principles (10 năm kinh nghiệm)

1. **Code Quality**: ESLint + Prettier từ ngày đầu
2. **Testing**: Viết test khi viết code, không phải sau
3. **Documentation**: Giữ updated, cùng lúc code
4. **Git Workflow**: Squash commits, meaningful messages
5. **Performance**: Measure before optimize
6. **Security**: Input validation, never trust client
7. **Scalability**: Design with growth in mind
8. **Team Communication**: Clear PR descriptions, code reviews

---

## 📞 Support & Help

### Nếu bạn gặp vấn đề:
1. **Kiểm tra Copilot Instructions**: Có thể đã có giải pháp
2. **Kiểm tra Troubleshooting section**: Database connection, CORS, Port errors
3. **Tạo GitHub Issue**: Với chi tiết cụ thể
4. **Liên hệ team**: Trực tiếp hoặc qua Discord/Slack

### Nếu tài liệu không rõ:
- Mở GitHub Issue với "docs" label
- Đề xuất cách viết lại
- Giúp cải thiện tài liệu cho team

---

## 📚 Thêm Tài Liệu

### Ngoài `.github/`
- **README.md**: Project overview
- **SETUP.md**: Detailed setup instructions (nếu có)
- **API_DOCUMENTATION.md**: Swagger/OpenAPI (nếu có)
- **DATABASE_SCHEMA.md**: Detailed database schema (nếu có)
- **DEPLOYMENT.md**: Production deployment guide (nếu có)

---

## 🔄 Cập Nhật Tài Liệu

**Khi thêm feature mới:**
1. Cập nhật `.github/copilot-instructions.md` (nếu ảnh hưởng đến general rules)
2. Cập nhật `.github/instructions/frontend.instructions.md` hoặc `backend.instructions.md` (tùy thuộc)
3. Cập nhật API endpoints / Pages specifications / Database schema
4. Thêm testing guidelines cho feature mới

---

## ✨ Tính Năng Của Dự Án

### Phase 1: MVP ✅
- [x] Authentication (Register, Login, Logout)
- [x] Products (List, Detail, Search, Filter)
- [x] Cart (Add, Remove, Update)
- [x] Orders (Create, History, Tracking)
- [x] User Profile

### Phase 2: Enhancement 🚧
- [ ] Payment Gateway (Stripe/VNPay)
- [ ] Wishlist
- [ ] Reviews & Ratings
- [ ] Notifications (Email/SMS)
- [ ] Admin Panel

### Phase 3: Repair & Warranty ⭐ NEW
- [ ] Warranty Registration
- [ ] Repair Requests
- [ ] Warranty Claims
- [ ] Service Status Tracking
- [ ] Service History
- [ ] Admin Repair Dashboard

### Phase 4: Advanced 📋
- [ ] Multi-language (i18n)
- [ ] Analytics
- [ ] Recommendation Engine
- [ ] Mobile App (React Native)

---

## 📊 Technology Stack

### Frontend
```
React 18.x + Vite 5.x + Tailwind CSS 3.x
React Router v6 + Axios + React Query
Swiper (Carousel) + Jest (Testing)
```

### Backend
```
Node.js 18.x + Express 4.x + MySQL 8.x
JWT (Auth) + Bcrypt (Security) + Joi (Validation)
Jest + Supertest (Testing)
```

---

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Vite Guide](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Express.js Guide](https://expressjs.com)
- [MySQL Documentation](https://dev.mysql.com)
- [JWT Best Practices](https://tools.ietf.org/html/rfc7519)

---

## 📝 Version History

| Version | Date | Changes |
|---------|------|---------|
| 2.0 | 2026-12-05 | Restructured from CLAUDE.md to .github/ |
| 1.0 | 2026-12-04 | Initial documentation |

---

## 🏆 Best Practices

### Do's ✅
- ✅ Read copilot-instructions.md first
- ✅ Write tests with your code
- ✅ Use meaningful commit messages
- ✅ Ask questions in PR comments
- ✅ Keep documentation updated
- ✅ Follow naming conventions
- ✅ Validate all user input
- ✅ Request code review before merge

### Don'ts ❌
- ❌ Commit secrets or credentials
- ❌ Use gradient backgrounds in Tailwind
- ❌ Skip input validation
- ❌ Merge without tests
- ❌ Comment obvious code
- ❌ Disable ESLint rules without reason
- ❌ Make unrelated changes in one PR
- ❌ Forget documentation updates

---

**Happy Coding! 🚀**

Với sự kiên trì và theo đúng quy trình, bạn sẽ có một platform thương mại điện tử chuyên nghiệp, hiệu suất cao và dễ bảo trì.

---

*Last Updated: 2026-12-05*  
*Maintainer: Copilot AI Assistant*  
*Contact: Create GitHub Issue for questions*
