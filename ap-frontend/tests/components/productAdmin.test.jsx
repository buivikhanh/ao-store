import { describe, test, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { CartContext } from '../../src/context/CartContext';
import ProductCard from '../../src/components/product/ProductCard';
import ProductFormModal from '../../src/components/admin/ProductFormModal';

const product = {
  id: 7,
  name: 'Laptop X',
  price: 1000,
  originalPrice: null,
  discount: 0,
  stock: 3,
  image: '',
};
const actions = { onEdit: () => {}, onDelete: () => {} };

const card = (props) =>
  renderToString(
    <StaticRouter location='/'>
      <CartContext.Provider value={{ addItem: () => {} }}>
        <ProductCard {...props} />
      </CartContext.Provider>
    </StaticRouter>
  );

describe('product management controls', () => {
  test('cards show edit/delete only for admins on real products', () => {
    expect(card({ product })).not.toContain('Sửa Laptop X');
    const html = card({ product, adminActions: actions });
    expect(html).toContain('Sửa Laptop X');
    expect(html).toContain('Xóa Laptop X');
    expect(html).not.toContain('Yêu thích');
  });

  test('demo products (no database id) cannot be managed', () => {
    const html = card({ product: { ...product, id: 'demo-1' }, adminActions: actions });
    expect(html).not.toContain('Sửa Laptop X');
  });

  test('the form opens empty for new products and prefilled for edits', () => {
    const empty = renderToString(<ProductFormModal onClose={() => {}} />);
    expect(empty).toContain('Thêm sản phẩm');

    const html = renderToString(
      <ProductFormModal
        product={{
          id: 7,
          sku: 'SKU-7',
          name: 'Laptop X',
          price: 1000,
          discount_price: 900,
          category_id: 2,
          stock_quantity: 4,
          warranty_months: 24,
          images: ['https://example.com/a.jpg'],
          specifications: { RAM: '16GB' },
          is_active: 1,
        }}
        onClose={() => {}}
      />
    );
    expect(html).toContain('Sửa sản phẩm');
    expect(html).toContain('value="SKU-7"');
    expect(html).toContain('value="900"');
    expect(html).toContain('RAM: 16GB');
    expect(html).toContain('https://example.com/a.jpg');
  });
});
