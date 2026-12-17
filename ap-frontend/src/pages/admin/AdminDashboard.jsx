import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ShoppingBag,
  UserPlus,
  Wrench,
  Clock,
  Activity,
  CheckCircle2,
  Download,
  Eye,
  Pencil,
  Ban,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import adminService from '../../services/adminService';
import repairService from '../../services/repairService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { REPAIR_STATUS_LABEL } from '../../utils/constants';
import { Card, PageHeader, StatCard, StatusChip } from '../../components/admin/AdminUi';
import { ROLE_LABEL } from '../../components/admin/AdminLayout';
import { AreaChart, MiniBars, MiniLine, Donut, formatCompact } from '../../components/admin/charts';

const KPI_STYLE = {
  revenue: { icon: Wallet, tone: 'bg-indigo-50 text-indigo-600' },
  orders: { icon: ShoppingBag, tone: 'bg-cyan-50 text-cyan-600' },
  customers: { icon: UserPlus, tone: 'bg-green-50 text-green-600' },
  repairs: { icon: Wrench, tone: 'bg-red-50 text-red-500' },
  pending: { icon: Clock, tone: 'bg-blue-50 text-blue-600' },
  new: { icon: Wrench, tone: 'bg-indigo-50 text-indigo-600' },
  active: { icon: Activity, tone: 'bg-cyan-50 text-cyan-600' },
  completed: { icon: CheckCircle2, tone: 'bg-green-50 text-green-600' },
};

const RANGES = [
  { value: 'week', label: '7 ngày qua' },
  { value: 'month', label: '30 ngày qua' },
  { value: 'year', label: '12 tháng qua' },
];

const formatValue = (value, format) =>
  format === 'currency' ? formatCurrency(value) : new Intl.NumberFormat('vi-VN').format(value);

