import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import ProductCard from '../product/ProductCard';

export function PromoBanner({ title, subtitle, tag, bg = 'bg-blue-700', className = 'h-24' }) {
  return (
    <Link
      to='/products'
      className={`flex items-center justify-between gap-4 overflow-hidden rounded-lg px-6 text-white ${bg} ${className}`}
    >
      <div>
        <div className='text-xl font-extrabold uppercase md:text-3xl'>{title}</div>
        {subtitle && <div className='text-xs md:text-sm'>{subtitle}</div>}
      </div>
      {tag && (
        <span className='rounded bg-flash px-3 py-1 text-right text-xs font-extrabold md:text-lg'>
          {tag}
        </span>
      )}
    </Link>
  );
}

export function ProductSection({ title, products, adminActions }) {
  if (!products.length) return null;

  return (
    <section className='rounded-lg bg-brand p-3'>
      <div className='mb-3 flex items-center justify-between text-white'>
        <h2 className='text-sm font-bold uppercase md:text-base'>{title}</h2>
        <Link to='/products' className='flex items-center text-xs hover:underline'>
          Xem tất cả <ChevronRight size={14} />
        </Link>
      </div>
      <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5'>
        {products.slice(0, 5).map((product) => (
          <ProductCard key={product.id} product={product} adminActions={adminActions} />
        ))}
      </div>
    </section>
  );
}
