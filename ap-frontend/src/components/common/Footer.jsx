import { Link } from 'react-router-dom';

const COLUMNS = [
  {
    title: 'Hỗ trợ khách hàng',
    links: [
      { text: 'Hotline mua hàng: 1800 6867', to: '/' },
      { text: 'Tra cứu đơn hàng', to: '/orders' },
      { text: 'Tra cứu bảo hành', to: '/warranty' },
      { text: 'Yêu cầu sửa chữa', to: '/repairs' },
      { text: 'Hệ thống điểm dịch vụ', to: '/service-centers' },
    ],
  },
  {
    title: 'Chính sách mua hàng',
    links: [
      { text: 'Chính sách bảo hành', to: '/warranty' },
      { text: 'Chính sách đổi trả', to: '/' },
      { text: 'Chính sách trả góp', to: '/' },
      { text: 'Chính sách giao hàng', to: '/' },
      { text: 'Chính sách bảo mật thông tin', to: '/' },
    ],
  },
  {
    title: 'Thông tin AP Store',
    links: [
      { text: 'Giới thiệu về AP Store', to: '/' },
      { text: 'Hệ thống cửa hàng', to: '/service-centers' },
      { text: 'Tin công nghệ', to: '/' },
      { text: 'Tuyển dụng', to: '/' },
      { text: 'Liên hệ hợp tác', to: '/' },
    ],
  },
  {
    title: 'Danh mục nổi bật',
    links: [
      { text: 'Laptop', to: '/products' },
      { text: 'PC - Máy tính bộ', to: '/products' },
      { text: 'Màn hình', to: '/products' },
      { text: 'Linh kiện máy tính', to: '/products' },
      { text: 'Gaming Gear', to: '/products' },
    ],
  },
];

const PAYMENTS = [
  'VISA',
  'Mastercard',
  'JCB',
  'VNPay',
  'MoMo',
  'ZaloPay',
  'Chuyển khoản',
  'Trả góp 0%',
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className='mt-10 border-t border-gray-200 bg-white text-gray-600'>
      <div className='mx-auto max-w-[1200px] px-4 py-8'>
        <div className='grid grid-cols-2 gap-6 md:grid-cols-5'>
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className='mb-3 text-sm font-bold text-gray-900'>{column.title}</h4>
              <ul className='space-y-2 text-xs'>
                {column.links.map((link) => (
                  <li key={link.text}>
                    <Link to={link.to} className='hover:text-brand'>
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className='col-span-2 md:col-span-1'>
            <h4 className='mb-3 text-sm font-bold text-gray-900'>Email liên hệ</h4>
            <ul className='space-y-2 text-xs'>
              <li>Hỗ trợ: support@apstore.vn</li>
              <li>Bảo hành: warranty@apstore.vn</li>
              <li>Hợp tác: partner@apstore.vn</li>
            </ul>
          </div>
        </div>

        <div className='mt-6'>
          <h4 className='mb-3 text-sm font-bold text-gray-900'>Phương thức thanh toán</h4>
          <div className='flex flex-wrap gap-2'>
            {PAYMENTS.map((payment) => (
              <span
                key={payment}
                className='rounded border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-500'
              >
                {payment}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className='bg-gray-100 py-6'>
        <div className='mx-auto grid max-w-[1200px] gap-4 px-4 text-xs text-gray-600 md:grid-cols-2'>
          <div className='space-y-1'>
            <p className='font-bold uppercase text-gray-800'>Công ty TNHH AP Store</p>
            <p>&copy; {currentYear} AP Store. Tất cả các quyền được bảo lưu.</p>
            <p>Dữ liệu cá nhân của khách hàng được mã hóa AES-256 khi chia sẻ cho điểm dịch vụ.</p>
          </div>
          <div className='space-y-1'>
            <p className='font-bold text-gray-800'>Địa chỉ văn phòng</p>
            <p>Hồ Chí Minh, Việt Nam</p>
            <p>Hotline: 1800 6867 &middot; Email: support@apstore.vn</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
