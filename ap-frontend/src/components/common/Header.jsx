import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X, ShoppingCart, User, Search, Bell, LayoutGrid, Truck, Phone } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';

const TOP_LINKS = [
  { text: 'Hệ thống Showroom', to: '/service-centers' },
  { text: 'Dành cho Doanh nghiệp', to: '/products' },
  { text: 'Sửa chữa', to: '/repairs' },
  { text: 'Bảo hành', to: '/warranty' },
  { text: 'Hotline: 1800 6867', to: '/' },
  { text: 'Tin công nghệ', to: '/' },
  { text: 'Xây dựng cấu hình', to: '/products' },
  { text: 'Khuyến mãi', to: '/products' },
];

const SUGGESTIONS = [
  'Laptop gaming',
  'MacBook Air M3',
  'Laptop AI',
  'Màn hình 2K',
  'Card đồ họa RTX',
  'Bàn phím cơ',
  'iPhone 16',
];

export default function Header() {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <header className='sticky top-0 z-40 bg-white shadow-sm'>
      <div className='bg-brand text-xs text-white'>
        <div className='mx-auto flex h-8 max-w-[1200px] items-center justify-between gap-6 overflow-x-auto px-4 scrollbar-hide'>
          {TOP_LINKS.map((item) => (
            <Link key={item.text} to={item.to} className='whitespace-nowrap hover:underline'>
              {item.text}
            </Link>
          ))}
        </div>
      </div>

      <div className='mx-auto max-w-[1200px] px-4 py-3'>
        <div className='flex items-center gap-4'>
          <Link to='/' className='flex flex-shrink-0 items-center gap-2'>
            <span className='flex h-9 w-9 items-center justify-center rounded bg-brand text-white'>
              <LayoutGrid size={20} />
            </span>
            <span className='text-xl font-extrabold tracking-tight text-brand'>AP STORE</span>
          </Link>

          <form onSubmit={handleSearch} className='hidden flex-1 md:block'>
            <div className='flex overflow-hidden rounded-lg border border-gray-300 bg-gray-50 focus-within:border-brand'>
              <input
                type='text'
                placeholder='Bạn muốn mua gì hôm nay?'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='flex-1 bg-transparent px-4 py-2 text-sm outline-none'
              />
              <button
                type='submit'
                aria-label='Tìm kiếm'
                className='bg-brand px-4 text-white hover:bg-brand-dark'
              >
                <Search size={18} />
              </button>
            </div>
            <div className='mt-1 flex gap-3 overflow-hidden whitespace-nowrap text-xs text-gray-500'>
              {SUGGESTIONS.map((keyword) => (
                <Link
                  key={keyword}
                  to={`/products?search=${encodeURIComponent(keyword)}`}
                  className='hover:text-brand'
                >
                  {keyword}
                </Link>
              ))}
            </div>
          </form>

          <div className='ml-auto flex items-center gap-1 md:ml-0'>
            <Link
              to='/orders'
              className='hidden items-center gap-2 rounded px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 lg:flex'
            >
              <Truck size={20} />
              <span className='leading-4'>
                Tra cứu
                <br />
                đơn hàng
              </span>
            </Link>

            <button
              type='button'
              aria-label='Thông báo'
              className='hidden rounded px-3 py-2 text-gray-600 hover:bg-gray-100 md:block'
            >
              <Bell size={20} />
            </button>

            {isAuthenticated ? (
              <div className='group relative hidden md:block'>
                <Link
                  to='/profile'
                  className='flex items-center gap-2 rounded px-3 py-1 text-xs text-gray-600 hover:bg-gray-100'
                >
                  <User size={20} />
                  <span className='leading-4'>
                    Xin chào
                    <br />
                    <b className='text-gray-800'>{user?.fullName?.split(' ').pop() || 'bạn'}</b>
                  </span>
                </Link>
                <div className='invisible absolute right-0 top-full z-50 w-48 pt-1 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'>
                  <div className='overflow-hidden rounded-lg border border-gray-200 bg-white py-1 text-sm shadow-lg'>
                    <div className='truncate border-b border-gray-100 px-4 py-2 text-xs text-gray-500'>
                      {user?.email}
                    </div>
                    {[
                      { to: '/profile', text: 'Tài khoản của tôi' },
                      { to: '/orders', text: 'Đơn hàng của tôi' },
                      { to: '/repairs', text: 'Sửa chữa' },
                      { to: '/warranty', text: 'Bảo hành' },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className='block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-brand'
                      >
                        {item.text}
                      </Link>
                    ))}
                    {['admin', 'staff', 'technician'].includes(user?.role) && (
                      <Link
                        to='/admin'
                        className='block px-4 py-2 font-semibold text-indigo-600 hover:bg-gray-100'
                      >
                        Trang quản trị
                      </Link>
                    )}
                    <button
                      type='button'
                      onClick={handleLogout}
                      className='block w-full border-t border-gray-100 px-4 py-2 text-left text-red-600 hover:bg-gray-100'
                    >
                      Đăng xuất
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to='/login'
                className='hidden items-center gap-2 rounded px-3 py-1 text-xs text-gray-600 hover:bg-gray-100 md:flex'
              >
                <User size={20} />
                <span className='leading-4'>
                  Đăng nhập
                  <br />
                  <b className='text-gray-800'>Đăng ký</b>
                </span>
              </Link>
            )}

            <Link
              to='/cart'
              aria-label='Giỏ hàng'
              className='flex items-center gap-2 rounded px-3 py-1 text-xs text-gray-600 hover:bg-gray-100'
            >
              <span className='relative'>
                <ShoppingCart size={22} />
                {itemCount > 0 && (
                  <span className='absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-flash px-1 text-[10px] font-bold text-white'>
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </span>
              <span className='hidden leading-4 md:block'>
                Giỏ hàng
                <br />
                <b className='text-gray-800'>{itemCount} sản phẩm</b>
              </span>
            </Link>

            <button
              type='button'
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className='rounded p-2 text-brand hover:bg-gray-100 md:hidden'
              aria-label='Mở menu'
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <form onSubmit={handleSearch} className='mt-3 md:hidden'>
          <div className='flex overflow-hidden rounded-lg border border-gray-300 bg-gray-50'>
            <input
              type='text'
              placeholder='Bạn muốn mua gì hôm nay?'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='flex-1 bg-transparent px-3 py-2 text-sm outline-none'
            />
            <button type='submit' aria-label='Tìm kiếm' className='bg-brand px-3 text-white'>
              <Search size={18} />
            </button>
          </div>
        </form>
      </div>

      {mobileMenuOpen && (
        <nav className='border-t border-gray-200 bg-white md:hidden'>
          <div className='space-y-1 px-4 py-3 text-sm'>
            {[
              { to: '/products', text: 'Sản phẩm' },
              { to: '/repairs', text: 'Sửa chữa' },
              { to: '/warranty', text: 'Bảo hành' },
              { to: '/orders', text: 'Tra cứu đơn hàng' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className='block rounded px-3 py-2 font-medium text-gray-700 hover:bg-gray-100'
              >
                {item.text}
              </Link>
            ))}
            <div className='border-t pt-2'>
              {isAuthenticated ? (
                <>
                  <Link
                    to='/profile'
                    onClick={() => setMobileMenuOpen(false)}
                    className='block rounded px-3 py-2 text-gray-700 hover:bg-gray-100'
                  >
                    Hồ sơ
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='w-full rounded px-3 py-2 text-left text-brand hover:bg-gray-100'
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <Link
                  to='/login'
                  onClick={() => setMobileMenuOpen(false)}
                  className='flex items-center gap-2 rounded px-3 py-2 font-semibold text-brand hover:bg-gray-100'
                >
                  <Phone size={16} /> Đăng nhập / Đăng ký
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
