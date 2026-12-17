const img = (id) => `https://images.unsplash.com/${id}?w=480&h=360&fit=crop`;

const IMAGES = {
  laptop: img('photo-1496181133206-80ce9b88a853'),
  laptop2: img('photo-1593642632823-8f785ba67e45'),
  macbook: img('photo-1517336714731-489689fd1ca8'),
  gaming: img('photo-1603302576837-37561b2e2302'),
  pc: img('photo-1587831990711-23ca6441447b'),
  part: img('photo-1591488320449-011701bb6704'),
  phone: img('photo-1511707267537-b85faf00021e'),
  headphone: img('photo-1505740420928-5e560c06d30e'),
  monitor: img('photo-1527443224154-c4a3942d3acf'),
  mouse: img('photo-1527864550417-7fd91fc51a46'),
  keyboard: img('photo-1587829741301-dc798b83add3'),
  tablet: img('photo-1544244015-0df4b3ffc6b0'),
};

const make = (id, name, brand, price, originalPrice, image, extra = {}) => ({
  id: `demo-${id}`,
  name,
  brand,
  sku: `APS${String(id).padStart(5, '0')}`,
  price,
  originalPrice,
  discount: originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0,
  image,
  images: [image, IMAGES.laptop2, IMAGES.gaming, IMAGES.macbook],
  rating: 4.5,
  reviews: 12 + id,
  stock: 20,
  warrantyMonths: 24,
  ...extra,
});

const laptopSpecs = {
  'Thương hiệu': 'ASUS',
  'Bảo hành': '24 tháng',
  'Màn hình': '15.6" FHD 144Hz',
  CPU: 'AMD Ryzen 7 8845HS',
  RAM: '16GB DDR5',
  'Ổ cứng': '512GB SSD NVMe',
  'Card đồ họa': 'NVIDIA GeForce RTX 3050 6GB',
  'Hệ điều hành': 'Windows 11 Home',
  Pin: '48WHrs',
  'Trọng lượng': '2.2 kg',
};

const laptopAi = [
  make(
    1,
    'Laptop Acer Swift Go 14 AI (Intel Core Ultra 5 125H/ 16GB/ 512GB/ Win 11)',
    'ACER',
    21990000,
    24990000,
    IMAGES.laptop
  ),
  make(
    2,
    'Laptop ASUS Zenbook 14 OLED AI (Ryzen AI 7 350/ 32GB/ 1TB/ Win 11)',
    'ASUS',
    29990000,
    33990000,
    IMAGES.laptop2
  ),
  make(
    3,
    'Laptop Dell XPS 13 AI (Snapdragon X Elite/ 16GB/ 512GB/ Win 11)',
    'DELL',
    32990000,
    36990000,
    IMAGES.macbook
  ),
  make(
    4,
    'Laptop HP OmniBook 5 AI (Ryzen AI 5 340/ 16GB/ 512GB/ Win 11)',
    'HP',
    19990000,
    22490000,
    IMAGES.laptop
  ),
  make(
    5,
    'Laptop Lenovo Yoga Slim 7i AI (Core Ultra 7 258V/ 32GB/ 1TB/ Win 11)',
    'LENOVO',
    35990000,
    39990000,
    IMAGES.laptop2
  ),
];

const laptopOffice = [
  make(
    11,
    'Laptop Acer Aspire 5 (Core i5-13420H/ 16GB/ 512GB/ Win 11)',
    'ACER',
    15990000,
    17990000,
    IMAGES.laptop2
  ),
  make(
    12,
    'Laptop ASUS Vivobook 15 (Core i5-1335U/ 16GB/ 512GB/ Win 11)',
    'ASUS',
    14990000,
    16990000,
    IMAGES.laptop
  ),
  make(
    13,
    'Laptop HP 15 (Ryzen 5 7520U/ 16GB/ 512GB/ Win 11)',
    'HP',
    13490000,
    15490000,
    IMAGES.macbook
  ),
  make(
    14,
    'Laptop Lenovo IdeaPad Slim 3 (Core i5-12450H/ 16GB/ 512GB/ Win 11)',
    'LENOVO',
    14290000,
    16290000,
    IMAGES.laptop2
  ),
  make(
    15,
    'Laptop Dell Inspiron 15 (Core i5-1334U/ 16GB/ 512GB/ Win 11)',
    'DELL',
    16990000,
    18990000,
    IMAGES.laptop
  ),
];

