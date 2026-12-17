import { useState, useEffect } from 'react';
import serviceCenterService from '../services/serviceCenterService';
import { getErrorMessage } from '../services/api';
import ServiceCenterCard from '../components/repair/ServiceCenterCard';

export default function ServiceCenters() {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ search: '', city: '', sort: 'rating' });
  const [nearMode, setNearMode] = useState(false);

  useEffect(() => {
    if (nearMode) return undefined;
    let cancelled = false;
    // Debounced so typing in the search box does not fire a request per keystroke
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const response = await serviceCenterService.getAll({ ...filters, limit: 50 });
        if (!cancelled) setCenters(response.data || []);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, nearMode]);

  const findNearest = () => {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ định vị');
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const response = await serviceCenterService.getNearby(
            coords.latitude,
            coords.longitude,
            50
          );
          setCenters(response.data || []);
          setNearMode(true);
          setError('');
        } catch (err) {
          setError(getErrorMessage(err));
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Không lấy được vị trí của bạn');
        setLoading(false);
      }
    );
  };

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-6'>Điểm Dịch Vụ</h1>

      <div className='flex flex-wrap gap-3 mb-6'>
        <input
          type='text'
          placeholder='Tìm theo tên hoặc địa chỉ...'
          value={filters.search}
          onChange={(e) => {
            setNearMode(false);
            setFilters((prev) => ({ ...prev, search: e.target.value }));
          }}
          className='flex-1 min-w-[220px] px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
        <input
          type='text'
          placeholder='Thành phố'
          value={filters.city}
          onChange={(e) => {
            setNearMode(false);
            setFilters((prev) => ({ ...prev, city: e.target.value }));
          }}
          className='w-48 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
        />
        <select
          value={filters.sort}
          onChange={(e) => {
            setNearMode(false);
            setFilters((prev) => ({ ...prev, sort: e.target.value }));
          }}
          className='px-4 py-2 border rounded-lg'
        >
          <option value='rating'>Đánh giá cao nhất</option>
          <option value='name'>Tên A-Z</option>
        </select>
        <button
          onClick={findNearest}
          className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold'
        >
          Gần tôi nhất
        </button>
        {nearMode && (
          <button
            onClick={() => setNearMode(false)}
            className='px-4 py-2 border border-gray-300 rounded-lg font-semibold'
          >
            Xem tất cả
          </button>
        )}
      </div>

      {error && <div className='mb-4 p-3 bg-red-100 text-red-800 rounded-lg text-sm'>{error}</div>}

      {loading ? (
        <p className='text-gray-500 text-center py-12'>Đang tải...</p>
      ) : centers.length === 0 ? (
        <p className='text-gray-500 text-center py-12'>Không tìm thấy điểm dịch vụ nào</p>
      ) : (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {centers.map((center) => (
            <ServiceCenterCard key={center.id} center={center} />
          ))}
        </div>
      )}
    </div>
  );
}
