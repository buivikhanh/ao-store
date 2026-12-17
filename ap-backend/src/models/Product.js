import { executeQuery } from '../config/database.js';

const parseJson = (value, fallback) => {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const serializeProduct = (row) =>
  row && {
    ...row,
    images: parseJson(row.images, []),
    specifications: parseJson(row.specifications, {}),
    is_active: Boolean(row.is_active),
  };

const SELECT_PRODUCT = `
  SELECT p.*, c.name AS category_name, c.slug AS category_slug, b.name AS brand_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN brands b ON b.id = p.brand_id`;

const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&');
const EFFECTIVE_PRICE = 'COALESCE(p.discount_price, p.price)';

const SORTS = {
  popular: 'p.review_count DESC, p.rating DESC, p.id DESC',
  price_asc: `${EFFECTIVE_PRICE} ASC`,
  price_desc: `${EFFECTIVE_PRICE} DESC`,
  newest: 'p.created_at DESC, p.id DESC',
  rating: 'p.rating DESC, p.review_count DESC',
};

export async function list(filters, { limit, offset }, status = 'active') {
  const where = [];
  const params = [];

  if (status === 'active') where.push('p.is_active = true');
  if (status === 'inactive') where.push('p.is_active = false');
  if (filters.search) {
    const like = `%${escapeLike(filters.search)}%`;
    where.push('(p.name LIKE ? OR p.sku LIKE ?)');
    params.push(like, like);
  }
  if (filters.category !== undefined) {
    if (Number.isInteger(filters.category)) {
      where.push('p.category_id = ?');
    } else {
      where.push('c.slug = ?');
    }
    params.push(filters.category);
  }
  if (filters.brand !== undefined) {
    if (Number.isInteger(filters.brand)) {
      where.push('p.brand_id = ?');
    } else {
      where.push('b.name = ?');
    }
    params.push(filters.brand);
  }
  if (filters.minPrice !== undefined) {
    where.push(`${EFFECTIVE_PRICE} >= ?`);
    params.push(filters.minPrice);
  }
  if (filters.maxPrice !== undefined) {
    where.push(`${EFFECTIVE_PRICE} <= ?`);
    params.push(filters.maxPrice);
  }
  if (filters.rating !== undefined) {
    where.push('p.rating >= ?');
    params.push(filters.rating);
  }
  if (filters.inStock || filters.featured) where.push('p.stock_quantity > 0');
  if (filters.featured) where.push('p.rating >= 4');

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderSql = SORTS[filters.sort] || SORTS.popular;

  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN brands b ON b.id = p.brand_id ${whereSql}`,
    params
  );
  const rows = await executeQuery(
    `${SELECT_PRODUCT} ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );
  return { rows: rows.map(serializeProduct), total };
}

export async function findById(id, includeInactive = false, conn) {
  const rows = await executeQuery(
    `${SELECT_PRODUCT} WHERE p.id = ? ${includeInactive ? '' : 'AND p.is_active = true'} LIMIT 1`,
    [id],
    conn
  );
  return serializeProduct(rows[0]) || null;
}

export async function findManyByIds(ids, conn, lock = false) {
  if (!ids.length) return [];
  const rows = await executeQuery(
    `SELECT p.* FROM products p WHERE p.id IN (?) ${lock ? 'FOR UPDATE' : ''}`,
    [ids],
    conn
  );
  return rows.map(serializeProduct);
}

export async function listRelated(product, limit = 5) {
  const rows = await executeQuery(
    `${SELECT_PRODUCT} WHERE p.category_id = ? AND p.id <> ? AND p.is_active = true
     ORDER BY p.rating DESC, p.review_count DESC LIMIT ?`,
    [product.category_id, product.id, limit]
  );
  return rows.map(serializeProduct);
}

const COLUMN_MAP = {
  sku: 'sku',
  name: 'name',
  description: 'description',
  price: 'price',
  discountPrice: 'discount_price',
  categoryId: 'category_id',
  brandId: 'brand_id',
  stockQuantity: 'stock_quantity',
  images: 'images',
  specifications: 'specifications',
  warrantyMonths: 'warranty_months',
  isActive: 'is_active',
};

const toDbValue = (key, value) =>
  key === 'images' || key === 'specifications' ? JSON.stringify(value) : value;

export async function create(data) {
  const entries = Object.entries(data).filter(([key]) => COLUMN_MAP[key]);
  const columns = entries.map(([key]) => COLUMN_MAP[key]);
  const result = await executeQuery(
    `INSERT INTO products (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    entries.map(([key, value]) => toDbValue(key, value))
  );
  return findById(result.insertId, true);
}

export async function update(id, data) {
  const entries = Object.entries(data).filter(([key]) => COLUMN_MAP[key]);
  if (entries.length) {
    const sets = entries.map(([key]) => `${COLUMN_MAP[key]} = ?`).join(', ');
    await executeQuery(`UPDATE products SET ${sets} WHERE id = ?`, [
      ...entries.map(([key, value]) => toDbValue(key, value)),
      id,
    ]);
  }
  return findById(id, true);
}

// Soft delete keeps order history and warranties intact
export const deactivate = (id) =>
  executeQuery('UPDATE products SET is_active = false WHERE id = ?', [id]);

export const decrementStock = (id, quantity, conn) =>
  executeQuery(
    'UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?',
    [quantity, id],
    conn
  );

export const incrementStock = (id, quantity, conn) =>
  executeQuery(
    'UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?',
    [quantity, id],
    conn
  );

// Reviews
export const listReviews = async (productId, { limit, offset }) => {
  const [{ total }] = await executeQuery(
    'SELECT COUNT(*) AS total FROM product_reviews WHERE product_id = ?',
    [productId]
  );
  const rows = await executeQuery(
    `SELECT r.id, r.rating, r.title, r.comment, r.created_at, u.full_name AS user_name
     FROM product_reviews r JOIN users u ON u.id = r.user_id
     WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
    [productId, limit, offset]
  );
  return { rows, total };
};

export async function upsertReview(productId, userId, { rating, title, comment }) {
  await executeQuery(
    `INSERT INTO product_reviews (product_id, user_id, rating, title, comment) VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), title = VALUES(title), comment = VALUES(comment)`,
    [productId, userId, rating, title || null, comment || null]
  );
  await executeQuery(
    `UPDATE products p SET
       rating = COALESCE((SELECT ROUND(AVG(rating), 2) FROM product_reviews WHERE product_id = p.id), 0),
       review_count = (SELECT COUNT(*) FROM product_reviews WHERE product_id = p.id)
     WHERE p.id = ?`,
    [productId]
  );
}
