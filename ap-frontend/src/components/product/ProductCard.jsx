import { Link } from 'react-router-dom';
import { Heart, Pencil, Trash2 } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { formatCurrency } from '../../utils/formatCurrency';
import ProductImage from './ProductImage';

// `adminActions` ({ onEdit, onDelete }) adds management buttons for admins; demo products have no database record
export default function ProductCard({ product, adminActions }) {
  const { addItem } = useCart();
  const canManage = adminActions && Number.isInteger(product.id);

  return (
    <div className='relative flex h-full flex-col rounded-lg border border-gray-200 bg-white p-3 transition hover:shadow-md'>
      {product.discount > 0 && (
        <span className='absolute left-0 top-3 z-10 rounded-r bg-flash px-2 py-0.5 text-xs font-bold text-white'>
          Giảm {product.discount}%
        </span>
      )}
      {canManage ? (
        <div className='absolute right-2 top-2 z-10 flex gap-1'>
          <button
            type='button'
            aria-label={`Sửa ${product.name}`}
            title='Sửa sản phẩm'
            onClick={() => adminActions.onEdit(product)}
            className='rounded bg-white p-1 text-blue-600 shadow hover:bg-blue-50'
          >
            <Pencil size={14} />
          </button>
          <button
            type='button'
            aria-label={`Xóa ${product.name}`}
            title='Xóa sản phẩm'
            onClick={() => adminActions.onDelete(product)}
            className='rounded bg-white p-1 text-red-600 shadow hover:bg-red-50'
          >
            <Trash2 size={14} />
          </button>
        </div>
      ) : (
        <button
          type='button'
          aria-label='Yêu thích'
          className='absolute right-2 top-2 z-10 text-gray-300 hover:text-red-500'
        >
          <Heart size={18} />
        </button>
      )}

      <Link to={`/products/${product.id}`} className='block'>
        <ProductImage
          src={product.image}
          alt={product.name}
          className='mx-auto h-36 w-full object-contain'
        />
      </Link>

      <div className='mt-2 flex flex-1 flex-col'>
        {product.brand && (
          <span className='text-[11px] font-semibold uppercase text-gray-500'>{product.brand}</span>
        )}
        <Link
          to={`/products/${product.id}`}
          className='mt-1 line-clamp-2 min-h-[2.5rem] text-[13px] font-medium leading-5 text-gray-800 hover:text-brand'
          title={product.name}
        >
          {product.name}
        </Link>

        <div className='mt-2'>
          <div className='text-base font-bold text-brand'>{formatCurrency(product.price)}</div>
          {product.originalPrice ? (
            <div className='text-xs text-gray-400'>
              <span className='line-through'>{formatCurrency(product.originalPrice)}</span>
              <span className='ml-1 text-red-500'>-{product.discount}%</span>
            </div>
          ) : (
            <div className='h-4' />
          )}
        </div>

        <button
          type='button'
          onClick={() => addItem(product, 1)}
          disabled={product.stock <= 0}
          className='mt-3 w-full rounded border border-brand py-1.5 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400 disabled:hover:bg-transparent'
        >
          {product.stock > 0 ? 'Thêm vào giỏ' : 'Hết hàng'}
        </button>
      </div>
    </div>
  );
}