function exportCsv(data) {
  const rows = [
    ['Chỉ số', 'Giá trị', 'Thay đổi (%)'],
    ...data.kpis.map((kpi) => [kpi.label, kpi.value, kpi.change ?? '']),
    [],
    [data.highlight.title],
    ['Tháng', ...data.highlight.series.map((item) => item.name)],
    ...data.highlight.labels.map((label, index) => [
      label,
      ...data.highlight.series.map((item) => item.data[index]),
    ]),
  ];
  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const url = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `dashboard-${data.range}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [range, setRange] = useState('month');
  const [data, setData] = useState(null);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashboard, table] = await Promise.all([
        adminService.getDashboard(range),
        isAdmin
          ? adminService.listUsers({ role: 'staff-roles', limit: 5 })
          : repairService.getAll({ limit: 5 }),
      ]);
      setData(dashboard.data);
      setRows(table.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [range, isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <PageHeader crumb='Phân tích' title='Tổng quan'>
        <select
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label='Khoảng thời gian'
          className='rounded-full border border-indigo-500 bg-white px-4 py-2 text-sm text-indigo-600 outline-none'
        >
          {RANGES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <button
          type='button'
          disabled={!data}
          onClick={() => exportCsv(data)}
          className='flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50'
        >
          Xuất CSV <Download size={14} />
        </button>
      </PageHeader>

      {error && <div className='mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700'>{error}</div>}
      {loading && !data && <p className='py-12 text-center text-gray-500'>Đang tải số liệu...</p>}

      {data && (
        <div className={`space-y-6 ${loading ? 'opacity-60' : ''}`}>
          <div
            className={`grid grid-cols-2 gap-4 ${data.kpis.length > 4 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}
          >
            {data.kpis.map((kpi) => {
              const style = KPI_STYLE[kpi.key] || KPI_STYLE.orders;
              return (
                <StatCard
                  key={kpi.key}
                  icon={style.icon}
                  tone={style.tone}
                  label={kpi.label}
                  value={formatValue(kpi.value, kpi.format)}
                  change={kpi.change}
                />
              );
            })}
          </div>

          <div className='grid grid-cols-1 gap-6 xl:grid-cols-12'>
            <Card title={data.highlight.title} className='xl:col-span-7'>
              <AreaChart
                labels={data.highlight.labels}
                series={data.highlight.series}
                formatValue={
                  data.highlight.format === 'currency' ? formatCompact : (value) => String(value)
                }
              />
            </Card>

            <div className='grid grid-cols-2 gap-6 xl:col-span-5'>
              <Card>
                <p className='text-sm font-medium text-gray-700'>{data.bars.title}</p>
                <p className='mb-3 text-2xl font-bold text-gray-900'>
                  {formatCompact(data.bars.value)}
                </p>
                <MiniBars data={data.bars.data} labels={data.bars.labels} />
              </Card>
              <Card>
                <p className='text-sm font-medium text-gray-700'>{data.line.title}</p>
                <p className='mb-3 text-2xl font-bold text-gray-900'>
                  {formatCompact(data.line.value)}
                </p>
                <MiniLine data={data.line.data} labels={data.line.labels} />
              </Card>
              <Card className='col-span-2'>
                <div className='flex items-center justify-between gap-4'>
                  <div>
                    <h2 className='text-xl font-bold text-gray-900'>{data.donut.title}</h2>
                    <p className='mt-2 text-xs text-gray-500'>{data.donut.subtitle}</p>
                    <p className='text-2xl font-bold text-gray-900'>
                      {formatValue(data.donut.value, data.donut.format)}
                    </p>
                    <p className='mt-2 text-xs text-gray-500'>{data.donut.note}</p>
                  </div>
                  <Donut
                    percent={data.donut.percent}
                    centerTop={`${data.donut.percent}%`}
                    centerBottom={data.donut.label}
                    restColor={isAdmin ? '#16a34a' : '#d1d5db'}
                  />
                </div>
              </Card>
            </div>
          </div>

          {isAdmin ? (
            <Card
              title='Tài khoản nghiệp vụ'
              action={
                <Link
                  to='/admin/accounts'
                  className='text-sm font-medium text-indigo-600 hover:underline'
                >
                  Xem tất cả
                </Link>
              }
            >
              <div className='overflow-x-auto'>
                <table className='w-full text-left text-sm'>
                  <thead className='text-xs text-gray-700'>
                    <tr>
                      {['Ảnh', 'Họ tên', 'Email', 'Vai trò', 'Trạng thái', 'Thao tác'].map(
                        (head) => (
                          <th key={head} className='px-3 py-3 font-semibold'>
                            {head}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className='border-t border-gray-100'>
                        <td className='px-3 py-3'>
                          <span className='flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-600'>
                            {(row.fullName || row.email).charAt(0).toUpperCase()}
                          </span>
                        </td>
                        <td className='px-3 py-3 text-gray-500'>{row.fullName}</td>
                        <td className='px-3 py-3 text-gray-500'>{row.email}</td>
                        <td className='px-3 py-3 text-gray-500'>{ROLE_LABEL[row.role]}</td>
                        <td className='px-3 py-3'>
                          <StatusChip active={row.isActive} />
                        </td>
                        <td className='px-3 py-3'>
                          <div className='flex gap-3 text-gray-400'>
                            {[Eye, Pencil, Ban].map((Icon, index) => (
                              <Link
                                key={index}
                                to={`/admin/accounts?search=${encodeURIComponent(row.email)}`}
                                className='hover:text-indigo-600'
                              >
                                <Icon size={15} />
                              </Link>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={6} className='px-3 py-6 text-center text-gray-400'>
                          Chưa có tài khoản nghiệp vụ
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card
              title='Yêu cầu sửa chữa gần đây'
              action={
                <Link
                  to='/admin/repairs'
                  className='text-sm font-medium text-indigo-600 hover:underline'
                >
                  Xem tất cả
                </Link>
              }
            >
              <div className='overflow-x-auto'>
                <table className='w-full text-left text-sm'>
                  <thead className='text-xs text-gray-700'>
                    <tr>
                      {['Mã', 'Sản phẩm', 'Hình thức', 'Trạng thái', 'Ngày tạo', 'Thao tác'].map(
                        (head) => (
                          <th key={head} className='px-3 py-3 font-semibold'>
                            {head}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.id} className='border-t border-gray-100'>
                        <td className='px-3 py-3 text-gray-500'>#{row.id}</td>
                        <td className='px-3 py-3 text-gray-500'>{row.product?.name}</td>
                        <td className='px-3 py-3 text-gray-500'>
                          {row.repair_type === 'self-repair' ? 'Tự sửa' : 'Điểm dịch vụ'}
                        </td>
                        <td className='px-3 py-3 text-gray-500'>
                          {REPAIR_STATUS_LABEL[row.status] || row.status}
                        </td>
                        <td className='px-3 py-3 text-gray-500'>
                          {new Date(row.created_at).toLocaleDateString('vi-VN')}
                        </td>
                        <td className='px-3 py-3'>
                          <Link
                            to={`/repairs/${row.id}`}
                            className='text-gray-400 hover:text-indigo-600'
                          >
                            <Eye size={15} />
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={6} className='px-3 py-6 text-center text-gray-400'>
                          Chưa có yêu cầu sửa chữa
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
