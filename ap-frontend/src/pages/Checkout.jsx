import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import orderService from '../services/orderService';
import paymentService from '../services/paymentService';
import userService from '../services/userService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { validateEmail, validatePhone } from '../utils/validation';
import { PAYMENT_METHOD_LABEL } from '../utils/constants';

const SHIPPING_METHODS = [
  { value: 'standard', label: 'Giao Hàng Tiêu Chuẩn (3-5 ngày)', cost: 30000 },
  { value: 'express', label: 'Giao Hàng Nhanh (1-2 ngày)', cost: 50000 },
];

const PAYMENT_NOTES = {
  card: 'Thanh toán thẻ được xác nhận ngay. AP Store không lưu số thẻ của bạn.',
  e_wallet: 'Thanh toán ví điện tử được xác nhận ngay.',
  bank_transfer: 'Đơn hàng được giữ chờ xác nhận chuyển khoản từ nhân viên.',
  cod: 'Bạn thanh toán bằng tiền mặt khi nhận hàng.',
};

const inputClass =
  'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500';

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, clearCart, promo } = useCart();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addresses, setAddresses] = useState([]);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    province: '',
    zipCode: '',
    shippingMethod: 'standard',
    paymentMethod: 'cod',
  });

  useEffect(() => {
    userService
      .getAddresses()
      .then((response) => {
        const saved = response.data || [];
        setAddresses(saved);
        const preferred = saved.find((item) => item.is_default) || saved[0];
        if (preferred) applyAddress(preferred);
      })
      .catch(() => setAddresses([]));
  }, []);

  const applyAddress = (saved) => {
    setFormData((prev) => ({
      ...prev,
      fullName: saved.full_name,
      phone: saved.phone,
      address: saved.address,
      city: saved.city,
      province: saved.province,
      zipCode: saved.postal_code || '',
    }));
  };

  const subtotal = items.reduce(
    (sum, item) => sum + (item.discount_price || item.price) * item.quantity,
    0
  );
  const discount = promo?.discount || 0;
  const shippingCost =
    formData.shippingMethod === 'express' ? 50000 : subtotal > 500000 ? 0 : 30000;
  const tax = Math.round(subtotal * 0.1);
  const total = Math.max(0, subtotal + shippingCost + tax - discount);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const goToShippingMethod = () => {
    const { fullName, email, phone, address, city, province } = formData;
    if (![fullName, email, phone, address, city, province].every((value) => value.trim())) {
      setError('Vui lòng điền đầy đủ các trường bắt buộc');
    } else if (!validateEmail(email)) {
      setError('Email không hợp lệ');
    } else if (!validatePhone(phone)) {
      setError('Số điện thoại không hợp lệ');
    } else {
      setError('');
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step !== 4) return;
    setError('');

    // Demo catalogue items have no database record and cannot be ordered
    if (items.some((item) => !Number.isInteger(item.id))) {
      setError(
        'Giỏ hàng có sản phẩm trình diễn không thể đặt hàng. Vui lòng chọn sản phẩm từ danh mục.'
      );
      return;
    }

    setLoading(true);
    let orderId;
    try {
      const response = await orderService.create({
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        shippingAddress: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          province: formData.province,
          postalCode: formData.zipCode,
        },
        shippingMethod: formData.shippingMethod,
        paymentMethod: formData.paymentMethod,
        promoCode: promo?.code,
      });
      orderId = response.data.id;
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tạo đơn hàng'));
      setLoading(false);
      return;
    }

    let notice = 'Đặt hàng thành công!';
    try {
      await paymentService.processPayment({ orderId, method: formData.paymentMethod });
    } catch (err) {
      notice = `Đơn hàng đã được tạo nhưng thanh toán chưa hoàn tất: ${getErrorMessage(err)}`;
    }
    clearCart();
    navigate(`/orders/${orderId}`, { state: { notice } });
  };

  if (items.length === 0) {
    return (
      <div className='py-16 text-center'>
        <p className='text-gray-500 mb-4'>Giỏ hàng của bạn trống</p>
        <button
          onClick={() => navigate('/products')}
          className='px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
        >
          Tiếp Tục Mua Sắm
        </button>
      </div>
    );
  }

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Thanh Toán</h1>

      <div className='flex gap-2 mb-8'>
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full ${s <= step ? 'bg-blue-600' : 'bg-gray-300'}`}
          />
        ))}
      </div>

      {error && <div className='mb-6 p-4 bg-red-100 text-red-800 rounded-lg text-sm'>{error}</div>}

      <form onSubmit={handleSubmit} className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2'>
          {step === 1 && (
            <div className='bg-white p-6 rounded-lg shadow space-y-4'>
              <h2 className='text-xl font-bold mb-6'>Bước 1: Địa Chỉ Giao Hàng</h2>

              {addresses.length > 0 && (
                <div>
                  <label className='block text-sm font-semibold mb-2'>Địa chỉ đã lưu</label>
                  <select
                    onChange={(e) => {
                      const saved = addresses.find((item) => String(item.id) === e.target.value);
                      if (saved) applyAddress(saved);
                    }}
                    defaultValue=''
                    className={inputClass}
                  >
                    <option value=''>-- Chọn địa chỉ đã lưu --</option>
                    {addresses.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.full_name} - {item.address}, {item.city}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {[
                { name: 'fullName', label: 'Tên Đầy Đủ *', type: 'text' },
                { name: 'email', label: 'Email *', type: 'email' },
                { name: 'phone', label: 'Số Điện Thoại *', type: 'tel', placeholder: '0901234567' },
                {
                  name: 'address',
                  label: 'Địa Chỉ *',
                  type: 'text',
                  placeholder: '123 Nguyễn Huệ',
                },
              ].map((field) => (
                <div key={field.name}>
                  <label className='block text-sm font-semibold mb-2'>{field.label}</label>
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    className={inputClass}
                  />
                </div>
              ))}

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label className='block text-sm font-semibold mb-2'>Quận/Huyện *</label>
                  <input
                    type='text'
                    name='city'
                    value={formData.city}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className='block text-sm font-semibold mb-2'>Tỉnh/Thành Phố *</label>
                  <input
                    type='text'
                    name='province'
                    value={formData.province}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className='block text-sm font-semibold mb-2'>Mã Bưu Chính</label>
                <input
                  type='text'
                  name='zipCode'
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  className={inputClass}
                />
              </div>

              <button
                type='button'
                onClick={goToShippingMethod}
                className='w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold'
              >
                Tiếp Tục
              </button>
            </div>
          )}

          {step === 2 && (
            <div className='bg-white p-6 rounded-lg shadow space-y-4'>
              <h2 className='text-xl font-bold mb-6'>Bước 2: Phương Thức Vận Chuyển</h2>

              {SHIPPING_METHODS.map((method) => (
                <label
                  key={method.value}
                  className='flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50'
                >
                  <input
                    type='radio'
                    name='shippingMethod'
                    value={method.value}
                    checked={formData.shippingMethod === method.value}
                    onChange={handleInputChange}
                    className='w-4 h-4'
                  />
                  <div className='flex-grow'>
                    <p className='font-semibold'>{method.label}</p>
                    <p className='text-sm text-gray-600'>
                      {method.value === 'standard' && subtotal > 500000
                        ? 'Miễn phí'
                        : formatCurrency(method.cost)}
                    </p>
                  </div>
                </label>
              ))}

              <div className='flex gap-3 pt-4'>
                <button
                  type='button'
                  onClick={() => setStep(1)}
                  className='flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-semibold'
                >
                  Quay Lại
                </button>
                <button
                  type='button'
                  onClick={() => setStep(3)}
                  className='flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold'
                >
                  Tiếp Tục
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className='bg-white p-6 rounded-lg shadow space-y-4'>
              <h2 className='text-xl font-bold mb-6'>Bước 3: Phương Thức Thanh Toán</h2>

              {Object.keys(PAYMENT_NOTES).map((method) => (
                <label
                  key={method}
                  className='flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50'
                >
                  <input
                    type='radio'
                    name='paymentMethod'
                    value={method}
                    checked={formData.paymentMethod === method}
                    onChange={handleInputChange}
                    className='w-4 h-4 mt-1'
                  />
                  <div>
                    <span className='font-semibold'>{PAYMENT_METHOD_LABEL[method]}</span>
                    <p className='text-sm text-gray-600'>{PAYMENT_NOTES[method]}</p>
                  </div>
                </label>
              ))}

              <div className='flex gap-3 pt-4'>
                <button
                  type='button'
                  onClick={() => setStep(2)}
                  className='flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-semibold'
                >
                  Quay Lại
                </button>
                <button
                  type='button'
                  onClick={() => setStep(4)}
                  className='flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold'
                >
                  Tiếp Tục
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className='bg-white p-6 rounded-lg shadow space-y-4'>
              <h2 className='text-xl font-bold mb-6'>Bước 4: Xác Nhận Đơn Hàng</h2>

              <div className='p-4 bg-gray-50 rounded-lg text-sm space-y-1'>
                <p>
                  <strong>Người nhận:</strong> {formData.fullName} - {formData.phone}
                </p>
                <p>
                  <strong>Địa chỉ:</strong> {formData.address}, {formData.city}, {formData.province}
                </p>
                <p>
                  <strong>Vận chuyển:</strong>{' '}
                  {SHIPPING_METHODS.find((m) => m.value === formData.shippingMethod)?.label}
                </p>
                <p>
                  <strong>Thanh toán:</strong> {PAYMENT_METHOD_LABEL[formData.paymentMethod]}
                </p>
              </div>

              <div className='flex gap-3 pt-4'>
                <button
                  type='button'
                  onClick={() => setStep(3)}
                  className='flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-semibold'
                >
                  Quay Lại
                </button>
                <button
                  type='submit'
                  disabled={loading}
                  className='flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:opacity-50'
                >
                  {loading ? 'Đang Xử Lý...' : 'Đặt Hàng'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className='lg:col-span-1'>
          <div className='bg-white p-6 rounded-lg shadow sticky top-20'>
            <h2 className='text-xl font-bold mb-6'>Tóm Tắt Đơn Hàng</h2>

            <div className='space-y-3 mb-4 max-h-64 overflow-y-auto'>
              {items.map((item) => (
                <div key={item.id} className='flex justify-between text-sm'>
                  <span className='text-gray-700'>
                    {item.name} × {item.quantity}
                  </span>
                  <span className='font-semibold'>
                    {formatCurrency((item.discount_price || item.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className='border-t space-y-3 pt-4'>
              <div className='flex justify-between text-gray-700'>
                <span>Tạm Tính:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className='flex justify-between text-green-600'>
                  <span>Giảm Giá ({promo.code}):</span>
                  <span>-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className='flex justify-between text-gray-700'>
                <span>Phí Giao Hàng:</span>
                <span>{shippingCost === 0 ? 'Miễn phí' : formatCurrency(shippingCost)}</span>
              </div>
              <div className='flex justify-between text-gray-700'>
                <span>Thuế (10%):</span>
                <span>{formatCurrency(tax)}</span>
              </div>
              <div className='border-t pt-3 flex justify-between font-bold text-lg'>
                <span>Tổng Cộng:</span>
                <span className='text-blue-600'>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
