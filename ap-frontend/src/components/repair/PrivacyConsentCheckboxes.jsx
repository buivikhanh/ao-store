export default function PrivacyConsentCheckboxes({
  privacyConsent = false,
  shareInfoWithCenter = false,
  onChange,
}) {
  return (
    <div className='space-y-3 p-4 bg-gray-50 rounded'>
      <label className='flex items-start gap-3 cursor-pointer'>
        <input
          type='checkbox'
          className='mt-1'
          name='privacyConsent'
          checked={privacyConsent}
          onChange={(e) => onChange('privacyConsent', e.target.checked)}
        />
        <span className='text-sm text-gray-700'>
          Tôi đồng ý cho thợ sửa ngoài xem thông tin cần thiết
          <strong> (mã sản phẩm, mô tả lỗi, ảnh)</strong> để có thể sửa chữa
        </span>
      </label>
      <label className='flex items-start gap-3 cursor-pointer'>
        <input
          type='checkbox'
          className='mt-1'
          name='shareInfoWithCenter'
          checked={shareInfoWithCenter}
          onChange={(e) => onChange('shareInfoWithCenter', e.target.checked)}
        />
        <span className='text-sm text-gray-700'>
          Tôi hiểu dữ liệu cá nhân (SĐT, địa chỉ, tên) sẽ được
          <strong> mã hóa AES-256 </strong>trước khi gửi cho thợ sửa ngoài
        </span>
      </label>
      <p className='text-xs text-gray-500 mt-2 bg-green-50 p-2 rounded'>
        🔐 Chỉ thợ sửa được phân công mới có thể giải mã thông tin của bạn
      </p>
    </div>
  );
}
