import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye } from 'lucide-react';
import repairService from '../../services/repairService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { REPAIR_STATUS_LABEL, REPAIR_PRIORITY_LABEL } from '../../utils/constants';
import { Card, PageHeader, Pagination } from '../../components/admin/AdminUi';

const STATUS_BADGE = {
  pending: 'bg-yellow-50 text-yellow-700',
  accepted: 'bg-blue-50 text-blue-600',
  in_progress: 'bg-indigo-50 text-indigo-600',
  completed: 'bg-green-50 text-green-600',
  rejected: 'bg-red-50 text-red-500',
};
const PAYMENT_LABEL = { paid: 'Đã thanh toán', pending: 'Chờ xác nhận', unpaid: 'Chưa thanh toán' };
const selectClass =
  'rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400';

export default function AdminRepairs() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    repairType: '',
    page: 1,
  });
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await repairService.getAll({
        status: filters.status || undefined,
        repairType: filters.repairType || undefined,
        page: filters.page,
        limit: 10,
      });
      setResult({ data: response.data, pagination: response.pagination });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  return (
    <div>
      <PageHeader crumb='Sửa chữa' title='Yêu cầu sửa chữa'>
        <select
          value={filters.status}
          onChange={(e) => setFilter('status', e.target.value)}
          aria-label='Lọc trạng thái'
          className={selectClass}
        >
          <option value=''>Tất cả trạng thái</option>
          {Object.entries(REPAIR_STATUS_LABEL).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={filters.repairType}
          onChange={(e) => setFilter('repairType', e.target.value)}
          aria-label='Lọc hình thức'
          className={selectClass}
        >
          <option value=''>Mọi hình thức</option>
          <option value='self-repair'>Tự sửa</option>
          <option value='service-center'>Điểm dịch vụ</option>
        </select>
      </PageHeader>

      {error && <div className='mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700'>{error}</div>}

      <Card>
        <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className='w-full text-left text-sm'>
            <thead className='text-xs text-gray-700'>
              <tr>
                {[
                  'Mã',
                  'Sản phẩm',
                  'Hình thức',
                  'Ưu tiên',
                  'Trạng thái',
                  'Chi phí',
                  'Thanh toán',
                  'Ngày tạo',
                  'Thao tác',
                ].map((head) => (
                  <th key={head} className='px-3 py-3 font-semibold'>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.data.map((repair) => (
                <tr key={repair.id} className='border-t border-gray-100'>
                  <td className='px-3 py-3 font-medium text-gray-700'>#{repair.id}</td>
                  <td className='px-3 py-3 text-gray-500'>{repair.product?.name}</td>
                  <td className='px-3 py-3 text-gray-500'>
                    {repair.service_center ? repair.service_center.name : 'Tự sửa'}
                  </td>
                  <td className='px-3 py-3 text-gray-500'>
                    {REPAIR_PRIORITY_LABEL[repair.priority] || repair.priority}
                  </td>
                  <td className='px-3 py-3'>
                    <span
                      className={`rounded px-3 py-0.5 text-xs font-medium ${STATUS_BADGE[repair.status] || 'bg-gray-100 text-gray-500'}`}
                    >
                      {REPAIR_STATUS_LABEL[repair.status] || repair.status}
                    </span>
                  </td>
                  <td className='px-3 py-3 text-gray-700'>
                    {repair.repair_cost !== null ? formatCurrency(repair.repair_cost) : '—'}
                  </td>
                  <td className='px-3 py-3 text-gray-500'>
                    {PAYMENT_LABEL[repair.payment_status]}
                  </td>
                  <td className='px-3 py-3 text-gray-500'>
                    {new Date(repair.created_at).toLocaleDateString('vi-VN')}
                  </td>
                  <td className='px-3 py-3'>
                    <Link
                      to={`/repairs/${repair.id}`}
                      title='Xử lý yêu cầu'
                      className='text-gray-400 hover:text-indigo-600'
                    >
                      <Eye size={15} />
                    </Link>
                  </td>
                </tr>
              ))}
              {!loading && result.data.length === 0 && (
                <tr>
                  <td colSpan={9} className='px-3 py-8 text-center text-gray-400'>
                    Không có yêu cầu sửa chữa nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          pagination={result.pagination}
          onPage={(page) => setFilters((prev) => ({ ...prev, page }))}
        />
      </Card>
    </div>
  );
}
