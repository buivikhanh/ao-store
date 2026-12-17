export function PrivacyBadge({ title = 'Bảo vệ bằng mã hóa AES-256' }) {
  return (
    <div className='flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded border border-green-200'>
      <svg className='w-5 h-5' fill='currentColor' viewBox='0 0 20 20'>
        <path
          fillRule='evenodd'
          d='M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z'
          clipRule='evenodd'
        />
      </svg>
      <span className='font-semibold'>🔒 {title}</span>
    </div>
  );
}

export default PrivacyBadge;
