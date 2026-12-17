import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  ChevronDown,
  Wrench,
  Users,
  Store,
  LogOut,
  Bell,
  Menu,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const ROLE_LABEL = {
  admin: 'Quản trị viên',
  staff: 'Nhân viên tiếp nhận',
  technician: 'Kỹ thuật viên',
  customer: 'Khách hàng',
};

const NAV_ITEMS = [
  {
    to: '/admin',
    end: true,
    icon: LayoutDashboard,
    text: 'Tổng quan',
    roles: ['admin', 'staff', 'technician'],
  },
  { to: '/admin/orders', icon: ShoppingBag, text: 'Đơn hàng', roles: ['admin'] },
  {
    icon: Package,
    text: 'Sản phẩm',
    roles: ['admin'],
    children: [
      { to: '/admin/products', text: 'Sản phẩm' },
      { to: '/admin/categories', text: 'Danh mục' },
      { to: '/admin/brands', text: 'Thương hiệu' },
    ],
  },
  { to: '/admin/repairs', icon: Wrench, text: 'Sửa chữa', roles: ['admin', 'staff', 'technician'] },
  { to: '/admin/accounts', icon: Users, text: 'Tài khoản', roles: ['admin'] },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
    isActive ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
  }`;

const childClass = ({ isActive }) =>
  `block rounded-lg py-2 pl-12 pr-4 text-sm transition ${
    isActive
      ? 'bg-indigo-50 font-semibold text-indigo-600'
      : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
  }`;

// Collapsible group: stays open while one of its pages is the current route
function NavGroup({ item, onNavigate }) {
  const { pathname } = useLocation();
  const containsCurrent = item.children.some((child) => pathname.startsWith(child.to));
  const [manualOpen, setManualOpen] = useState(false);
  const open = manualOpen || containsCurrent;
  const Icon = item.icon;

  return (
    <div>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setManualOpen(!open)}
        className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition hover:bg-indigo-50 hover:text-indigo-600 ${
          containsCurrent ? 'text-indigo-600' : 'text-gray-600'
        }`}
      >
        <Icon size={18} />
        <span className='flex-1'>{item.text}</span>
        <ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className='mt-1 space-y-1'>
          {item.children.map((child) => (
            <NavLink key={child.to} to={child.to} className={childClass} onClick={onNavigate}>
              {child.text}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));
  const isAdmin = user?.role === 'admin';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/admin/accounts?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className='min-h-screen bg-slate-100 text-gray-800'>
      <header className='sticky top-0 z-30 flex h-16 items-center gap-4 bg-white px-4 shadow-sm md:px-6'>
        <Link
          to='/admin'
          className='flex items-center gap-2 text-lg font-bold text-indigo-600 md:w-52'
        >
          <ShieldCheck size={22} />
          AP Admin
        </Link>

        <button
          type='button'
          onClick={() => setSidebarOpen((open) => !open)}
          aria-label='Mở menu'
          className='rounded p-2 text-gray-500 hover:bg-gray-100 md:hidden'
        >
          <Menu size={20} />
        </button>

        {isAdmin && (
          <form onSubmit={handleSearch} className='hidden max-w-md flex-1 md:block'>
            <div className='flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 focus-within:border-indigo-400'>
              <Search size={16} className='text-gray-400' />
              <input
                type='text'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Tìm tài khoản theo tên, email...'
                className='w-full bg-transparent text-sm outline-none'
              />
            </div>
          </form>
        )}

        <div className='ml-auto flex items-center gap-3'>
          <Link
            to='/admin/repairs?status=pending'
            aria-label='Yêu cầu sửa chữa chờ xử lý'
            className='rounded-full p-2 text-gray-500 hover:bg-gray-100'
          >
            <Bell size={18} />
          </Link>
          <div className='flex items-center gap-2'>
            <span className='flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white'>
              {(user?.fullName || user?.email || '?').charAt(0).toUpperCase()}
            </span>
            <div className='hidden text-xs leading-4 md:block'>
              <p className='font-semibold text-gray-800'>{user?.fullName}</p>
              <p className='text-gray-500'>{ROLE_LABEL[user?.role]}</p>
            </div>
          </div>
        </div>
      </header>

      <div className='flex'>
        {sidebarOpen && (
          <button
            type='button'
            aria-label='Đóng menu'
            onClick={() => setSidebarOpen(false)}
            className='fixed inset-0 z-30 bg-black/30 md:hidden'
          />
        )}
        <aside
          className={`fixed bottom-0 left-0 top-16 z-40 w-60 overflow-y-auto bg-white p-4 transition-transform md:static md:z-auto md:min-h-[calc(100vh-4rem)] md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className='space-y-1'>
            {items.map((item) =>
              item.children ? (
                <NavGroup key={item.text} item={item} onNavigate={() => setSidebarOpen(false)} />
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={linkClass}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={18} />
                  {item.text}
                </NavLink>
              )
            )}
            <Link
              to='/'
              className='flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'
            >
              <Store size={18} />
              Về cửa hàng
            </Link>
            <button
              type='button'
              onClick={handleLogout}
              className='flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-600'
            >
              <LogOut size={18} />
              Đăng xuất
            </button>
          </nav>
        </aside>

        <main className='min-w-0 flex-1 bg-gray-50 p-4 md:p-6'>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
