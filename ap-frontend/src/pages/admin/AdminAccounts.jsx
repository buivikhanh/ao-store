import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Ban, RotateCcw, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import adminService from '../../services/adminService';
import { getErrorMessage } from '../../services/api';
import { Card, PageHeader, Pagination, StatusChip } from '../../components/admin/AdminUi';
import { ROLE_LABEL } from '../../components/admin/AdminLayout';
import { validateEmail, validatePassword, validatePhone } from '../../utils/validation';

const inputClass =
  'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400';
const EMPTY_FORM = { email: '', password: '', fullName: '', phone: '', role: 'staff' };

export default function AdminAccounts() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    role: 'staff-roles',
    status: '',
    page: 1,
  });
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', ok: true });
  const [form, setForm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await adminService.listUsers({ ...filters, limit: 10 });
      setResult({ data: response.data, pagination: response.pagination });
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // Debounced so typing in the search box does not fire a request per keystroke
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    if (key === 'search') setSearchParams(value ? { search: value } : {});
  };

  const act = async (action, successText) => {
    setMessage({ text: '', ok: true });
    try {
      await action();
      setMessage({ text: successText, ok: true });
      setForm(null);
      await load();
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.id) {
      act(
        () =>
          adminService.updateUser(form.id, {
            fullName: form.fullName,
            phone: form.phone || null,
            role: form.role,
          }),
        'Đã cập nhật tài khoản'
      );
      return;
    }
    if (!validateEmail(form.email)) return setMessage({ text: 'Email không hợp lệ', ok: false });
    if (!validatePassword(form.password))
      return setMessage({ text: 'Mật khẩu phải ít nhất 8 ký tự', ok: false });
    if (form.phone && !validatePhone(form.phone))
      return setMessage({ text: 'Số điện thoại không hợp lệ', ok: false });
    return act(
      () => adminService.createUser({ ...form, phone: form.phone || undefined }),
      'Đã tạo tài khoản'
    );
  };

  const toggleActive = (row) => {
    const verb = row.isActive ? 'khóa' : 'mở khóa';
    if (!window.confirm(`Bạn chắc chắn muốn ${verb} tài khoản ${row.email}?`)) return;
    act(() => adminService.updateUser(row.id, { isActive: !row.isActive }), `Đã ${verb} tài khoản`);
  };

  return (
    <div>
      <PageHeader crumb='Tài khoản' title='Quản lý tài khoản'>
        <button
          type='button'
          onClick={() => setForm({ ...EMPTY_FORM })}
          className='flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
        >
          <Plus size={14} /> Tạo tài khoản
        </button>
      </PageHeader>

      {message.text && (
        <div
          className={`mb-6 rounded-lg p-4 text-sm ${message.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
        >
          {message.text}
        </div>
      )}

      {form && (
        <Card
          title={form.id ? `Sửa tài khoản ${form.email}` : 'Tạo tài khoản nghiệp vụ'}
          className='mb-6'
        >
          <form onSubmit={handleSubmit} className='grid gap-4 md:grid-cols-2'>
            {!form.id && (
              <>
                <label className='text-sm'>
                  Email *
                  <input
                    type='email'
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className={`${inputClass} mt-1`}
                    required
                  />
                </label>
                <label className='text-sm'>
                  Mật khẩu * (tối thiểu 8 ký tự)
                  <input
                    type='password'
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    autoComplete='new-password'
                    className={`${inputClass} mt-1`}
                    required
                  />
                </label>
              </>
            )}
            <label className='text-sm'>
              Họ tên *
              <input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={`${inputClass} mt-1`}
                required
                minLength={2}
              />
            </label>
            <label className='text-sm'>
              Số điện thoại
              <input
                type='tel'
                value={form.phone || ''}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={`${inputClass} mt-1`}
              />
            </label>
            <label className='text-sm'>
              Vai trò
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className={`${inputClass} mt-1`}
              >
                {['staff', 'technician', 'admin', ...(form.id ? ['customer'] : [])].map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABEL[role]}
                  </option>
                ))}
              </select>
            </label>
            <div className='flex items-end gap-2'>
              <button
                type='submit'
                className='rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
              >
                Lưu
              </button>
              <button
                type='button'
                onClick={() => setForm(null)}
                className='rounded-lg border border-gray-200 px-4 py-2 text-sm'
              >
                Hủy
              </button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className='mb-4 flex flex-wrap gap-3'>
          <input
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            placeholder='Tìm theo tên hoặc email...'
            className={`${inputClass} max-w-xs`}
          />
          <select
            value={filters.role}
            onChange={(e) => setFilter('role', e.target.value)}
            className={`${inputClass} w-48`}
          >
            <option value='staff-roles'>Tài khoản nghiệp vụ</option>
            <option value='customer'>Khách hàng</option>
            <option value=''>Tất cả</option>
            {['admin', 'staff', 'technician'].map((role) => (
              <option key={role} value={role}>
                {ROLE_LABEL[role]}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            className={`${inputClass} w-40`}
          >
            <option value=''>Mọi trạng thái</option>
            <option value='active'>Hoạt động</option>
            <option value='inactive'>Đã khóa</option>
          </select>
        </div>

        <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className='w-full text-left text-sm'>
            <thead className='text-xs text-gray-700'>
              <tr>
                {['Ảnh', 'Họ tên', 'Email', 'Điện thoại', 'Vai trò', 'Trạng thái', 'Thao tác'].map(
                  (head) => (
                    <th key={head} className='px-3 py-3 font-semibold'>
                      {head}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {result.data.map((row) => {
                const isSelf = row.id === user?.id;
                return (
                  <tr key={row.id} className='border-t border-gray-100'>
                    <td className='px-3 py-3'>
                      <span className='flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-600'>
                        {(row.fullName || row.email).charAt(0).toUpperCase()}
                      </span>
                    </td>
                    <td className='px-3 py-3 text-gray-600'>{row.fullName}</td>
                    <td className='px-3 py-3 text-gray-500'>{row.email}</td>
                    <td className='px-3 py-3 text-gray-500'>{row.phone || '—'}</td>
                    <td className='px-3 py-3 text-gray-500'>{ROLE_LABEL[row.role]}</td>
                    <td className='px-3 py-3'>
                      <StatusChip active={row.isActive} />
                    </td>
                    <td className='px-3 py-3'>
                      <div className='flex gap-3 text-gray-400'>
                        <button
                          type='button'
                          title='Sửa'
                          onClick={() =>
                            setForm({
                              id: row.id,
                              email: row.email,
                              fullName: row.fullName || '',
                              phone: row.phone || '',
                              role: row.role,
                            })
                          }
                          className='hover:text-indigo-600'
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type='button'
                          title={row.isActive ? 'Khóa tài khoản' : 'Mở khóa'}
                          disabled={isSelf}
                          onClick={() => toggleActive(row)}
                          className='hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          {row.isActive ? <Ban size={15} /> : <RotateCcw size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && result.data.length === 0 && (
                <tr>
                  <td colSpan={7} className='px-3 py-8 text-center text-gray-400'>
                    Không tìm thấy tài khoản nào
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
