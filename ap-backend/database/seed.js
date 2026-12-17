import crypto from 'crypto';
import config from '../src/config/env.js';
import { initializeDatabase, getPool } from '../src/config/database.js';
import { hashPassword } from '../src/utils/passwordHash.js';

const img = (id) => `https://images.unsplash.com/${id}?w=800&h=600&fit=crop`;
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

const CATEGORIES = [
  ['Laptop', 'laptop', 'Laptop văn phòng, laptop AI'],
  ['Laptop Gaming', 'laptop-gaming', 'Laptop chơi game hiệu năng cao'],
  ['PC - Máy tính bộ', 'pc', 'Máy tính để bàn và mini PC'],
  ['Màn hình', 'man-hinh', 'Màn hình máy tính'],
  ['Linh kiện máy tính', 'linh-kien', 'CPU, VGA, RAM, SSD, mainboard'],
  ['Apple', 'apple', 'Sản phẩm Apple chính hãng'],
  ['Gaming Gear', 'gaming-gear', 'Chuột, bàn phím, tai nghe'],
  ['Điện thoại - Tablet', 'dien-thoai-tablet', 'Điện thoại và máy tính bảng'],
  ['Phụ kiện', 'phu-kien', 'Phụ kiện điện tử'],
];

const BRANDS = [
  'ASUS',
  'ACER',
  'DELL',
  'HP',
  'LENOVO',
  'MSI',
  'APPLE',
  'SAMSUNG',
  'LG',
  'LOGITECH',
  'RAZER',
  'KEYCHRON',
  'AKKO',
  'INTEL',
  'KINGSTON',
  'GIGABYTE',
  'XIAOMI',
  'OPPO',
  'AP STORE',
];

