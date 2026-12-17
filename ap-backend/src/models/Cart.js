import { executeQuery } from '../config/database.js';
import { serializeProduct } from './Product.js';

export async function listItems(userId, conn) {
  const rows = await executeQuery(
    `SELECT ci.id, ci.product_id, ci.quantity, p.sku, p.name, p.price, p.discount_price,
            p.stock_quantity, p.images, p.is_active
     FROM cart_items ci JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ? ORDER BY ci.id`,
    [userId],
    conn
  );
  return rows.map((row) => {
    const product = serializeProduct(row);
    const unitPrice = row.discount_price ?? row.price;
    return {
      id: row.id,
      product_id: row.product_id,
      quantity: row.quantity,
      unit_price: unitPrice,
      line_total: unitPrice * row.quantity,
      product: {
        id: row.product_id,
        sku: row.sku,
        name: row.name,
        price: row.price,
        discount_price: row.discount_price,
        stock_quantity: row.stock_quantity,
        image: product.images[0] || null,
        is_active: product.is_active,
      },
    };
  });
}

export const findItem = async (itemId, userId) =>
  (
    await executeQuery('SELECT * FROM cart_items WHERE id = ? AND user_id = ?', [itemId, userId])
  )[0] || null;

export const findByProduct = async (userId, productId) =>
  (
    await executeQuery('SELECT * FROM cart_items WHERE user_id = ? AND product_id = ?', [
      userId,
      productId,
    ])
  )[0] || null;

export const addQuantity = (userId, productId, quantity) =>
  executeQuery(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [userId, productId, quantity]
  );

export const setQuantity = (itemId, userId, quantity) =>
  executeQuery('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [
    quantity,
    itemId,
    userId,
  ]);

export const removeItem = async (itemId, userId) => {
  const result = await executeQuery('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [
    itemId,
    userId,
  ]);
  return result.affectedRows > 0;
};

export const clear = (userId, conn) =>
  executeQuery('DELETE FROM cart_items WHERE user_id = ?', [userId], conn);
