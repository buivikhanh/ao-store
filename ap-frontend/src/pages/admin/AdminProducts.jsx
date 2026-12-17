import { useState, useEffect, useCallback } from 'react';
import { Pencil, Trash2, RotateCcw, Plus, ImageOff } from 'lucide-react';
import productService from '../../services/productService';
import { getErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatCurrency';
import { Card, PageHeader, Pagination, StatusChip } from '../../components/admin/AdminUi';
import ProductFormModal from '../../components/admin/ProductFormModal';

const fieldClass =
  'rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-indigo-400';

export default function AdminProducts() {
  const [filters, setFilters] = useState({ search: '', category: '', status: 'all', page: 1 });
  const [result, setResult] = useState({ data: [], pagination: null });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', ok: true });
  const [editing, setEditing] = useState(undefined);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productService.getAll({ ...filters, limit: 10, sort: 'newest' });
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

  useEffect(() => {
    productService
      .getCategories()
      .then((response) => setCategories(response.data || []))
      .catch(() => setCategories([]));
  }, []);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  const act = async (action, successText) => {
    setMessage({ text: '', ok: true });
    try {
      await action();
      setMessage({ text: successText, ok: true });
      await load();
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    }
  };

  const handleDelete = (product) => {
    if (
      !window.confirm(
        `Xóa "${product.name}"? Sản phẩm sẽ bị ẩn khỏi cửa hàng nhưng vẫn giữ trong lịch sử đơn hàng.`
      )
    )
      return;
    act(() => productService.delete(product.id), 'Đã xóa sản phẩm');
  };

  const handleRestore = (product) =>
    act(() => productService.update(product.id, { isActive: true }), 'Đã hiển thị lại sản phẩm');

  return (
    <div>
      <PageHeader crumb='Sản phẩm' title='Quản lý sản phẩm'>
        <button
          type='button'
          onClick={() => setEditing(null)}
          className='flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
        >
          <Plus size={14} /> Thêm sản phẩm
        </button>
      </PageHeader>

      {message.text && (
        <div
          className={`mb-6 rounded-lg p-4 text-sm ${message.ok ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}
        >
          {message.text}
        </div>
      )}

      <Card>
        <div className='mb-4 flex flex-wrap gap-3'>
          <input
            value={filters.search}
            onChange={(e) => setFilter('search', e.target.value)}
            placeholder='Tìm theo tên hoặc SKU...'
            className={`${fieldClass} w-64`}
          />
          <select
            value={filters.category}
            onChange={(e) => setFilter('category', e.target.value)}
            aria-label='Danh mục'
            className={fieldClass}
          >
            <option value=''>Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilter('status', e.target.value)}
            aria-label='Trạng thái'
            className={fieldClass}
          >
            <option value='all'>Mọi trạng thái</option>
            <option value='active'>Đang hiển thị</option>
            <option value='inactive'>Đã ẩn</option>
          </select>
        </div>

        <div className={`overflow-x-auto ${loading ? 'opacity-60' : ''}`}>
          <table className='w-full text-left text-sm'>
            <thead className='text-xs text-gray-700'>
              <tr>
                {['Ảnh', 'Sản phẩm', 'Danh mục', 'Giá', 'Tồn kho', 'Trạng thái', 'Thao tác'].map(
                  (head) => (
                    <th key={head} className='px-3 py-3 font-semibold'>
                      {head}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {result.data.map((product) => (
                <tr key={product.id} className='border-t border-gray-100'>
                  <td className='px-3 py-3'>
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt=''
                        loading='lazy'
                        className='h-10 w-10 rounded object-cover'
                      />
                    ) : (
                      <span className='flex h-10 w-10 items-center justify-center rounded bg-gray-100 text-gray-300'>
                        <ImageOff size={16} />
                      </span>
                    )}
                  </td>
                  <td className='max-w-xs px-3 py-3'>
                    <p className='truncate font-medium text-gray-700' title={product.name}>
                      {product.name}
                    </p>
                    <p className='text-xs text-gray-400'>{product.sku}</p>
                  </td>
                  <td className='px-3 py-3 text-gray-500'>{product.category_name}</td>
                  <td className='px-3 py-3 text-gray-700'>
                    {formatCurrency(product.discount_price ?? product.price)}
                    {product.discount_price && (
                      <span className='block text-xs text-gray-400 line-through'>
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </td>
                  <td
                    className={`px-3 py-3 ${product.stock_quantity === 0 ? 'text-red-500' : 'text-gray-500'}`}
                  >
                    {product.stock_quantity}
                  </td>
                  <td className='px-3 py-3'>
                    <StatusChip
                      active={product.is_active}
                      activeText='Hiển thị'
                      inactiveText='Đã ẩn'
                    />
                  </td>
                  <td className='px-3 py-3'>
                    <div className='flex gap-3 text-gray-400'>
                      <button
                        type='button'
                        title='Sửa'
                        onClick={() => setEditing(product)}
                        className='hover:text-indigo-600'
                      >
                        <Pencil size={15} />
                      </button>
                      {product.is_active ? (
                        <button
                          type='button'
                          title='Xóa'
                          onClick={() => handleDelete(product)}
                          className='hover:text-red-500'
                        >
                          <Trash2 size={15} />
                        </button>
                      ) : (
                        <button
                          type='button'
                          title='Hiển thị lại'
                          onClick={() => handleRestore(product)}
                          className='hover:text-green-600'
                        >
                          <RotateCcw size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && result.data.length === 0 && (
                <tr>
                  <td colSpan={7} className='px-3 py-8 text-center text-gray-400'>
                    Không có sản phẩm nào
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

      {editing !== undefined && (
        <ProductFormModal
          product={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setMessage({ text: editing ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm', ok: true });
            setEditing(undefined);
            load();
          }}
        />
      )}
    </div>
  );
}