const laptopGaming = [
  make(
    21,
    'Laptop ASUS TUF Gaming A15 FA506NCG-HN329W (Ryzen 7 8845HS/ RTX 3050/ 16GB/ 512GB/ Win 11)',
    'ASUS',
    27990000,
    30990000,
    IMAGES.gaming,
    {
      specifications: laptopSpecs,
      reviews: 8,
    }
  ),
  make(
    22,
    'Laptop MSI Thin 15 B13UC (Core i5-13420H/ RTX 3050/ 16GB/ 512GB/ Win 11)',
    'MSI',
    19990000,
    22990000,
    IMAGES.gaming
  ),
  make(
    23,
    'Laptop Acer Nitro V 15 (Core i5-13420H/ RTX 4050/ 16GB/ 512GB/ Win 11)',
    'ACER',
    22990000,
    25990000,
    IMAGES.laptop
  ),
  make(
    24,
    'Laptop Lenovo LOQ 15 (Ryzen 7 7840HS/ RTX 4060/ 16GB/ 512GB/ Win 11)',
    'LENOVO',
    28990000,
    31990000,
    IMAGES.gaming
  ),
  make(
    25,
    'Laptop HP Victus 16 (Core i7-13700H/ RTX 4060/ 16GB/ 1TB/ Win 11)',
    'HP',
    31990000,
    34990000,
    IMAGES.laptop2
  ),
];

const pcs = [
  make(
    31,
    'PC AP Gaming Core i5-14400F/ RTX 4060 8GB/ 16GB/ 512GB',
    'AP STORE',
    22990000,
    24990000,
    IMAGES.pc
  ),
  make(
    32,
    'PC Văn Phòng AP Office Core i3-12100/ 8GB/ 256GB',
    'AP STORE',
    8990000,
    9990000,
    IMAGES.pc
  ),
  make(
    33,
    'Mini PC Intel NUC 13 Pro (Core i5-1340P/ 16GB/ 512GB)',
    'INTEL',
    13990000,
    15490000,
    IMAGES.part
  ),
  make(
    34,
    'PC AP Creator Ryzen 7 7700/ RTX 4070 Super/ 32GB/ 1TB',
    'AP STORE',
    41990000,
    45990000,
    IMAGES.pc
  ),
  make(
    35,
    'PC AP Gaming Ryzen 5 7600/ RTX 4060 Ti/ 16GB/ 1TB',
    'AP STORE',
    29990000,
    32990000,
    IMAGES.pc
  ),
];

const parts = [
  make(
    41,
    'CPU Intel Core i5-14400F (up to 4.7GHz, 10 nhân 16 luồng, 20MB)',
    'INTEL',
    5290000,
    5990000,
    IMAGES.part
  ),
  make(42, 'SSD Samsung 990 EVO 1TB M.2 NVMe PCIe Gen 4', 'SAMSUNG', 2590000, 2990000, IMAGES.part),
  make(
    43,
    'Card đồ họa MSI GeForce RTX 4060 VENTUS 2X 8G OC',
    'MSI',
    8990000,
    9990000,
    IMAGES.part
  ),
  make(44, 'Mainboard ASUS PRIME B760M-A WIFI D4', 'ASUS', 3490000, 3890000, IMAGES.part),
  make(
    45,
    'RAM Kingston Fury Beast 16GB (2x8GB) DDR5 5600MHz',
    'KINGSTON',
    1990000,
    2390000,
    IMAGES.part
  ),
];

