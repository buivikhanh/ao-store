import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, BadgeCheck } from 'lucide-react';
import orderService from '../../services/orderService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { ORDER_STATUS_LABEL, PAYMENT_METHOD_LABEL } from '../../utils/constants';
import { Card, PageHeader, Pagination } from '../../components/admin/AdminUi';

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const selectClass =
  'rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400';

export default function AdminOrders() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', ok: true });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await orderService.getAll({ status: status || undefined, page, limit: 10 });
      setResult({ data: response.data, pagination: response.pagination });
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const update = async (order, changes, successText) => {
    setMessage({ text: '', ok: true });
    try {
      await orderService.update(order.id, changes);
      setMessage({ text: `${successText} (${order.order_number})`, ok: true });
      await load();
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    }
  };

  const handleStatusChange = (order, next) => {
    if (
      next === 'cancelled' &&
      !window.confirm(`Hủy đơn ${order.order_number}? Hàng sẽ được hoàn lại kho.`)
    )
      return;
    update(order, { status: next }, 'Đã cập nhật trạng thái');
  };

  return (
    <div>
      <PageHeader crumb='Đơn hàng' title='Quản lý đơn hàng'>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label='Lọc trạng thái'
          className={selectClass}
        >
          <option value=''>Tất cả trạng thái</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {ORDER_STATUS_LABEL[value]}
            </option>
          ))}
        </select>
      </PageHeader>

      {message.text && (
        <div
          className={`mb-6 rounded-lg p-4 text-sm ${message.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
        >
          {message.text}
        </div>
      )}

      <Card>
        <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className='w-full text-left text-sm'>
            <thead className='text-xs text-gray-700'>
              <tr>
                {[
                  'Mã đơn',
                  'Ngày đặt',
                  'Khách hàng',
                  'Tổng tiền',
                  'Thanh toán',
                  'Trạng thái',
                  'Thao tác',
                ].map((head) => (
                  <th key={head} className='px-3 py-3 font-semibold'>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.data.map((order) => {
                const locked = order.status === 'cancelled';
                return (
                  <tr key={order.id} className='border-t border-gray-100'>
                    <td className='px-3 py-3 font-medium text-gray-700'>{order.order_number}</td>
                    <td className='px-3 py-3 text-gray-500'>
                      {new Date(order.created_at).toLocaleDateString('vi-VN')}
                    </td>
                    <td className='px-3 py-3 text-gray-500'>
                      {order.shipping_address?.fullName || '—'}
                    </td>
                    <td className='px-3 py-3 text-gray-700'>{formatCurrency(order.total)}</td>
                    <td className='px-3 py-3 text-gray-500'>
                      {PAYMENT_METHOD_LABEL[order.payment_method] || order.payment_method}
                      <span
                        className={`ml-2 rounded px-2 py-0.5 text-xs ${
                          order.payment_status === 'paid'
                            ? 'bg-green-50 text-green-600'
                            : 'bg-yellow-50 text-yellow-700'
                        }`}
                      >
                        {order.payment_status === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </span>
                    </td>
                    <td className='px-3 py-3'>
                      <select
                        value={order.status}
                        disabled={locked}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        aria-label={`Trạng thái đơn ${order.order_number}`}
                        className={`${selectClass} py-1`}
                      >
                        {STATUSES.map((value) => (
                          <option key={value} value={value}>
                            {ORDER_STATUS_LABEL[value]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className='px-3 py-3'>
                      <div className='flex gap-3 text-gray-400'>
                        <Link
                          to={`/orders/${order.id}`}
                          title='Xem chi tiết'
                          className='hover:text-indigo-600'
                        >
                          <Eye size={15} />
                        </Link>
                        {order.payment_status !== 'paid' && !locked && (
                          <button
                            type='button'
                            title='Xác nhận đã thanh toán'
                            onClick={() =>
                              update(order, { paymentStatus: 'paid' }, 'Đã xác nhận thanh toán')
                            }
                            className='hover:text-green-600'
                          >
                            <BadgeCheck size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && result.data.length === 0 && (
                <tr>
                  <td colSpan={7} className='px-3 py-8 text-center text-gray-400'>
                    Không có đơn hàng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination pagination={result.pagination} onPage={setPage} />
      </Card>
    </div>
  );
}
