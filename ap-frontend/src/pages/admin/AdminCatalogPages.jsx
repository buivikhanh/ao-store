import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, RotateCcw, Plus } from 'lucide-react';
import catalogService from '../../services/catalogService';
import { getErrorMessage } from '../../services/api';
import { Card, PageHeader, StatusChip } from '../../components/admin/AdminUi';

const KINDS = {
  categories: {
    tab: 'Danh mục',
    singular: 'danh mục',
    detailHead: 'Đường dẫn (slug)',
    detail: (row) => row.slug,
    fields: [
      { name: 'name', label: 'Tên danh mục *', required: true },
      {
        name: 'slug',
        label: 'Slug (để trống để tự tạo từ tên)',
        hint: 'chữ thường, số và dấu gạch ngang',
      },
      { name: 'description', label: 'Mô tả', multiline: true },
      { name: 'imageUrl', label: 'Đường dẫn ảnh', type: 'url' },
    ],
    toForm: (row) => ({
      name: row?.name || '',
      slug: row?.slug || '',
      description: row?.description || '',
      imageUrl: row?.image_url || '',
      isActive: row ? row.is_active : true,
    }),
  },
  brands: {
    tab: 'Thương hiệu',
    singular: 'thương hiệu',
    detailHead: 'Website',
    detail: (row) => row.website || '—',
    fields: [
      { name: 'name', label: 'Tên thương hiệu *', required: true },
      { name: 'logoUrl', label: 'Đường dẫn logo', type: 'url' },
      { name: 'website', label: 'Website', type: 'url' },
    ],
    toForm: (row) => ({
      name: row?.name || '',
      logoUrl: row?.logo_url || '',
      website: row?.website || '',
      isActive: row ? row.is_active : true,
    }),
  },
};

const inputClass =
  'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400';

// Empty optional fields are sent as null so the server clears them
const toPayload = (form, config) => {
  const payload = { isActive: form.isActive };
  for (const { name } of config.fields) {
    const value = String(form[name]).trim();
    payload[name] = value === '' && name !== 'name' && name !== 'slug' ? null : value;
  }
  if (!payload.slug) delete payload.slug;
  return payload;
};

function CatalogPage({ kind }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', ok: true });
  const [form, setForm] = useState(null);
  const config = KINDS[kind];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await catalogService.list(kind, { status: 'all' });
      setRows(response.data || []);
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    load();
  }, [load]);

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
    const payload = toPayload(form.values, config);
    if (form.id) {
      act(() => catalogService.update(kind, form.id, payload), `Đã cập nhật ${config.singular}`);
    } else {
      act(() => catalogService.create(kind, payload), `Đã thêm ${config.singular}`);
    }
  };

  const handleDelete = (row) => {
    if (!window.confirm(`Xóa ${config.singular} "${row.name}"?`)) return;
    act(() => catalogService.remove(kind, row.id), `Đã xóa ${config.singular}`);
  };

  const handleRestore = (row) =>
    act(
      () => catalogService.update(kind, row.id, { isActive: true }),
      `Đã hiển thị lại ${config.singular}`
    );

  return (
    <div>
      <PageHeader crumb={config.tab} title={`Quản lý ${config.singular}`}>
        <button
          type='button'
          onClick={() => setForm({ id: null, values: config.toForm(null) })}
          className='flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
        >
          <Plus size={14} /> Thêm {config.singular}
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
          title={form.id ? `Sửa ${config.singular}` : `Thêm ${config.singular}`}
          className='mb-6'
        >
          <form onSubmit={handleSubmit} className='grid gap-4 md:grid-cols-2'>
            {config.fields.map((field) => (
              <label
                key={field.name}
                className={`text-sm ${field.multiline ? 'md:col-span-2' : ''}`}
              >
                {field.label}
                {field.multiline ? (
                  <textarea
                    rows={2}
                    value={form.values[field.name]}
                    onChange={(e) =>
                      setForm({ ...form, values: { ...form.values, [field.name]: e.target.value } })
                    }
                    className={`${inputClass} mt-1`}
                  />
                ) : (
                  <input
                    type={field.type || 'text'}
                    required={field.required}
                    value={form.values[field.name]}
                    onChange={(e) =>
                      setForm({ ...form, values: { ...form.values, [field.name]: e.target.value } })
                    }
                    className={`${inputClass} mt-1`}
                  />
                )}
                {field.hint && <span className='text-xs text-gray-400'>{field.hint}</span>}
              </label>
            ))}
            <label className='flex items-center gap-2 text-sm md:col-span-2'>
              <input
                type='checkbox'
                checked={form.values.isActive}
                onChange={(e) =>
                  setForm({ ...form, values: { ...form.values, isActive: e.target.checked } })
                }
              />
              Hiển thị trên cửa hàng
            </label>
            <div className='flex gap-2 md:col-span-2'>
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
        <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className='w-full text-left text-sm'>
            <thead className='text-xs text-gray-700'>
              <tr>
                {['Tên', config.detailHead, 'Sản phẩm', 'Trạng thái', 'Thao tác'].map((head) => (
                  <th key={head} className='px-3 py-3 font-semibold'>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className='border-t border-gray-100'>
                  <td className='px-3 py-3 font-medium text-gray-700'>{row.name}</td>
                  <td className='px-3 py-3 text-gray-500'>{config.detail(row)}</td>
                  <td className='px-3 py-3 text-gray-500'>{row.product_count}</td>
                  <td className='px-3 py-3'>
                    <StatusChip active={row.is_active} activeText='Hiển thị' inactiveText='Đã ẩn' />
                  </td>
                  <td className='px-3 py-3'>
                    <div className='flex gap-3 text-gray-400'>
                      <button
                        type='button'
                        title='Sửa'
                        onClick={() => setForm({ id: row.id, values: config.toForm(row) })}
                        className='hover:text-indigo-600'
                      >
                        <Pencil size={15} />
                      </button>
                      {row.is_active ? (
                        <button
                          type='button'
                          title='Xóa'
                          onClick={() => handleDelete(row)}
                          className='hover:text-red-500'
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <button
                          type='button'
                          title='Hiển thị lại'
                          onClick={() => handleRestore(row)}
                          className='hover:text-green-600'
                        >
                          <RotateCcw size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className='px-3 py-8 text-center text-gray-400'>
                    Chưa có {config.singular} nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export const AdminCategories = () => <CatalogPage kind='categories' />;
export const AdminBrands = () => <CatalogPage kind='brands' />;