const apple = [
  make(51, 'Tai nghe Apple AirPods Pro 2 (USB-C)', 'APPLE', 5690000, 6190000, IMAGES.headphone),
  make(52, 'Apple iPhone 16 Pro Max 256GB', 'APPLE', 29990000, 34990000, IMAGES.phone),
  make(53, 'Apple iPhone 16 128GB', 'APPLE', 19490000, 22990000, IMAGES.phone),
  make(54, 'MacBook Air M3 13.6 inch 16GB/ 256GB', 'APPLE', 24990000, 27990000, IMAGES.macbook),
  make(55, 'Apple iPad Air M2 11 inch Wi-Fi 128GB', 'APPLE', 15990000, 17990000, IMAGES.tablet),
];

const monitors = [
  make(
    61,
    'Màn hình LG UltraGear 27GS60F 27" Full HD IPS 180Hz',
    'LG',
    4290000,
    4990000,
    IMAGES.monitor
  ),
  make(
    62,
    'Màn hình Dell S2425H 23.8" Full HD IPS 100Hz',
    'DELL',
    2990000,
    3490000,
    IMAGES.monitor
  ),
  make(63, 'Màn hình ASUS ProArt PA278QV 27" 2K IPS', 'ASUS', 7490000, 8490000, IMAGES.monitor),
  make(
    64,
    'Màn hình Samsung Odyssey G5 27" 2K VA 165Hz cong',
    'SAMSUNG',
    6290000,
    7290000,
    IMAGES.monitor
  ),
  make(65, 'Màn hình Gigabyte M27Q 27" 2K IPS 170Hz', 'GIGABYTE', 5890000, 6590000, IMAGES.monitor),
];

const gear = [
  make(71, 'Chuột Logitech G304 Lightspeed Wireless', 'LOGITECH', 790000, 990000, IMAGES.mouse),
  make(72, 'Chuột Razer DeathAdder V3 Pro', 'RAZER', 3490000, 3990000, IMAGES.mouse),
  make(73, 'Bàn phím cơ Keychron K2 Pro Bluetooth', 'KEYCHRON', 2390000, 2790000, IMAGES.keyboard),
  make(74, 'Bàn phím cơ AKKO 3068B Plus Multi-modes', 'AKKO', 1590000, 1890000, IMAGES.keyboard),
  make(75, 'Chuột Logitech MX Master 3S', 'LOGITECH', 2390000, 2790000, IMAGES.mouse),
];

const tablets = [
  make(
    81,
    'Máy tính bảng Samsung Galaxy Tab S9 FE 5G 128GB',
    'SAMSUNG',
    9990000,
    11990000,
    IMAGES.tablet
  ),
  make(82, 'Máy tính bảng Xiaomi Pad 6 8GB/ 256GB', 'XIAOMI', 8490000, 9490000, IMAGES.tablet),
  make(83, 'Máy tính bảng Lenovo Tab P12 8GB/ 256GB', 'LENOVO', 8990000, 9990000, IMAGES.tablet),
  make(84, 'Apple iPad 10th Gen 10.9 inch Wi-Fi 64GB', 'APPLE', 8990000, 9990000, IMAGES.tablet),
  make(85, 'Máy tính bảng OPPO Pad Neo 6GB/ 128GB', 'OPPO', 5990000, 6990000, IMAGES.tablet),
];

