import { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

export function ProductImageSlider({ images = [] }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  if (!images || images.length === 0) {
    return (
      <div className='w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center'>
        <p className='text-gray-500'>Không có hình ảnh</p>
      </div>
    );
  }

  const currentImage = images[currentImageIndex];

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className='space-y-4'>
      {/* Main Image */}
      <div
        className={`relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden group ${
          isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
        }`}
        onClick={() => setIsZoomed(!isZoomed)}
      >
        <img
          src={currentImage}
          alt='Product'
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
          className={`w-full h-full object-contain transition-transform duration-300 ${
            isZoomed ? 'scale-150' : 'scale-100'
          }`}
          loading='lazy'
        />

        {/* Zoom Icon */}
        <div className='absolute top-4 right-4 p-2 bg-white/80 rounded-lg opacity-0 group-hover:opacity-100 transition'>
          <ZoomIn size={20} className='text-gray-900' />
        </div>

        {/* Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className='absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-white/50 hover:bg-white rounded-full transition'
              aria-label='Previous image'
            >
              <ChevronLeft size={20} className='text-gray-900' />
            </button>
            <button
              onClick={nextImage}
              className='absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/50 hover:bg-white rounded-full transition'
              aria-label='Next image'
            >
              <ChevronRight size={20} className='text-gray-900' />
            </button>
          </>
        )}

        {/* Image Counter */}
        <div className='absolute bottom-4 right-4 px-3 py-1 bg-black/50 text-white text-sm rounded-full'>
          {currentImageIndex + 1} / {images.length}
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className='flex gap-2 overflow-x-auto pb-2'>
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => goToImage(index)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                index === currentImageIndex
                  ? 'border-blue-600'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                className='w-full h-full object-cover'
                loading='lazy'
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductImageSlider;
