import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import productService from '../../services/productService';
import { getErrorMessage } from '../../services/api';

const inputClass =
  'w-full rounded border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-600';

const toForm = (product) => ({
  sku: product?.sku || '',
  name: product?.name || '',
  categoryId: product?.category_id ? String(product.category_id) : '',
  brandId: product?.brand_id ? String(product.brand_id) : '',
  price: product?.price ?? '',
  discountPrice: product?.discount_price ?? '',
  stockQuantity: product?.stock_quantity ?? 0,
  warrantyMonths: product?.warranty_months ?? 12,
  description: product?.description || '',
  images: (product?.images || []).join('\n'),
  specifications: Object.entries(product?.specifications || {})
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n'),
  isActive: product ? Boolean(product.is_active) : true,
});

function parseSpecifications(text) {
  const specs = {};
  for (const line of text
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)) {
    const separator = line.indexOf(':');
    if (separator < 1) throw new Error(`Thông số "${line}" phải có dạng "Tên: Giá trị"`);
    specs[line.slice(0, separator).trim()] = line.slice(separator + 1).trim();
  }
  return specs;
}

function parseImages(text) {
  const urls = text
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
  for (const url of urls) {
    try {
      new URL(url);
    } catch {
      throw new Error(`Đường dẫn ảnh không hợp lệ: ${url}`);
    }
  }
  return urls;
}

// Shared by the storefront (admin controls) and the admin products page
export default function ProductFormModal({ product = null, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(product));
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([productService.getCategories(), productService.getBrands()])
      .then(([categoryResponse, brandResponse]) => {
        setCategories(categoryResponse.data || []);
        setBrands(brandResponse.data || []);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));
  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setField(name, e.target.value),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const price = Number(form.price);
    const discountPrice = form.discountPrice === '' ? null : Number(form.discountPrice);
    if (!form.categoryId) return setError('Vui lòng chọn danh mục');
    if (!(price > 0)) return setError('Giá bán phải lớn hơn 0');
    if (discountPrice !== null && !(discountPrice > 0 && discountPrice < price)) {
      return setError('Giá khuyến mãi phải lớn hơn 0 và nhỏ hơn giá bán');
    }

    let images;
    let specifications;
    try {
      images = parseImages(form.images);
      specifications = parseSpecifications(form.specifications);
    } catch (parseError) {
      return setError(parseError.message);
    }

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description,
      price,
      discountPrice,
      categoryId: Number(form.categoryId),
      brandId: form.brandId ? Number(form.brandId) : null,
      stockQuantity: Number(form.stockQuantity) || 0,
      warrantyMonths: Number(form.warrantyMonths) || 0,
      images,
      specifications,
      isActive: form.isActive,
    };

    setSaving(true);
    try {
      const response = product
        ? await productService.update(product.id, payload)
        : await productService.create(payload);
      onSaved?.(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể lưu sản phẩm'));
    } finally {
      setSaving(false);
    }
    return undefined;
  };

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4'>
      <form
        onSubmit={handleSubmit}
        className='my-8 w-full max-w-2xl rounded-lg bg-white shadow-xl'
        aria-label={product ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
      >
        <div className='flex items-center justify-between border-b border-gray-200 px-6 py-4'>
          <h2 className='text-lg font-bold'>{product ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
          <button
            type='button'
            onClick={onClose}
            aria-label='Đóng'
            className='text-gray-500 hover:text-gray-800'
          >
            <X size={20} />
          </button>
        </div>

        <div className='grid gap-4 p-6 md:grid-cols-2'>
          {error && (
            <div className='rounded bg-red-100 p-3 text-sm text-red-800 md:col-span-2'>{error}</div>
          )}

          <label className='text-sm font-semibold'>
            Mã SKU *
            <input
              {...bind('sku')}
              required
              maxLength={100}
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>
          <label className='text-sm font-semibold'>
            Tên sản phẩm *
            <input
              {...bind('name')}
              required
              maxLength={255}
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>

          <label className='text-sm font-semibold'>
            Danh mục *
            <select {...bind('categoryId')} required className={`${inputClass} mt-1 font-normal`}>
              <option value=''>-- Chọn danh mục --</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className='text-sm font-semibold'>
            Thương hiệu
            <select {...bind('brandId')} className={`${inputClass} mt-1 font-normal`}>
              <option value=''>-- Không có --</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>

          <label className='text-sm font-semibold'>
            Giá bán (VND) *
            <input
              {...bind('price')}
              type='number'
              min='1'
              required
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>
          <label className='text-sm font-semibold'>
            Giá khuyến mãi (VND)
            <input
              {...bind('discountPrice')}
              type='number'
              min='1'
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>

          <label className='text-sm font-semibold'>
            Tồn kho
            <input
              {...bind('stockQuantity')}
              type='number'
              min='0'
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>
          <label className='text-sm font-semibold'>
            Bảo hành (tháng)
            <input
              {...bind('warrantyMonths')}
              type='number'
              min='0'
              max='120'
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>

          <label className='text-sm font-semibold md:col-span-2'>
            Mô tả
            <textarea
              {...bind('description')}
              rows={3}
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>
          <label className='text-sm font-semibold md:col-span-2'>
            Ảnh (mỗi dòng một đường dẫn)
            <textarea
              {...bind('images')}
              rows={3}
              placeholder='https://...'
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>
          <label className='text-sm font-semibold md:col-span-2'>
            Thông số kỹ thuật (mỗi dòng dạng Tên: Giá trị)
            <textarea
              {...bind('specifications')}
              rows={4}
              placeholder={'CPU: Ryzen 7\nRAM: 16GB'}
              className={`${inputClass} mt-1 font-normal`}
            />
          </label>

          <label className='flex items-center gap-2 text-sm md:col-span-2'>
            <input
              type='checkbox'
              checked={form.isActive}
              onChange={(e) => setField('isActive', e.target.checked)}
            />
            Hiển thị trên cửa hàng
          </label>
        </div>

        <div className='flex justify-end gap-3 border-t border-gray-200 px-6 py-4'>
          <button
            type='button'
            onClick={onClose}
            className='rounded border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-100'
          >
            Hủy
          </button>
          <button
            type='submit'
            disabled={saving}
            className='rounded bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50'
          >
            {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}
