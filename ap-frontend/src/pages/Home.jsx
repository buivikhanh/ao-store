import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ChevronRight, Plus } from 'lucide-react';
import productService from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import ProductFormModal from '../components/admin/ProductFormModal';
import { mapProduct } from '../utils/productMapper';
import {
  homeSections,
  flashSaleTabs,
  heroCategories,
  hotDeals,
  featuredCategories,
  techNews,
} from '../utils/sampleData';
import { HeroSlider } from '../components/sliders';
import FlashSale from '../components/home/FlashSale';
import { PromoBanner, ProductSection } from '../components/home/HomeBlocks';
import ProductImage from '../components/product/ProductImage';

const SECTION_SIZE = 5;

// Spread API products over the home sections; each section gets its own window of products.
function distribute(products, sections) {
  return sections.map((section, index) => {
    const start = (index * SECTION_SIZE) % products.length;
    const window = Array.from(
      { length: Math.min(SECTION_SIZE, products.length) },
      (_, i) => products[(start + i) % products.length]
    );
    return { ...section, products: window };
  });
}

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [apiProducts, setApiProducts] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState(undefined);
  const [notice, setNotice] = useState({ text: '', ok: true });

  useEffect(() => {
    let cancelled = false;
    productService
      .getAll({ limit: 50 })
      .then((response) => {
        if (!cancelled) setApiProducts((response.data || []).map(mapProduct));
      })
      .catch((error) => console.error('Error fetching products:', error));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Admin-only product management; the form needs the full record, not the card's summary
  const adminActions = isAdmin
    ? {
        onEdit: async (product) => {
          try {
            const response = await productService.getById(product.id);
            setEditing(response.data);
          } catch (error) {
            setNotice({ text: getErrorMessage(error), ok: false });
          }
        },
        onDelete: async (product) => {
          if (!window.confirm(`Xóa "${product.name}"? Sản phẩm sẽ bị ẩn khỏi cửa hàng.`)) return;
          try {
            await productService.delete(product.id);
            setNotice({ text: 'Đã xóa sản phẩm', ok: true });
            setReloadKey((key) => key + 1);
          } catch (error) {
            setNotice({ text: getErrorMessage(error), ok: false });
          }
        },
      }
    : undefined;

  const sections = apiProducts.length ? distribute(apiProducts, homeSections) : homeSections;
  const flashTabs = apiProducts.length
    ? flashSaleTabs.map((tab, index) => ({
        ...tab,
        products: sections[index % sections.length].products,
      }))
    : flashSaleTabs;

  const renderSection = (section) => (
    <div key={section.key} className='space-y-3'>
      {section.banner && <PromoBanner {...section.banner} />}
      <ProductSection
        title={section.title}
        products={section.products}
        adminActions={adminActions}
      />
    </div>
  );

  const buildPcIndex = sections.findIndex((section) => section.key === 'pc');

  return (
    <div className='mx-auto w-full max-w-[1200px] space-y-5 px-4 py-4'>
      {isAdmin && (
        <section className='flex flex-wrap items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3'>
          <p className='text-sm text-blue-900'>
            <strong>Chế độ quản trị:</strong> dùng nút bút/thùng rác trên thẻ sản phẩm để sửa hoặc
            xóa.
          </p>
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={() => setEditing(null)}
              className='flex items-center gap-1 rounded bg-brand px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-dark'
            >
              <Plus size={14} /> Thêm sản phẩm
            </button>
            <Link
              to='/admin/products'
              className='rounded border border-brand px-3 py-1.5 text-sm font-semibold text-brand hover:bg-white'
            >
              Quản lý sản phẩm
            </Link>
          </div>
        </section>
      )}
      {notice.text && (
        <div
          className={`rounded-lg p-3 text-sm ${notice.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
        >
          {notice.text}
        </div>
      )}
      {editing !== undefined && (
        <ProductFormModal
          product={editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setNotice({ text: editing ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm', ok: true });
            setEditing(undefined);
            setReloadKey((key) => key + 1);
          }}
        />
      )}

      <section className='grid gap-3 lg:grid-cols-[210px_1fr_220px]'>
        <nav className='hidden rounded-lg bg-white py-2 lg:block'>
          {heroCategories.map((category) => (
            <Link
              key={category}
              to='/products'
              className='flex items-center justify-between px-4 py-2 text-[13px] text-gray-700 hover:bg-brand-light hover:text-brand'
            >
              {category}
              <ChevronRight size={14} className='text-gray-400' />
            </Link>
          ))}
        </nav>

        <HeroSlider />

        <div className='hidden grid-rows-2 gap-3 lg:grid'>
          <PromoBanner
            title='Ưu đãi 1 triệu'
            subtitle='Voucher mua laptop'
            bg='bg-blue-700'
            className='h-full flex-col items-start justify-center'
          />
          <PromoBanner
            title='Quà tặng'
            subtitle='Hấp dẫn mỗi ngày'
            bg='bg-orange-600'
            className='h-full flex-col items-start justify-center'
          />
        </div>
      </section>

      <section className='grid grid-cols-2 gap-3 md:grid-cols-4'>
        <PromoBanner title='Acer Day' subtitle='Giảm đến 5%' bg='bg-emerald-700' className='h-20' />
        <PromoBanner
          title='Màn hình'
          subtitle='Giảm đến 1.2 triệu'
          bg='bg-cyan-700'
          className='h-20'
        />
        <PromoBanner
          title='Gaming Gear'
          subtitle='Quà tặng đến 400K'
          bg='bg-red-600'
          className='h-20'
        />
        <PromoBanner
          title='Linh kiện PC'
          subtitle='Giá chỉ từ 89K'
          bg='bg-slate-700'
          className='h-20'
        />
      </section>

      <section>
        <h2 className='mb-3 text-sm font-bold uppercase text-gray-800'>Ưu đãi hot</h2>
        <div className='grid grid-cols-4 gap-2 md:grid-cols-8'>
          {hotDeals.map((deal) => (
            <Link
              key={deal.label}
              to='/products'
              className='flex flex-col items-center gap-2 rounded-lg bg-white p-3 text-center text-[11px] leading-4 text-gray-700 hover:shadow-md'
            >
              <span className='flex h-10 w-10 items-center justify-center rounded-lg bg-flash text-lg font-bold text-white'>
                {deal.icon}
              </span>
              {deal.label}
            </Link>
          ))}
        </div>
      </section>

      <PromoBanner
        title='12.12 Nhận quà ưu đãi'
        subtitle='Giảm thêm đến 1.212 triệu'
        tag='Săn ngay'
        bg='bg-blue-800'
        className='h-20 md:h-24'
      />

      <FlashSale tabs={flashTabs} adminActions={adminActions} />

      <section>
        <h2 className='mb-3 text-sm font-bold uppercase text-gray-800'>Danh mục nổi bật</h2>
        <div className='grid grid-cols-5 gap-2 md:grid-cols-10'>
          {featuredCategories.map((category) => (
            <Link
              key={category.label}
              to='/products'
              className='flex flex-col items-center gap-1 rounded-lg bg-white p-3 text-center text-[11px] text-gray-700 hover:shadow-md'
            >
              <span className='text-2xl'>{category.icon}</span>
              {category.label}
            </Link>
          ))}
        </div>
      </section>

      {sections.slice(0, buildPcIndex).map(renderSection)}

      <section className='grid gap-3 md:grid-cols-2'>
        <PromoBanner
          title='Build PC'
          subtitle='Chọn cấu hình theo nhu cầu'
          tag='Giảm ngay 3 triệu'
          bg='bg-blue-700'
        />
        <PromoBanner
          title='PC Văn phòng'
          subtitle='Cấu hình tối ưu chi phí'
          tag='Từ 7.490 triệu'
          bg='bg-indigo-700'
        />
      </section>

      {sections.slice(buildPcIndex).map(renderSection)}

      <section>
        <h2 className='mb-3 text-sm font-bold uppercase text-gray-800'>Tin công nghệ</h2>
        <div className='grid grid-cols-2 gap-3 md:grid-cols-4'>
          {techNews.map((news) => (
            <a
              key={news.id}
              href='#'
              className='overflow-hidden rounded-lg bg-white hover:shadow-md'
            >
              <ProductImage
                src={news.image}
                alt={news.title}
                className='h-32 w-full object-cover'
              />
              <p className='line-clamp-2 p-3 text-[13px] font-medium text-gray-800'>{news.title}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
