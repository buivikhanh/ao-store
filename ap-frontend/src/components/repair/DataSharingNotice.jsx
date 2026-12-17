import { LockIcon } from 'lucide-react';

export default function DataSharingNotice({ serviceCenterName = '' }) {
  return (
    <div className='bg-blue-50 border-l-4 border-blue-400 p-4 rounded'>
      <p className='text-sm font-semibold mb-3 text-blue-900'>
        📋 Những Thông Tin Sẽ Gửi Cho Thợ Sửa Ngoài {serviceCenterName && `(${serviceCenterName})`}:
      </p>
      <div className='grid md:grid-cols-2 gap-4'>
        <div>
          <p className='text-xs font-semibold text-green-700 mb-2'>✅ Được Chia Sẻ (Công Khai):</p>
          <ul className='text-xs space-y-1 text-gray-700'>
            <li>• Mã sản phẩm</li>
            <li>• Mô tả lỗi</li>
            <li>• Ảnh chụp lỗi</li>
            <li>• Độ ưu tiên sửa</li>
          </ul>
        </div>
        <div>
          <p className='text-xs font-semibold text-orange-700 mb-2'>🔒 Được Mã Hóa (AES-256):</p>
          <ul className='text-xs space-y-1 text-gray-700'>
            <li>• Số điện thoại (mã hóa)</li>
            <li>• Địa chỉ (mã hóa)</li>
            <li>• Tên khách hàng (mã hóa)</li>
            <li>• Email (mã hóa)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
