import { useEffect, useState } from 'react';
import ProductCard from '../product/ProductCard';

function useCountdownToMidnight() {
  const calc = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    return Math.max(0, Math.floor((end - now) / 1000));
  };
  const [seconds, setSeconds] = useState(calc);

  useEffect(() => {
    const timer = setInterval(() => setSeconds(calc()), 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (value) => String(value).padStart(2, '0');
  return {
    hours: pad(Math.floor(seconds / 3600)),
    minutes: pad(Math.floor((seconds % 3600) / 60)),
    secs: pad(seconds % 60),
  };
}

export default function FlashSale({ tabs, adminActions }) {
  const [activeKey, setActiveKey] = useState(tabs[0]?.key);
  const { hours, minutes, secs } = useCountdownToMidnight();
  const active = tabs.find((tab) => tab.key === activeKey) || tabs[0];

  if (!active) return null;

  return (
    <section className='overflow-hidden rounded-lg bg-white'>
      <div className='flex gap-1 overflow-x-auto border-b border-gray-200 scrollbar-hide'>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type='button'
            onClick={() => setActiveKey(tab.key)}
            className={`whitespace-nowrap px-5 py-3 text-sm font-semibold ${
              tab.key === active.key
                ? 'border-b-2 border-brand text-brand'
                : 'text-gray-500 hover:text-brand'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className='grid gap-3 p-3 lg:grid-cols-[120px_1fr]'>
        <div className='flex flex-row items-center justify-center gap-2 rounded-lg bg-brand-light p-3 lg:flex-col'>
          <span className='text-xs font-bold uppercase text-brand'>Kết thúc sau</span>
          <div className='flex gap-1 lg:flex-col'>
            {[hours, minutes, secs].map((value, index) => (
              <span
                key={index}
                className='w-10 rounded bg-gray-900 py-1 text-center text-sm font-bold text-white'
              >
                {value}
              </span>
            ))}
          </div>
        </div>
        <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5'>
          {active.products.slice(0, 5).map((product) => (
            <ProductCard key={product.id} product={product} adminActions={adminActions} />
          ))}
        </div>
      </div>
    </section>
  );
}
