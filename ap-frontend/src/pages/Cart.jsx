import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useCart } from '../hooks/useCart';
import paymentService from '../services/paymentService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, promo, setPromo } = useCart();
  const [promoCode, setPromoCode] = useState(promo?.code || '');
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + (item.discount_price || item.price) * item.quantity,
    0
  );
  const discount = promo?.discount || 0;
  const shippingCost = subtotal > 500000 ? 0 : 30000;
  const tax = Math.round(subtotal * 0.1);
  const total = Math.max(0, subtotal + shippingCost + tax - discount);

  // The discount depends on the subtotal, so it is re-checked whenever the cart changes
  useEffect(() => {
    if (!promo?.code) return;
    paymentService
      .validatePromoCode(promo.code, subtotal)
      .then((response) => setPromo({ code: response.data.code, discount: response.data.discount }))
      .catch(() => setPromo(null));
  }, [subtotal]);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setLoading(true);
    setPromoError('');
    try {
      const response = await paymentService.validatePromoCode(promoCode.trim(), subtotal);
      setPromo({ code: response.data.code, discount: response.data.discount });
    } catch (error) {
      setPromo(null);
      setPromoError(getErrorMessage(error, 'Mã khuyến mãi không hợp lệ'));
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className='py-16 text-center'>
        <h1 className='text-3xl font-bold mb-4'>Giỏ Hàng Trống</h1>
        <p className='text-gray-600 mb-8'>Bạn chưa thêm sản phẩm nào vào giỏ hàng</p>
        <Link
          to='/products'
          className='inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition'
        >
          Tiếp Tục Mua Sắm
        </Link>
      </div>
    );
  }

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Giỏ Hàng ({items.length} sản phẩm)</h1>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        {/* Cart Items */}
        <div className='lg:col-span-2 space-y-4'>
          {items.map((item) => (
            <div key={item.id} className='bg-white p-4 rounded-lg shadow flex gap-4'>
              {item.image && (
                <img src={item.image} alt={item.name} className='w-24 h-24 object-cover rounded' />
              )}

              <div className='flex-grow'>
                <h3 className='font-semibold text-gray-800'>{item.name}</h3>
                <p className='text-sm text-gray-600 mt-1'>SKU: {item.sku}</p>

                <div className='flex items-center justify-between mt-4'>
                  <div className='flex items-center gap-2'>
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                      className='px-3 py-1 border rounded hover:bg-gray-100'
                    >
                      −
                    </button>
                    <span className='w-8 text-center'>{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(item.id, Math.min(item.stock || 100, item.quantity + 1))
                      }
                      className='px-3 py-1 border rounded hover:bg-gray-100'
                    >
                      +
                    </button>
                  </div>

                  <div className='text-right'>
                    <p className='text-blue-600 font-bold'>
                      {formatCurrency((item.discount_price || item.price) * item.quantity)}
                    </p>
                    {item.discount_price && (
                      <p className='text-xs text-gray-500 line-through'>
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className='ml-4 text-red-600 hover:text-red-800 font-semibold'
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Clear Cart Button */}
          <button
            onClick={clearCart}
            className='w-full px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition font-semibold'
          >
            Xóa Toàn Bộ Giỏ Hàng
          </button>
        </div>

        {/* Order Summary */}
        <div className='lg:col-span-1'>
          <div className='bg-white p-6 rounded-lg shadow sticky top-20 space-y-4'>
            <h2 className='text-xl font-semibold'>Tóm Tắt Đơn Hàng</h2>

            {/* Promo Code */}
            <div className='border-t pt-4'>
              <label className='text-sm font-semibold block mb-2'>Mã Khuyến Mãi</label>
              <div className='flex gap-2'>
                <input
                  type='text'
                  placeholder='Nhập mã'
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className='flex-grow px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <button
                  onClick={handleApplyPromo}
                  disabled={loading}
                  className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 font-semibold'
                >
                  Áp Dụng
                </button>
              </div>
              {promoError && <p className='text-sm text-red-600 mt-2'>{promoError}</p>}
              {promo && <p className='text-sm text-green-600 mt-2'>Đã áp dụng mã {promo.code}</p>}
            </div>

            {/* Order Details */}
            <div className='border-t space-y-3 pt-4'>
              <div className='flex justify-between text-gray-700'>
                <span>Tạm Tính:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className='flex justify-between text-green-600 font-semibold'>
                  <span>Giảm Giá:</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}

              {shippingCost > 0 && (
                <div className='flex justify-between text-gray-700'>
                  <span>Phí Giao Hàng:</span>
                  <span>{formatCurrency(shippingCost)}</span>
                </div>
              )}

              {shippingCost === 0 && subtotal > 500000 && (
                <div className='text-sm text-green-600 font-semibold'>✓ Miễn Phí Giao Hàng</div>
              )}

              <div className='flex justify-between text-gray-700'>
                <span>Thuế (10%):</span>
                <span>{formatCurrency(tax)}</span>
              </div>

              <div className='border-t pt-3 flex justify-between font-bold text-lg'>
                <span>Tổng Cộng:</span>
                <span className='text-blue-600'>{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Link
              to='/checkout'
              className='w-full block text-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition'
            >
              Thanh Toán
            </Link>

            {/* Continue Shopping */}
            <Link
              to='/products'
              className='w-full block text-center px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition font-semibold'
            >
              Tiếp Tục Mua Sắm
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
