import { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export function FeaturedProductsSlider({ products = [] }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [hoveredProduct, setHoveredProduct] = useState(null);

  if (!products || products.length === 0) {
    return (
      <div className='w-full h-80 bg-gray-100 rounded-lg flex items-center justify-center'>
        <p className='text-gray-500'>Không có sản phẩm nổi bật</p>
      </div>
    );
  }

  const itemsPerSlide = {
    mobile: 1,
    tablet: 2,
    desktop: 4,
  };

  const getItemsToShow = () => {
    if (typeof window === 'undefined') return itemsPerSlide.mobile;
    const width = window.innerWidth;
    if (width < 768) return itemsPerSlide.mobile;
    if (width < 1024) return itemsPerSlide.tablet;
    return itemsPerSlide.desktop;
  };

  const itemsToShow = getItemsToShow();
  const totalSlides = Math.ceil(products.length / itemsToShow);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const startIndex = currentSlide * itemsToShow;
  const displayedProducts = products.slice(
    startIndex,
    startIndex + itemsToShow
  );

  return (
    <div className='space-y-6'>
      {/* Container */}
      <div className='relative'>
        {/* Products Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {displayedProducts.map((product) => (
            <div
              key={product.id}
              className='bg-white rounded-lg shadow-card hover:shadow-card-hover transition overflow-hidden border border-gray-100'
              onMouseEnter={() => setHoveredProduct(product.id)}
              onMouseLeave={() => setHoveredProduct(null)}
            >
              {/* Image */}
              <div className='relative w-full h-48 bg-gray-100 overflow-hidden'>
                <img
                  src={product.image || 'https://via.placeholder.com/300x200'}
                  alt={product.name}
                  className='w-full h-full object-cover transition-transform duration-300 group-hover:scale-105'
                  loading='lazy'
                />

                {/* Discount Badge */}
                {product.discount && (
                  <div className='absolute top-3 right-3 px-3 py-1 bg-primary text-white text-sm font-bold rounded-full'>
                    -{product.discount}%
                  </div>
                )}

                {/* Hover Actions */}
                {hoveredProduct === product.id && (
                  <div className='absolute inset-0 bg-black/50 flex items-center justify-center gap-3'>
                    <button
                      className='p-2 bg-white rounded-full hover:bg-gray-100 transition'
                      aria-label='Add to wishlist'
                    >
                      <Heart
                        size={20}
                        className='text-primary fill-current'
                      />
                    </button>
                    <button className='px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition flex items-center gap-2'>
                      <ShoppingCart size={18} />
                      Thêm Giỏ
                    </button>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className='p-3'>
                <h3 className='text-sm font-semibold text-gray-900 truncate'>
                  {product.name}
                </h3>

                {/* Rating */}
                {product.rating && (
                  <div className='flex items-center gap-1 my-1'>
                    <span className='text-yellow-400'>★</span>
                    <span className='text-xs text-gray-600'>
                      {product.rating} ({product.reviews || 0} đánh giá)
                    </span>
                  </div>
                )}

                {/* Price */}
                <div className='flex items-center gap-2'>
                  <span className='text-sm font-bold text-primary'>
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className='text-xs text-gray-500 line-through'>
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>

                {/* Stock Status */}
                <div className='mt-2 text-xs'>
                  {product.stock > 0 ? (
                    <span className='text-green-600 font-semibold'>
                      Còn {product.stock} sản phẩm
                    </span>
                  ) : (
                    <span className='text-primary font-semibold'>Hết hàng</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        {totalSlides > 1 && (
          <>
            <button
              onClick={prevSlide}
              className='absolute -left-6 top-24 p-2 bg-primary hover:bg-primary-dark text-white rounded-full transition hidden lg:block'
              aria-label='Previous slide'
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={nextSlide}
              className='absolute -right-6 top-24 p-2 bg-primary hover:bg-primary-dark text-white rounded-full transition hidden lg:block'
              aria-label='Next slide'
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
      </div>

      {/* Dots Navigation */}
      {totalSlides > 1 && (
        <div className='flex justify-center gap-2'>
          {Array.from({ length: totalSlides }).map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-2 h-2 rounded-full transition ${
                index === currentSlide
                  ? 'bg-primary w-8'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default FeaturedProductsSlider;
