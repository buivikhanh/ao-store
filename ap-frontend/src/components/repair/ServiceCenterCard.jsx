const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export default function ServiceCenterCard({ center, isSelected = false, onSelect }) {
  const rating = Number(center.rating) || 0;
  const todayHours = center.opening_hours?.[DAYS[new Date().getDay()]];

  return (
    <div
      className={`p-4 border rounded-lg ${isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200'}`}
    >
      <div className='flex justify-between items-start mb-3 gap-3'>
        <div>
          <h3 className='font-semibold text-lg'>{center.name}</h3>
          <p className='text-sm text-gray-600'>
            {center.address}, {center.city}
          </p>
        </div>
        {center.distance_km !== undefined && (
          <span className='text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded whitespace-nowrap'>
            {center.distance_km} km
          </span>
        )}
      </div>

      <div className='grid grid-cols-2 gap-2 mb-3 text-sm'>
        <div>
          <p className='text-gray-500'>Đánh giá</p>
          <p className='font-semibold'>
            ★ {rating.toFixed(1)}/5 ({center.review_count || 0} đánh giá)
          </p>
        </div>
        <div>
          <p className='text-gray-500'>Giờ làm việc hôm nay</p>
          <p className='font-semibold'>
            {todayHours === 'closed' ? 'Đóng cửa' : todayHours || 'Chưa cập nhật'}
          </p>
        </div>
      </div>

      <div className='mb-3'>
        <p className='text-xs text-gray-500 mb-1'>Liên hệ</p>
        <p className='text-sm'>{center.phone}</p>
      </div>

      {onSelect && (
        <button
          type='button'
          onClick={() => onSelect(center.id)}
          className={`w-full py-2 rounded-lg font-semibold ${
            isSelected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {isSelected ? '✓ Đã chọn' : 'Chọn điểm dịch vụ này'}
        </button>
      )}
    </div>
  );
}
