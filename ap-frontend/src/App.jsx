import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderHistory from './pages/OrderHistory';
import OrderDetail from './pages/OrderDetail';
import ServiceCenters from './pages/ServiceCenters';
import { ForgotPassword, ResetPassword, VerifyEmail } from './pages/AccountRecovery';
import Repair from './pages/Repair';
import RepairDetail from './pages/RepairDetail';
import WarrantyManagement from './pages/WarrantyManagement';
import UserProfile from './pages/UserProfile';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAccounts from './pages/admin/AdminAccounts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import { AdminCategories, AdminBrands } from './pages/admin/AdminCatalogPages';
import AdminRepairs from './pages/admin/AdminRepairs';

// Layouts
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import FloatingContact from './components/common/FloatingContact';
import AdminLayout from './components/admin/AdminLayout';

const BUSINESS_ROLES = ['admin', 'staff', 'technician'];

function SiteLayout() {
  return (
    <div className='min-h-screen flex flex-col'>
      <Header />
      <main className='flex-grow'>
        <Outlet />
      </main>
      <FloatingContact />
      <Footer />
    </div>
  );
}

function PageContainer() {
  return (
    <div className='container mx-auto px-4 py-8'>
      <Outlet />
    </div>
  );
}

const protect = (element) => <ProtectedRoute>{element}</ProtectedRoute>;

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route
              path='/admin'
              element={
                <ProtectedRoute roles={BUSINESS_ROLES}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route
                path='orders'
                element={
                  <ProtectedRoute adminOnly>
                    <AdminOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path='products'
                element={
                  <ProtectedRoute adminOnly>
                    <AdminProducts />
                  </ProtectedRoute>
                }
              />
              <Route
                path='categories'
                element={
                  <ProtectedRoute adminOnly>
                    <AdminCategories />
                  </ProtectedRoute>
                }
              />
              <Route
                path='brands'
                element={
                  <ProtectedRoute adminOnly>
                    <AdminBrands />
                  </ProtectedRoute>
                }
              />
              <Route path='repairs' element={<AdminRepairs />} />
              <Route
                path='accounts'
                element={
                  <ProtectedRoute adminOnly>
                    <AdminAccounts />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route element={<SiteLayout />}>
              <Route path='/' element={<Home />} />
              <Route path='/products/:id' element={<ProductDetail />} />

              <Route element={<PageContainer />}>
                <Route path='/login' element={<Login />} />
                <Route path='/register' element={<Register />} />
                <Route path='/forgot-password' element={<ForgotPassword />} />
                <Route path='/reset-password' element={<ResetPassword />} />
                <Route path='/verify-email' element={<VerifyEmail />} />
                <Route path='/products' element={<Products />} />
                <Route path='/cart' element={protect(<Cart />)} />
                <Route path='/checkout' element={protect(<Checkout />)} />
                <Route path='/orders' element={protect(<OrderHistory />)} />
                <Route path='/orders/:id' element={protect(<OrderDetail />)} />
                <Route path='/service-centers' element={protect(<ServiceCenters />)} />
                <Route path='/repairs' element={protect(<Repair />)} />
                <Route path='/repairs/:id' element={protect(<RepairDetail />)} />
                <Route path='/warranty' element={protect(<WarrantyManagement />)} />
                <Route path='/profile' element={protect(<UserProfile />)} />
                <Route path='*' element={<NotFound />} />
              </Route>
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
