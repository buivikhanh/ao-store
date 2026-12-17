import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export function ChangeChip({ change }) {
  if (change === null || change === undefined) return null;
  const positive = change >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
        positive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
      }`}
    >
      {Math.abs(change)}%
      <Icon size={12} />
    </span>
  );
}

export function StatCard({ icon: Icon, tone, label, value, change }) {
  return (
    <div className='rounded-xl bg-white p-5 shadow-sm'>
      <div className='flex items-center gap-3'>
        <span className={`flex h-10 w-10 items-center justify-center rounded-full ${tone}`}>
          <Icon size={18} />
        </span>
        <span className='text-xs text-gray-500'>{label}</span>
      </div>
      <p className='mt-3 text-2xl font-bold text-gray-900'>{value}</p>
      <div className='mt-3 min-h-[26px]'>
        <ChangeChip change={change} />
      </div>
    </div>
  );
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl bg-white p-5 shadow-sm ${className}`}>
      {(title || action) && (
        <div className='mb-4 flex items-center justify-between'>
          {title && <h2 className='font-semibold text-gray-800'>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatusChip({ active, activeText = 'Hoạt động', inactiveText = 'Đã khóa' }) {
  return (
    <span
      className={`rounded px-3 py-0.5 text-xs font-medium ${
        active ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
      }`}
    >
      {active ? activeText : inactiveText}
    </span>
  );
}

export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  return (
    <div className='mt-4 flex items-center justify-between text-sm text-gray-500'>
      <span>
        Trang {pagination.page}/{pagination.totalPages} - {pagination.total} bản ghi
      </span>
      <div className='flex gap-2'>
        <button
          type='button'
          disabled={pagination.page <= 1}
          onClick={() => onPage(pagination.page - 1)}
          className='rounded border border-gray-200 px-3 py-1 hover:bg-gray-50 disabled:opacity-40'
        >
          Trước
        </button>
        <button
          type='button'
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPage(pagination.page + 1)}
          className='rounded border border-gray-200 px-3 py-1 hover:bg-gray-50 disabled:opacity-40'
        >
          Sau
        </button>
      </div>
    </div>
  );
}

export function PageHeader({ crumb, title, children }) {
  return (
    <div className='mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-5 shadow-sm'>
      <div>
        <p className='text-xs text-gray-500'>
          Quản trị <span className='mx-1'>&gt;</span> {crumb}
        </p>
        <h1 className='mt-1 text-xl font-bold text-gray-900'>{title}</h1>
      </div>
      <div className='flex items-center gap-3'>{children}</div>
    </div>
  );
}
