import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import productService from '../services/productService';
import { formatCurrency } from '../utils/formatCurrency';
//import HomeBlocks from '../components/HomeBlocks';
import { PAGINATION } from '../utils/constants';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: parseInt(searchParams.get('minPrice') || '0'),
    maxPrice: parseInt(searchParams.get('maxPrice') || '100000000'),
    page: parseInt(searchParams.get('page') || '1'),
    sortBy: searchParams.get('sortBy') || 'popular',
  });

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productService.getAll({
        search: filters.search,
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        page: filters.page,
        limit: PAGINATION.PRODUCTS_PER_PAGE,
        sort: filters.sortBy,
      });
      setProducts(response.data || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await productService.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);
    
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setSearchParams(params);
  };

  const handleSearch = (value) => {
    handleFilterChange('search', value);
  };

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8 text-secondary'>Danh Sách Sản Phẩm</h1>

      <div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
        {/* Sidebar Filters */}
        <div className='lg:col-span-1'>
          <div className='bg-white p-4 rounded-lg shadow space-y-6 border border-gray-100'>
            {/* Search */}
            <div>
              <label className='block text-sm font-semibold mb-2 text-secondary'>Tìm Kiếm</label>
              <input
                type='text'
                placeholder='Tìm sản phẩm...'
                value={filters.search}
                onChange={(e) => handleSearch(e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
              />
            </div>

            {/* Category */}
            <div>
              <label className='block text-sm font-semibold mb-2 text-secondary'>Danh Mục</label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
              >
                <option value=''>Tất Cả</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className='block text-sm font-semibold mb-2 text-secondary'>Giá (VND)</label>
              <div className='space-y-2'>
                <input
                  type='number'
                  placeholder='Từ'
                  value={filters.minPrice}
                  onChange={(e) =>
                    handleFilterChange('minPrice', parseInt(e.target.value) || 0)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary'
                />
                <input
                  type='number'
                  placeholder='Đến'
                  value={filters.maxPrice}
                  onChange={(e) =>
                    handleFilterChange('maxPrice', parseInt(e.target.value) || 100000000)
                  }
                  className='w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary'
                />
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className='block text-sm font-semibold mb-2 text-secondary'>Sắp Xếp</label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary'
              >
                <option value='popular'>Phổ Biến</option>
                <option value='price_asc'>Giá Thấp Đến Cao</option>
                <option value='price_desc'>Giá Cao Đến Thấp</option>
                <option value='newest'>Mới Nhất</option>
                <option value='rating'>Đánh Giá Cao</option>
              </select>
            </div>

            {/* Reset Button */}
            <button
              onClick={() => {
                setFilters({
                  search: '',
                  category: '',
                  minPrice: 0,
                  maxPrice: 100000000,
                  page: 1,
                  sortBy: 'popular',
                });
                setSearchParams({});
              }}
              className='w-full px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition font-semibold'
            >
              Đặt Lại Bộ Lọc
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div className='lg:col-span-3'>
          {loading ? (
            <div className='text-center py-12'>
              <p className='text-gray-500'>Đang tải sản phẩm...</p>
            </div>
          ) : products.length === 0 ? (
            <div className='text-center py-12'>
              <p className='text-gray-500 text-lg'>Không tìm thấy sản phẩm nào</p>
            </div>
          ) : (
            <>
             <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
                {products.map((product) => (
                  <Link
                    key={product.id}
                    to={`/products/${product.id}`}
                    className='bg-white rounded-lg shadow-card hover:shadow-card-hover transition overflow-hidden border border-gray-100'
                  >
                    <div className='aspect-square bg-gray-200 relative overflow-hidden'>
                      {product.images && product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className='w-full h-full object-cover hover:scale-110 transition duration-300'
                        />
                      ) : (
                        <div className='w-full h-full flex items-center justify-center text-gray-400'>
                          No Image
                        </div>
                      )}
                      {product.discount_price && (
                        <div className='absolute top-3 right-3 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold'>
                          -{Math.round(((product.price - product.discount_price) / product.price) * 100)}%
                        </div>
                      )}
                    </div>
                    <div className='p-4'>
                      <h3 className='font-semibold text-gray-800 line-clamp-2 mb-2'>
                        {product.name}
                      </h3>
                      <div className='flex items-center justify-between mb-2'>
                        <span className='text-primary font-bold text-lg'>
                          {formatCurrency(product.discount_price || product.price)}
                        </span>
                        {product.discount_price && (
                          <span className='text-gray-400 line-through text-sm'>
                            {formatCurrency(product.price)}
                          </span>
                        )}
                      </div>
                      {product.rating && (
                        <div className='flex items-center gap-2'>
                          <span className='text-yellow-500'>★</span>
                          <span className='text-sm text-gray-600'>
                            {product.rating} ({product.review_count || 0})
                          </span>
                        </div>
                      )}
                      {product.stock_quantity <= 0 && (
                        <div className='text-primary text-sm font-semibold mt-2'>
                          Hết Hàng
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
              {/* Pagination */}
              {totalPages > 1 && (
                <div className='flex justify-center items-center gap-2 mt-8'>
                  <button
                    onClick={() =>
                      handleFilterChange('page', Math.max(1, filters.page - 1))
                    }
                    disabled={filters.page === 1}
                    className='px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition'
                  >
                    ← Trước
                  </button>
                  
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i + 1}
                      onClick={() => handleFilterChange('page', i + 1)}
                      className={`px-4 py-2 rounded-lg transition ${
                        filters.page === i + 1
                          ? 'bg-primary text-white'
                          : 'border border-gray-300 hover:bg-gray-100'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      handleFilterChange('page', Math.min(totalPages, filters.page + 1))
                    }
                    disabled={filters.page === totalPages}
                    className='px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 transition'
                  >
                    Sau →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
