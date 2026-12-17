export default function ServiceOptionSelector({ value, onChange }) {
  return (
    <div className='space-y-4'>
      <h3 className='font-semibold text-lg'>Chọn Loại Dịch Vụ Sửa Chữa</h3>

      <label className='flex items-start gap-4 p-4 border rounded-lg cursor-pointer hover:bg-blue-50'>
        <input
          type='radio'
          name='serviceType'
          value='self-repair'
          checked={value === 'self-repair'}
          onChange={(e) => onChange(e.target.value)}
          className='mt-1'
        />
        <div>
          <p className='font-semibold'>Tự Sửa (Không Thuê Thợ Ngoài)</p>
          <p className='text-sm text-gray-600'>Bạn tự sửa sản phẩm. Không có chi phí dịch vụ.</p>
        </div>
      </label>

      <label className='flex items-start gap-4 p-4 border rounded-lg cursor-pointer hover:bg-blue-50'>
        <input
          type='radio'
          name='serviceType'
          value='service-center'
          checked={value === 'service-center'}
          onChange={(e) => onChange(e.target.value)}
          className='mt-1'
        />
        <div>
          <p className='font-semibold'>Chọn Dịch Vụ Sửa Từ Điểm Dịch Vụ</p>
          <p className='text-sm text-gray-600'>
            Chọn một điểm dịch vụ gần bạn để sửa chữa. Có chi phí dịch vụ.
          </p>
        </div>
      </label>
    </div>
  );
}