// [sku, name, category slug, brand, price, discount price, stock, image, warranty months, specs]
const PRODUCTS = [
  [
    'APS-LT-001',
    'Laptop Acer Swift Go 14 AI (Intel Core Ultra 5 125H/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'ACER',
    24990000,
    21990000,
    15,
    'laptop',
    24,
    { CPU: 'Intel Core Ultra 5 125H', RAM: '16GB', 'Ổ cứng': '512GB SSD', 'Màn hình': '14" OLED' },
  ],
  [
    'APS-LT-002',
    'Laptop ASUS Zenbook 14 OLED AI (Ryzen AI 7 350/ 32GB/ 1TB/ Win 11)',
    'laptop',
    'ASUS',
    33990000,
    29990000,
    10,
    'laptop2',
    24,
    { CPU: 'Ryzen AI 7 350', RAM: '32GB', 'Ổ cứng': '1TB SSD', 'Màn hình': '14" OLED' },
  ],
  [
    'APS-LT-003',
    'Laptop Dell XPS 13 AI (Snapdragon X Elite/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'DELL',
    36990000,
    32990000,
    8,
    'macbook',
    24,
    { CPU: 'Snapdragon X Elite', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-LT-004',
    'Laptop HP OmniBook 5 AI (Ryzen AI 5 340/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'HP',
    22490000,
    19990000,
    20,
    'laptop',
    24,
    { CPU: 'Ryzen AI 5 340', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-LT-005',
    'Laptop Lenovo Yoga Slim 7i AI (Core Ultra 7 258V/ 32GB/ 1TB/ Win 11)',
    'laptop',
    'LENOVO',
    39990000,
    35990000,
    6,
    'laptop2',
    24,
    { CPU: 'Core Ultra 7 258V', RAM: '32GB', 'Ổ cứng': '1TB SSD' },
  ],
  [
    'APS-LT-011',
    'Laptop Acer Aspire 5 (Core i5-13420H/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'ACER',
    17990000,
    15990000,
    25,
    'laptop2',
    12,
    { CPU: 'Core i5-13420H', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-LT-012',
    'Laptop ASUS Vivobook 15 (Core i5-1335U/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'ASUS',
    16990000,
    14990000,
    30,
    'laptop',
    12,
    { CPU: 'Core i5-1335U', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-LT-013',
    'Laptop HP 15 (Ryzen 5 7520U/ 16GB/ 512GB/ Win 11)',
    'laptop',
    'HP',
    15490000,
    13490000,
    18,
    'macbook',
    12,
    { CPU: 'Ryzen 5 7520U', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-GM-021',
    'Laptop ASUS TUF Gaming A15 FA506NCG-HN329W (Ryzen 7 8845HS/ RTX 3050/ 16GB/ 512GB/ Win 11)',
    'laptop-gaming',
    'ASUS',
    30990000,
    27990000,
    12,
    'gaming',
    24,
    {
      'Thương hiệu': 'ASUS',
      'Bảo hành': '24 tháng',
      'Màn hình': '15.6" FHD 144Hz',
      CPU: 'AMD Ryzen 7 8845HS',
      RAM: '16GB DDR5',
      'Ổ cứng': '512GB SSD NVMe',
      'Card đồ họa': 'NVIDIA GeForce RTX 3050 6GB',
      'Hệ điều hành': 'Windows 11 Home',
    },
  ],
  [
    'APS-GM-022',
    'Laptop MSI Thin 15 B13UC (Core i5-13420H/ RTX 3050/ 16GB/ 512GB/ Win 11)',
    'laptop-gaming',
    'MSI',
    22990000,
    19990000,
    14,
    'gaming',
    24,
    { CPU: 'Core i5-13420H', RAM: '16GB', GPU: 'RTX 3050' },
  ],
  [
    'APS-GM-023',
    'Laptop Acer Nitro V 15 (Core i5-13420H/ RTX 4050/ 16GB/ 512GB/ Win 11)',
    'laptop-gaming',
    'ACER',
    25990000,
    22990000,
    16,
    'laptop',
    24,
    { CPU: 'Core i5-13420H', RAM: '16GB', GPU: 'RTX 4050' },
  ],
  [
    'APS-GM-024',
    'Laptop Lenovo LOQ 15 (Ryzen 7 7840HS/ RTX 4060/ 16GB/ 512GB/ Win 11)',
    'laptop-gaming',
    'LENOVO',
    31990000,
    28990000,
    9,
    'gaming',
    24,
    { CPU: 'Ryzen 7 7840HS', RAM: '16GB', GPU: 'RTX 4060' },
  ],
  [
    'APS-GM-025',
    'Laptop HP Victus 16 (Core i7-13700H/ RTX 4060/ 16GB/ 1TB/ Win 11)',
    'laptop-gaming',
    'HP',
    34990000,
    31990000,
    7,
    'laptop2',
    24,
    { CPU: 'Core i7-13700H', RAM: '16GB', GPU: 'RTX 4060' },
  ],
  [
    'APS-PC-031',
    'PC AP Gaming Core i5-14400F/ RTX 4060 8GB/ 16GB/ 512GB',
    'pc',
    'AP STORE',
    24990000,
    22990000,
    10,
    'pc',
    24,
    { CPU: 'Core i5-14400F', GPU: 'RTX 4060 8GB', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-PC-032',
    'PC Văn Phòng AP Office Core i3-12100/ 8GB/ 256GB',
    'pc',
    'AP STORE',
    9990000,
    8990000,
    20,
    'pc',
    24,
    { CPU: 'Core i3-12100', RAM: '8GB', 'Ổ cứng': '256GB SSD' },
  ],
  [
    'APS-PC-033',
    'Mini PC Intel NUC 13 Pro (Core i5-1340P/ 16GB/ 512GB)',
    'pc',
    'INTEL',
    15490000,
    13990000,
    8,
    'part',
    36,
    { CPU: 'Core i5-1340P', RAM: '16GB', 'Ổ cứng': '512GB SSD' },
  ],
  [
    'APS-LK-041',
    'CPU Intel Core i5-14400F (up to 4.7GHz, 10 nhân 16 luồng, 20MB)',
    'linh-kien',
    'INTEL',
    5990000,
    5290000,
    40,
    'part',
    36,
    { 'Số nhân': '10', 'Số luồng': '16' },
  ],
  [
    'APS-LK-042',
    'SSD Samsung 990 EVO 1TB M.2 NVMe PCIe Gen 4',
    'linh-kien',
    'SAMSUNG',
    2990000,
    2590000,
    60,
    'part',
    60,
    { 'Dung lượng': '1TB', Chuẩn: 'M.2 NVMe Gen 4' },
  ],
  [
    'APS-LK-043',
    'Card đồ họa MSI GeForce RTX 4060 VENTUS 2X 8G OC',
    'linh-kien',
    'MSI',
    9990000,
    8990000,
    15,
    'part',
    36,
    { GPU: 'RTX 4060', VRAM: '8GB GDDR6' },
  ],
  [
    'APS-LK-045',
    'RAM Kingston Fury Beast 16GB (2x8GB) DDR5 5600MHz',
    'linh-kien',
    'KINGSTON',
    2390000,
    1990000,
    50,
    'part',
    36,
    { 'Dung lượng': '16GB (2x8GB)', Bus: '5600MHz' },
  ],
  [
    'APS-AP-051',
    'Tai nghe Apple AirPods Pro 2 (USB-C)',
    'apple',
    'APPLE',
    6190000,
    5690000,
    35,
    'headphone',
    12,
    { 'Cổng sạc': 'USB-C', 'Chống ồn': 'Có' },
  ],
  [
    'APS-AP-052',
    'Apple iPhone 16 Pro Max 256GB',
    'apple',
    'APPLE',
    34990000,
    29990000,
    12,
    'phone',
    12,
    { 'Dung lượng': '256GB' },
  ],
  [
    'APS-AP-054',
    'MacBook Air M3 13.6 inch 16GB/ 256GB',
    'apple',
    'APPLE',
    27990000,
    24990000,
    10,
    'macbook',
    12,
    { Chip: 'Apple M3', RAM: '16GB', 'Ổ cứng': '256GB SSD' },
  ],
  [
    'APS-AP-055',
    'Apple iPad Air M2 11 inch Wi-Fi 128GB',
    'apple',
    'APPLE',
    17990000,
    15990000,
    14,
    'tablet',
    12,
    { Chip: 'Apple M2', 'Dung lượng': '128GB' },
  ],
  [
    'APS-MH-061',
    'Màn hình LG UltraGear 27GS60F 27" Full HD IPS 180Hz',
    'man-hinh',
    'LG',
    4990000,
    4290000,
    25,
    'monitor',
    36,
    { 'Kích thước': '27"', 'Tần số quét': '180Hz', 'Tấm nền': 'IPS' },
  ],
  [
    'APS-MH-062',
    'Màn hình Dell S2425H 23.8" Full HD IPS 100Hz',
    'man-hinh',
    'DELL',
    3490000,
    2990000,
    30,
    'monitor',
    36,
    { 'Kích thước': '23.8"', 'Tần số quét': '100Hz' },
  ],
  [
    'APS-MH-064',
    'Màn hình Samsung Odyssey G5 27" 2K VA 165Hz cong',
    'man-hinh',
    'SAMSUNG',
    7290000,
    6290000,
    12,
    'monitor',
    36,
    { 'Kích thước': '27"', 'Độ phân giải': '2K', 'Tần số quét': '165Hz' },
  ],
  [
    'APS-GG-071',
    'Chuột Logitech G304 Lightspeed Wireless',
    'gaming-gear',
    'LOGITECH',
    990000,
    790000,
    80,
    'mouse',
    24,
    { 'Kết nối': 'Wireless 2.4GHz' },
  ],
  [
    'APS-GG-072',
    'Chuột Razer DeathAdder V3 Pro',
    'gaming-gear',
    'RAZER',
    3990000,
    3490000,
    20,
    'mouse',
    24,
    { 'Kết nối': 'Wireless' },
  ],
  [
    'APS-GG-073',
    'Bàn phím cơ Keychron K2 Pro Bluetooth',
    'gaming-gear',
    'KEYCHRON',
    2790000,
    2390000,
    25,
    'keyboard',
    12,
    { 'Kết nối': 'Bluetooth/USB-C' },
  ],
  [
    'APS-GG-074',
    'Bàn phím cơ AKKO 3068B Plus Multi-modes',
    'gaming-gear',
    'AKKO',
    1890000,
    1590000,
    30,
    'keyboard',
    12,
    { Layout: '68 phím' },
  ],
  [
    'APS-TB-081',
    'Máy tính bảng Samsung Galaxy Tab S9 FE 5G 128GB',
    'dien-thoai-tablet',
    'SAMSUNG',
    11990000,
    9990000,
    12,
    'tablet',
    12,
    { 'Dung lượng': '128GB' },
  ],
  [
    'APS-TB-082',
    'Máy tính bảng Xiaomi Pad 6 8GB/ 256GB',
    'dien-thoai-tablet',
    'XIAOMI',
    9490000,
    8490000,
    15,
    'tablet',
    12,
    { RAM: '8GB', 'Dung lượng': '256GB' },
  ],
];

const SERVICE_CENTERS = [
  {
    name: 'AP Store Service Hà Nội',
    address: '123 Phố Huế, Hai Bà Trưng',
    city: 'Hà Nội',
    province: 'Hà Nội',
    phone: '0243123456',
    lat: 21.0285,
    lng: 105.8542,
  },
  {
    name: 'AP Store Service TP. HCM',
    address: '456 Nguyễn Huệ, Quận 1',
    city: 'TP. HCM',
    province: 'TP. HCM',
    phone: '0283456789',
    lat: 10.7769,
    lng: 106.7009,
  },
  {
    name: 'AP Store Service Đà Nẵng',
    address: '789 Hùng Vương, Hải Châu',
    city: 'Đà Nẵng',
    province: 'Đà Nẵng',
    phone: '0236789012',
    lat: 16.0544,
    lng: 108.202,
  },
];

const OPENING_HOURS = {
  monday: '08:00-17:30',
  tuesday: '08:00-17:30',
  wednesday: '08:00-17:30',
  thursday: '08:00-17:30',
  friday: '08:00-17:30',
  saturday: '08:00-12:00',
  sunday: 'closed',
};

const PROMOS = [
  ['WELCOME50K', 'Giảm 50.000đ cho đơn từ 500.000đ', 'fixed', 50000, 500000, null],
  ['SALE10', 'Giảm 10% tối đa 500.000đ', 'percent', 10, 0, 500000],
];

const search = (label, term) => ({ label, url: `/products?search=${encodeURIComponent(term)}` });

// Default multi-level storefront menu (up to 3 levels)
const MENU = [
  {
    label: 'Laptop',
    category: 'laptop',
    children: [
      {
        label: 'Theo hãng',
        children: [
          search('ASUS', 'ASUS'),
          search('Acer', 'Acer'),
          search('Dell', 'Dell'),
          search('HP', 'HP'),
        ],
      },
      {
        label: 'Theo nhu cầu',
        children: [search('Laptop AI', 'AI'), search('Văn phòng', 'Aspire')],
      },
    ],
  },
  {
    label: 'Laptop Gaming',
    category: 'laptop-gaming',
    children: [search('ASUS TUF', 'TUF'), search('MSI', 'MSI'), search('Lenovo LOQ', 'LOQ')],
  },
  { label: 'PC - Máy tính bộ', category: 'pc' },
  { label: 'Màn hình', category: 'man-hinh' },
  {
    label: 'Linh kiện máy tính',
    category: 'linh-kien',
    children: [
      search('CPU', 'CPU'),
      search('Card đồ họa', 'RTX'),
      search('RAM', 'RAM'),
      search('SSD', 'SSD'),
    ],
  },
  { label: 'Apple - Mac - iPad', category: 'apple' },
  { label: 'Điện thoại - Tablet', category: 'dien-thoai-tablet' },
  { label: 'Gaming Gear', category: 'gaming-gear' },
];

async function seedDatabase() {
  try {
    console.warn('Seeding database...');
    await initializeDatabase();
    const pool = getPool();

    for (const [name, slug, description] of CATEGORIES) {
      await pool.query('INSERT IGNORE INTO categories (name, slug, description) VALUES (?, ?, ?)', [
        name,
        slug,
        description,
      ]);
    }
    for (const name of BRANDS) {
      await pool.query('INSERT IGNORE INTO brands (name) VALUES (?)', [name]);
    }

    const [categories] = await pool.query('SELECT id, slug FROM categories');
    const [brands] = await pool.query('SELECT id, name FROM brands');
    const categoryId = Object.fromEntries(categories.map((row) => [row.slug, row.id]));
    const brandId = Object.fromEntries(brands.map((row) => [row.name, row.id]));

    for (const [
      sku,
      name,
      category,
      brand,
      price,
      discount,
      stock,
      image,
      warranty,
      specs,
    ] of PRODUCTS) {
      await pool.query(
        `INSERT INTO products (sku, name, description, price, discount_price, category_id, brand_id, stock_quantity, images, specifications, warranty_months, rating, review_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), discount_price = VALUES(discount_price)`,
        [
          sku,
          name,
          `${name}. Hàng chính hãng, bảo hành ${warranty} tháng.`,
          price,
          discount,
          categoryId[category],
          brandId[brand] || null,
          stock,
          JSON.stringify([IMAGES[image]]),
          JSON.stringify(specs),
          warranty,
          4.5,
          10 + (sku.length % 7),
        ]
      );
    }

    for (const center of SERVICE_CENTERS) {
      const [existing] = await pool.query('SELECT id FROM service_centers WHERE name = ?', [
        center.name,
      ]);
      if (!existing.length) {
        await pool.query(
          `INSERT INTO service_centers (name, address, city, province, phone, latitude, longitude, opening_hours, services)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            center.name,
            center.address,
            center.city,
            center.province,
            center.phone,
            center.lat,
            center.lng,
            JSON.stringify(OPENING_HOURS),
            JSON.stringify(['repair', 'warranty', 'pickup-delivery']),
          ]
        );
      }
    }

    for (const [code, description, type, value, minOrder, maxDiscount] of PROMOS) {
      await pool.query(
        `INSERT IGNORE INTO promo_codes (code, description, discount_type, discount_value, min_order_value, max_discount)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [code, description, type, value, minOrder, maxDiscount]
      );
    }

    // Default storefront menu, only when the table is still empty so admin edits are never overwritten
    const [[{ menuCount }]] = await pool.query('SELECT COUNT(*) AS menuCount FROM menu_items');
    if (menuCount === 0) {
      const link = (node) =>
        node.category ? `/products?category=${categoryId[node.category]}` : node.url || null;
      const insertMenu = async (nodes, parentId) => {
        for (const [index, node] of nodes.entries()) {
          const [result] = await pool.query(
            'INSERT INTO menu_items (parent_id, label, url, sort_order) VALUES (?, ?, ?, ?)',
            [parentId, node.label, link(node), index]
          );
          if (node.children) await insertMenu(node.children, result.insertId);
        }
      };
      await insertMenu(MENU, null);
    }

    // Staff accounts. Passwords are generated once and printed once; existing users are left untouched.
    const accounts = [
      ['admin@apstore.vn', 'Quản trị viên', 'admin'],
      ['staff@apstore.vn', 'Nhân viên tiếp nhận', 'staff'],
      ['technician@apstore.vn', 'Kỹ thuật viên', 'technician'],
    ];
    for (const [email, fullName, role] of accounts) {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
      if (existing.length) continue;
      const password = process.env.SEED_PASSWORD || crypto.randomBytes(9).toString('base64url');
      await pool.query(
        'INSERT INTO users (email, password_hash, full_name, role, email_verified) VALUES (?, ?, ?, ?, true)',
        [email, await hashPassword(password), fullName, role]
      );
      console.warn(`Created ${role} account ${email} with password: ${password}`);
    }

    console.warn(`Database seeding completed (${config.env}).`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDatabase();
