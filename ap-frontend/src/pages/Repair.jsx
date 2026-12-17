import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RepairRequestForm from '../components/repair/RepairRequestForm';
import repairService from '../services/repairService';
import warrantyService from '../services/warrantyService';
import { formatCurrency } from '../utils/formatCurrency';
import { REPAIR_STATUS_LABEL } from '../utils/constants';

export default function Repair() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('request');
  const [repairs, setRepairs] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showRepairForm, setShowRepairForm] = useState(false);

  useEffect(() => {
    if (activeTab === 'request' || activeTab === 'history') {
      fetchRepairs();
    } else if (activeTab === 'warranty') {
      fetchWarranties();
    }
  }, [activeTab]);

  const fetchRepairs = async () => {
    setLoading(true);
    try {
      const response = await repairService.getAll();
      setRepairs(response.data || []);
    } catch (error) {
      console.error('Error fetching repairs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWarranties = async () => {
    setLoading(true);
    try {
      const response = await warrantyService.getAll();
      setWarranties(response.data || []);
    } catch (error) {
      console.error('Error fetching warranties:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Sửa Chữa & Bảo Hành</h1>

      {/* Tabs */}
      <div className='flex gap-2 mb-8 overflow-x-auto pb-2 border-b'>
        {[
          { key: 'request', label: 'Yêu Cầu Sửa Chữa' },
          { key: 'warranty', label: 'Bảo Hành' },
          { key: 'history', label: 'Lịch Sử' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-3 font-semibold whitespace-nowrap transition border-b-2 ${
              activeTab === tab.key
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-700 hover:text-blue-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === 'request' && (
        <div>
          {!showRepairForm ? (
            <>
              <button
                onClick={() => setShowRepairForm(true)}
                className='mb-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition'
              >
                + Tạo Yêu Cầu Sửa Chữa
              </button>

              {/* Existing Repairs */}
              {loading ? (
                <p className='text-gray-500'>Đang tải...</p>
              ) : repairs.length === 0 ? (
                <p className='text-gray-500'>Bạn chưa có yêu cầu sửa chữa nào</p>
              ) : (
                <div className='space-y-4'>
                  {repairs.map((repair) => (
                    <Link
                      key={repair.id}
                      to={`/repairs/${repair.id}`}
                      className='block bg-white p-4 rounded-lg shadow hover:shadow-lg transition'
                    >
                      <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                        <div>
                          <p className='text-sm text-gray-600'>Mã Yêu Cầu</p>
                          <p className='font-semibold'>#{repair.id}</p>
                        </div>
                        <div>
                          <p className='text-sm text-gray-600'>Sản Phẩm</p>
                          <p className='font-semibold'>{repair.product?.name || 'N/A'}</p>
                        </div>
                        <div>
                          <p className='text-sm text-gray-600'>Ngày Tạo</p>
                          <p className='font-semibold'>
                            {new Date(repair.created_at).toLocaleDateString('vi-VN')}
                          </p>
                        </div>
                        <div>
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                              repair.status
                            )}`}
                          >
                            {REPAIR_STATUS_LABEL[repair.status] || repair.status}
                          </span>
                        </div>
                        <div className='text-right'>
                          {repair.repair_cost && (
                            <p className='font-semibold text-blue-600'>
                              {formatCurrency(repair.repair_cost)}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div>
              <button
                onClick={() => setShowRepairForm(false)}
                className='mb-6 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 font-semibold transition'
              >
                ← Quay Lại
              </button>
              <RepairRequestForm
                onSuccess={(repair) => {
                  setShowRepairForm(false);
                  fetchRepairs();
                  navigate(`/repairs/${repair.id}`);
                }}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'warranty' && (
        <div>
          {loading ? (
            <p className='text-gray-500'>Đang tải...</p>
          ) : warranties.length === 0 ? (
            <p className='text-gray-500'>Bạn chưa có bảo hành nào</p>
          ) : (
            <div className='space-y-4'>
              {warranties.map((warranty) => (
                <div
                  key={warranty.id}
                  className='bg-white p-4 rounded-lg shadow hover:shadow-lg transition'
                >
                  <div className='grid grid-cols-1 md:grid-cols-4 gap-4 items-center'>
                    <div>
                      <p className='text-sm text-gray-600'>Sản Phẩm</p>
                      <p className='font-semibold'>{warranty.product?.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className='text-sm text-gray-600'>Loại Bảo Hành</p>
                      <p className='font-semibold capitalize'>{warranty.warranty_type}</p>
                    </div>
                    <div>
                      <p className='text-sm text-gray-600'>Hết Hạn Lúc</p>
                      <p className='font-semibold'>
                        {new Date(warranty.end_date).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <div className='text-right'>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                          new Date(warranty.end_date) > new Date()
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {new Date(warranty.end_date) > new Date() ? 'Đang Bảo Hành' : 'Hết Hạn'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          {loading ? (
            <p className='text-gray-500'>Đang tải...</p>
          ) : repairs.filter((repair) => ['completed', 'rejected'].includes(repair.status))
              .length === 0 ? (
            <p className='text-gray-500'>Chưa có yêu cầu sửa chữa nào đã hoàn thành hoặc bị hủy</p>
          ) : (
            <div className='space-y-4'>
              {repairs
                .filter((repair) => ['completed', 'rejected'].includes(repair.status))
                .map((repair) => (
                  <Link
                    key={repair.id}
                    to={`/repairs/${repair.id}`}
                    className='flex justify-between items-center bg-white p-4 rounded-lg shadow hover:shadow-lg transition'
                  >
                    <div>
                      <p className='font-semibold'>
                        #{repair.id} - {repair.product?.name || 'N/A'}
                      </p>
                      <p className='text-sm text-gray-600'>
                        {new Date(repair.updated_at || repair.created_at).toLocaleDateString(
                          'vi-VN'
                        )}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                        repair.status
                      )}`}
                    >
                      {REPAIR_STATUS_LABEL[repair.status] || repair.status}
                    </span>
                  </Link>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
