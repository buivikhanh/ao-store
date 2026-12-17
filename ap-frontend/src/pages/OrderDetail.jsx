import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import orderService from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '../utils/constants';

const PAYMENT_STATUS_LABEL = {
  pending: 'Chưa thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thất bại',
};

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [orderResponse, trackingResponse] = await Promise.all([
        orderService.getById(id),
        orderService.track(id),
      ]);
      setOrder(orderResponse.data);
      setTracking(trackingResponse.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Không tìm thấy đơn hàng'));
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const runAction = async (action, successMessage) => {
    setBusy(true);
    setError('');
    try {
      await action();
      setNotice(successMessage);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Bạn chắc chắn muốn hủy đơn hàng này?')) {
      runAction(() => orderService.cancel(id), 'Đã hủy đơn hàng');
    }
  };

  const handleReorder = async () => {
    setBusy(true);
    try {
      await orderService.reorder(id);
      navigate('/cart');
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const handleInvoice = async () => {
    try {
      const blob = await orderService.downloadInvoice(id);
      window.open(URL.createObjectURL(new Blob([blob], { type: 'text/html' })), '_blank');
    } catch (err) {
      setError(getErrorMessage(err, 'Không tải được hóa đơn'));
    }
  };

  if (loading) {
    return <div className='py-16 text-center text-gray-500'>Đang tải đơn hàng...</div>;
  }

  if (!order) {
    return (
      <div className='py-16 text-center'>
        <p className='text-gray-500 mb-4'>{error || 'Đơn hàng không tồn tại'}</p>
        <Link to='/orders' className='px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'>
          Về lịch sử đơn hàng
        </Link>
      </div>
    );
  }

  const address = order.shipping_address || {};
  const canCancel = ['pending', 'processing'].includes(order.status);

  return (
    <div className='py-8'>
      <Link to='/orders' className='text-sm text-blue-600 hover:underline'>
        ← Lịch sử đơn hàng
      </Link>

      {notice && <div className='mt-4 p-4 bg-green-100 text-green-800 rounded-lg'>{notice}</div>}
      {error && <div className='mt-4 p-4 bg-red-100 text-red-800 rounded-lg'>{error}</div>}

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6'>
        <div className='lg:col-span-2 space-y-6'>
          <div className='bg-white p-6 rounded-lg shadow'>
            <div className='flex justify-between items-start'>
              <div>
                <h1 className='text-2xl font-bold'>{order.order_number}</h1>
                <p className='text-gray-600 text-sm mt-1'>
                  Ngày đặt: {new Date(order.created_at).toLocaleString('vi-VN')}
                </p>
              </div>
              <span className='px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800'>
                {ORDER_STATUS_LABEL[order.status] || order.status}
              </span>
            </div>
            {tracking?.tracking_number && (
              <p className='mt-3 text-sm'>Mã vận đơn: {tracking.tracking_number}</p>
            )}
          </div>

          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-lg font-bold mb-4'>Sản phẩm</h2>
            <div className='divide-y'>
              {order.items.map((item) => (
                <div key={item.id} className='py-3 flex justify-between gap-4'>
                  <Link to={`/products/${item.product_id}`} className='hover:text-blue-600'>
                    <p className='font-medium'>{item.name}</p>
                    <p className='text-xs text-gray-500'>
                      SKU: {item.sku} × {item.quantity}
                    </p>
                  </Link>
                  <p className='font-semibold whitespace-nowrap'>
                    {formatCurrency((item.discount_price ?? item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className='bg-white p-6 rounded-lg shadow text-sm space-y-1'>
            <h2 className='text-lg font-bold mb-3'>Giao hàng</h2>
            <p>
              {address.fullName} - {address.phone}
            </p>
            <p>
              {address.address}, {address.city}, {address.province}
            </p>
          </div>
        </div>

        <div className='lg:col-span-1'>
          <div className='bg-white p-6 rounded-lg shadow space-y-3 sticky top-20'>
            <h2 className='text-lg font-bold'>Thanh toán</h2>
            <div className='flex justify-between text-sm'>
              <span>Tạm tính</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className='flex justify-between text-sm text-green-600'>
                <span>Giảm giá ({order.promo_code})</span>
                <span>-{formatCurrency(order.discount_amount)}</span>
              </div>
            )}
            <div className='flex justify-between text-sm'>
              <span>Phí giao hàng</span>
              <span>{formatCurrency(order.shipping_cost)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span>Thuế</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
            <div className='border-t pt-3 flex justify-between font-bold text-lg'>
              <span>Tổng cộng</span>
              <span className='text-blue-600'>{formatCurrency(order.total)}</span>
            </div>
            <p className='text-sm text-gray-600'>
              {PAYMENT_METHOD_LABEL[order.payment_method] || order.payment_method} -{' '}
              {PAYMENT_STATUS_LABEL[order.payment_status] || order.payment_status}
            </p>

            <div className='space-y-2 pt-2'>
              <button
                onClick={handleInvoice}
                className='w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 font-semibold'
              >
                Xem hóa đơn
              </button>
              <button
                onClick={handleReorder}
                disabled={busy}
                className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50'
              >
                Mua lại
              </button>
              {canCancel && (
                <button
                  onClick={handleCancel}
                  disabled={busy}
                  className='w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold disabled:opacity-50'
                >
                  Hủy đơn hàng
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
