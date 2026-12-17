import { Phone, MessageCircle } from 'lucide-react';

export default function FloatingContact() {
  return (
    <div className='fixed bottom-24 right-3 z-30 hidden flex-col items-center gap-3 lg:flex'>
      <a
        href='tel:18006867'
        className='flex flex-col items-center text-[10px] font-bold text-red-600'
      >
        <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white shadow-md'>
          <Phone size={18} />
        </span>
        1800 6867
      </a>
      <a href='#' className='flex flex-col items-center text-[10px] font-semibold text-gray-600'>
        <span className='flex h-10 w-10 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white shadow-md'>
          Zalo
        </span>
        Chat Zalo
      </a>
      <a href='#' className='flex flex-col items-center text-[10px] font-semibold text-gray-600'>
        <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand-dark text-white shadow-md'>
          <MessageCircle size={18} />
        </span>
        Tư vấn
      </a>
    </div>
  );
}
