import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    id: 1,
    title: 'AP STORE DEAL CHỐT SỚM',
    subtitle: 'Ưu đãi 3 tầng - giảm đến 1.5 triệu',
    tag: 'Giảm đến 200K',
    bg: 'bg-blue-800',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&h=420&fit=crop',
  },
  {
    id: 2,
    title: 'LAPTOP GAMING',
    subtitle: 'Tặng bộ quà gaming gear đến 3 triệu',
    tag: 'Trả góp 0%',
    bg: 'bg-indigo-800',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=900&h=420&fit=crop',
  },
  {
    id: 3,
    title: 'MACBOOK CHÍNH HÃNG',
    subtitle: 'Mạnh tuyệt vời, giá thật ngời',
    tag: 'Đặt trước ngay',
    bg: 'bg-slate-800',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&h=420&fit=crop',
  },
];

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(() => setCurrent((prev) => (prev + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const go = (offset) => setCurrent((prev) => (prev + offset + SLIDES.length) % SLIDES.length);

  return (
    <div
      className='relative h-56 overflow-hidden rounded-lg md:h-[340px]'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ${slide.bg} ${
            index === current ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.title}
            loading={index === 0 ? 'eager' : 'lazy'}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className='h-full w-full object-cover opacity-40'
          />
          <div className='absolute inset-0 flex flex-col justify-center px-8 text-white md:px-12'>
            <span className='mb-3 w-fit rounded bg-flash px-3 py-1 text-xs font-bold'>
              {slide.tag}
            </span>
            <h2 className='text-2xl font-extrabold md:text-4xl'>{slide.title}</h2>
            <p className='mt-2 max-w-md text-sm md:text-lg'>{slide.subtitle}</p>
          </div>
        </div>
      ))}

      <button
        type='button'
        onClick={() => go(-1)}
        aria-label='Slide trước'
        className='absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-1.5 hover:bg-white'
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type='button'
        onClick={() => go(1)}
        aria-label='Slide sau'
        className='absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/70 p-1.5 hover:bg-white'
      >
        <ChevronRight size={20} />
      </button>

      <div className='absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2'>
        {SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type='button'
            onClick={() => setCurrent(index)}
            aria-label={`Chuyển tới slide ${index + 1}`}
            className={`h-2 rounded-full transition-all ${
              index === current ? 'w-6 bg-white' : 'w-2 bg-white/50'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default HeroSlider;
