import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import orderService from '../services/orderService';
import { formatCurrency } from '../utils/formatCurrency';
import { ORDER_STATUS_LABEL } from '../utils/constants';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderService.getAll({
        status: statusFilter === 'all' ? undefined : statusFilter,
      });
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className='py-8 text-center'>
        <p className='text-gray-500'>Đang tải lịch sử đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Lịch Sử Đơn Hàng</h1>

      {/* Status Filter */}
      <div className='flex gap-2 mb-6 overflow-x-auto pb-2'>
        {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(
          (status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition ${
                statusFilter === status
                  ? 'bg-blue-600 text-white'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              {status === 'all' ? 'Tất Cả' : ORDER_STATUS_LABEL[status] || status}
            </button>
          )
        )}
      </div>

      {/* Orders List */}
      {orders.length === 0 ? (
        <div className='text-center py-12'>
          <p className='text-gray-500 text-lg'>
            {statusFilter === 'all'
              ? 'Bạn chưa có đơn hàng nào'
              : `Không có đơn hàng ${
                  statusFilter === 'all'
                    ? ''
                    : ORDER_STATUS_LABEL[statusFilter]?.toLowerCase()
                }`}
          </p>
        </div>
      ) : (
        <div className='space-y-4'>
          {orders.map((order) => (
            <div key={order.id} className='bg-white rounded-lg shadow p-6'>
              <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                {/* Order Info */}
                <div>
                  <p className='text-sm text-gray-600'>Mã Đơn Hàng</p>
                  <p className='font-semibold text-lg'>{order.order_number}</p>
                </div>

                {/* Date */}
                <div>
                  <p className='text-sm text-gray-600'>Ngày Đặt</p>
                  <p className='font-semibold'>
                    {new Date(order.created_at).toLocaleDateString('vi-VN')}
                  </p>
                </div>

                {/* Total */}
                <div>
                  <p className='text-sm text-gray-600'>Tổng Cộng</p>
                  <p className='font-semibold text-blue-600'>
                    {formatCurrency(order.total)}
                  </p>
                </div>

                {/* Status */}
                <div>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {ORDER_STATUS_LABEL[order.status] || order.status}
                  </span>
                </div>

                {/* Actions */}
                <div className='flex gap-2 justify-center md:justify-end'>
                  <Link
                    to={`/orders/${order.id}`}
                    className='px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold text-sm transition'
                  >
                    Chi Tiết
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
