import ServiceCenterCard from './ServiceCenterCard';

export default function ServiceCenterModal({
  isOpen,
  centers = [],
  selectedId = null,
  onSelect,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto'>
        <div className='sticky top-0 bg-white p-6 border-b flex justify-between items-center'>
          <h2 className='text-2xl font-bold'>Chọn Điểm Dịch Vụ Sửa Chữa</h2>
          <button onClick={onClose} className='text-gray-500 hover:text-gray-700 text-2xl'>
            ✕
          </button>
        </div>

        <div className='p-6'>
          {centers.length === 0 ? (
            <div className='text-center py-8'>
              <p className='text-gray-500'>Không có điểm dịch vụ nào trong khu vực của bạn</p>
            </div>
          ) : (
            <div className='space-y-4'>
              {centers.map((center) => (
                <ServiceCenterCard
                  key={center.id}
                  center={center}
                  isSelected={selectedId === center.id}
                  onSelect={onSelect}
                />
              ))}
            </div>
          )}
        </div>

        <div className='sticky bottom-0 bg-white p-6 border-t flex gap-3'>
          <button
            onClick={onClose}
            className='flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50'
          >
            Hủy
          </button>
          <button
            onClick={onClose}
            className='flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400'
            disabled={!selectedId}
          >
            Xác Nhận
          </button>
        </div>
      </div>
    </div>
  );
}