export const homeSections = [
  {
    key: 'laptop-ai',
    title: 'LAPTOP AI',
    banner: {
      title: 'GIAO VIỆC CHO "AI"',
      subtitle: 'NHẸ GÁNH DEADLINE',
      tag: 'Ưu đãi laptop AI giảm đến 8 TRIỆU',
      bg: 'bg-sky-700',
    },
    products: laptopAi,
  },
  {
    key: 'laptop-office',
    title: 'LAPTOP VĂN PHÒNG',
    banner: {
      title: 'LAPTOP VĂN PHÒNG',
      subtitle: 'Mỏng nhẹ, pin trâu',
      tag: 'CHỈ TỪ 15.990 TRIỆU',
      bg: 'bg-blue-700',
    },
    products: laptopOffice,
  },
  {
    key: 'laptop-gaming',
    title: 'LAPTOP GAMING',
    banner: {
      title: 'LAPTOP GAMING',
      subtitle: 'Tặng bộ quà gaming gear',
      tag: 'ĐẾN 3 TRIỆU',
      bg: 'bg-indigo-800',
    },
    products: laptopGaming,
  },
  { key: 'pc', title: 'PC', banner: null, products: pcs },
  {
    key: 'parts',
    title: 'LINH KIỆN',
    banner: {
      title: 'LINH KIỆN GIÁ NGON',
      subtitle: 'Nâng cấp cực hời',
      tag: 'GIÁ CHỈ TỪ 89K',
      bg: 'bg-orange-600',
    },
    products: parts,
  },
  {
    key: 'apple',
    title: 'APPLE',
    banner: {
      title: 'Mạnh tuyệt vời. Giá thật ngời.',
      subtitle: 'MacBook Air M3 chính hãng',
      tag: 'ĐẶT TRƯỚC NGAY',
      bg: 'bg-slate-700',
    },
    products: apple,
  },
  {
    key: 'monitor',
    title: 'MÀN HÌNH',
    banner: {
      title: 'MÀN HÌNH',
      subtitle: 'Tặng bộ quà đến 400K',
      tag: 'SẮM THÊM GÓI BẢO HÀNH 199K',
      bg: 'bg-cyan-700',
    },
    products: monitors,
  },
  {
    key: 'gear',
    title: 'CHUỘT - BÀN PHÍM - TAI NGHE',
    banner: {
      title: 'CHUỘT - BÀN PHÍM - TAI NGHE',
      subtitle: 'Giảm thêm đến 200K',
      tag: 'GEAR GIÁ TỐT',
      bg: 'bg-red-600',
    },
    products: gear,
  },
  { key: 'tablet', title: 'MÁY TÍNH BẢNG', banner: null, products: tablets },
];

export const sampleProducts = homeSections.flatMap((section) => section.products);

export const flashSaleTabs = [
  { key: 'gear', label: 'Gear', products: gear },
  { key: 'monitor', label: 'Màn hình', products: monitors },
  { key: 'home', label: 'Gia dụng - Lifestyle', products: tablets },
  { key: 'printer', label: 'Máy in', products: pcs },
  { key: 'parts', label: 'Linh kiện PC', products: parts },
];

export const heroCategories = [
  'Laptop',
  'Laptop Gaming',
  'PC - Máy tính bộ',
  'Màn hình',
  'Linh kiện máy tính',
  'Apple - Mac - iPad',
  'Điện thoại - Tablet',
  'Gaming Gear',
  'Phụ kiện',
  'Âm thanh',
];

export const hotDeals = [
  { icon: '💳', label: 'Cơ hội sở hữu Laptop 0%' },
  { icon: '🎁', label: 'Săn deal đến 50%' },
  { icon: '🖥️', label: 'Linh kiện hot deal' },
  { icon: '0%', label: 'Trả góp lãi suất 0%' },
  { icon: '🎓', label: 'HSSV giảm thêm' },
  { icon: '🏢', label: 'Ưu đãi doanh nghiệp' },
  { icon: '🛡️', label: 'Bảo hành mở rộng' },
  { icon: '🚚', label: 'Giao nhanh 2 giờ' },
];

export const featuredCategories = [
  { icon: '💻', label: 'Laptop' },
  { icon: '🍎', label: 'Apple' },
  { icon: '🖥️', label: 'PC' },
  { icon: '📺', label: 'Màn hình' },
  { icon: '🧩', label: 'Linh kiện PC' },
  { icon: '🖱️', label: 'Gaming Gear' },
  { icon: '🎧', label: 'Âm thanh' },
  { icon: '🖨️', label: 'Máy in' },
  { icon: '📱', label: 'Điện thoại' },
  { icon: '🔌', label: 'Phụ kiện' },
];

export const techNews = [
  { id: 1, title: 'Top laptop gaming đáng mua nhất cuối năm', image: IMAGES.gaming },
  { id: 2, title: 'Cách chọn laptop AI phù hợp cho dân văn phòng', image: IMAGES.laptop },
  { id: 3, title: 'Xây dựng góc làm việc hiện đại với màn hình rời', image: IMAGES.monitor },
  { id: 4, title: 'So sánh MacBook Air M3 và các đối thủ Windows', image: IMAGES.macbook },
];
