export default function NotFound() {
  return (
    <div className='text-center py-16'>
      <h1 className='text-6xl font-bold mb-4 text-blue-600'>404</h1>
      <p className='text-2xl font-semibold mb-4'>Trang Không Tìm Thấy</p>
      <p className='text-gray-600 mb-8'>Trang bạn tìm kiếm không tồn tại</p>
      <a href='/' className='px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700'>
        Quay Về Trang Chủ
      </a>
    </div>
  );
}
