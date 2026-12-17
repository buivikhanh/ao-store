import { useState, useEffect, useCallback } from 'react';
import warrantyService from '../services/warrantyService';
import { getErrorMessage } from '../services/api';
import { WARRANTY_STATUS_LABEL } from '../utils/constants';

const CLAIM_STATUS_LABEL = {
  pending: 'Đang xử lý',
  approved: 'Đã chấp nhận',
  rejected: 'Bị từ chối',
};

const STATUS_BADGE = {
  active: 'bg-green-100 text-green-800',
  expired: 'bg-red-100 text-red-800',
  claimed: 'bg-yellow-100 text-yellow-800',
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const getDaysRemaining = (endDate) => {
  const days = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
  return days > 0 ? days : 0;
};

export default function WarrantyManagement() {
  const [activeTab, setActiveTab] = useState('active');
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', ok: true });
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimText, setClaimText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchWarranties = useCallback(async () => {
    setLoading(true);
    try {
      const response =
        activeTab === 'claims'
          ? await warrantyService.getClaims()
          : await warrantyService.getAll({ status: activeTab });
      setWarranties(response.data || []);
    } catch (error) {
      setWarranties([]);
      setMessage({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchWarranties();
  }, [fetchWarranties]);

  const handleClaim = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await warrantyService.fileClaim(claimTarget.id, { issueDescription: claimText });
      setMessage({ text: 'Đã gửi yêu cầu bảo hành', ok: true });
      setClaimTarget(null);
      setClaimText('');
      fetchWarranties();
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Quản Lý Bảo Hành</h1>

      <div className='flex gap-2 mb-8 overflow-x-auto pb-2 border-b'>
        {[
          { key: 'active', label: 'Đang Bảo Hành' },
          { key: 'expired', label: 'Hết Hạn' },
          { key: 'claims', label: 'Yêu Cầu Bảo Hành' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setMessage({ text: '', ok: true });
            }}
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

      {message.text && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {message.text}
        </div>
      )}

      {claimTarget && (
        <form
          onSubmit={handleClaim}
          className='mb-6 bg-white p-6 rounded-lg shadow space-y-4 max-w-2xl'
        >
          <h2 className='text-lg font-bold'>Yêu cầu bảo hành: {claimTarget.product?.name}</h2>
          <textarea
            value={claimText}
            onChange={(e) => setClaimText(e.target.value)}
            minLength={10}
            required
            rows={4}
            placeholder='Mô tả lỗi của sản phẩm (tối thiểu 10 ký tự)...'
            className='w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
          <div className='flex gap-2'>
            <button
              type='submit'
              disabled={submitting}
              className='px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50'
            >
              {submitting ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
            <button
              type='button'
              onClick={() => setClaimTarget(null)}
              className='px-4 py-2 border border-gray-300 rounded-lg font-semibold'
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className='text-gray-500 text-center py-12'>Đang tải...</p>
      ) : warranties.length === 0 ? (
        <div className='text-center py-12'>
          <p className='text-gray-500 text-lg'>
            {activeTab === 'active'
              ? 'Bạn không có bảo hành nào đang hoạt động'
              : activeTab === 'expired'
                ? 'Bạn không có bảo hành nào hết hạn'
                : 'Bạn chưa có yêu cầu bảo hành nào'}
          </p>
        </div>
      ) : (
        <div className='space-y-4'>
          {warranties.map((warranty) => {
            const isClaim = activeTab === 'claims';
            const status = warranty.status;
            return (
              <div
                key={warranty.id}
                className='bg-white p-6 rounded-lg shadow hover:shadow-lg transition'
              >
                <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-start'>
                  <div>
                    <p className='text-sm text-gray-600 font-semibold'>Sản Phẩm</p>
                    <p className='font-semibold text-gray-800'>{warranty.product?.name || 'N/A'}</p>
                    <p className='text-xs text-gray-500 mt-1'>
                      SKU: {warranty.product?.sku || 'N/A'}
                    </p>
                  </div>

                  <div>
                    <p className='text-sm text-gray-600 font-semibold'>Loại Bảo Hành</p>
                    <p className='font-semibold capitalize text-gray-800'>
                      {warranty.warranty_type}
                    </p>
                    <p className='text-xs text-gray-500 mt-1'>{warranty.warranty_period} tháng</p>
                  </div>

                  <div>
                    <p className='text-sm text-gray-600 font-semibold'>Thời Gian</p>
                    <p className='text-sm text-gray-800'>
                      {new Date(warranty.start_date).toLocaleDateString('vi-VN')}
                    </p>
                    <p className='text-sm text-gray-800'>
                      → {new Date(warranty.end_date).toLocaleDateString('vi-VN')}
                    </p>
                  </div>

                  <div>
                    <p className='text-sm text-gray-600 font-semibold'>Trạng Thái</p>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${
                        STATUS_BADGE[status] || 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {(isClaim ? CLAIM_STATUS_LABEL : WARRANTY_STATUS_LABEL)[status] || status}
                    </span>
                    {!isClaim && status === 'active' && (
                      <p className='text-xs text-green-600 font-semibold mt-1'>
                        Còn {getDaysRemaining(warranty.end_date)} ngày
                      </p>
                    )}
                    {isClaim && (
                      <p className='text-xs text-gray-500 mt-1'>
                        Gửi {new Date(warranty.created_at).toLocaleDateString('vi-VN')}
                      </p>
                    )}
                  </div>

                  <div className='text-right space-y-2'>
                    {!isClaim && ['active', 'claimed'].includes(status) && (
                      <button
                        onClick={() => {
                          setClaimTarget(warranty);
                          setClaimText('');
                        }}
                        className='w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold text-sm transition'
                      >
                        Yêu Cầu Bảo Hành
                      </button>
                    )}
                  </div>
                </div>

                {isClaim && warranty.issue_description && (
                  <div className='mt-4 pt-4 border-t text-sm text-gray-600'>
                    <p className='font-semibold mb-2'>Mô tả lỗi:</p>
                    <p>{warranty.issue_description}</p>
                  </div>
                )}

                {!isClaim && warranty.coverage && (
                  <div className='mt-4 pt-4 border-t text-sm text-gray-600'>
                    <p className='font-semibold mb-2'>Phạm Vi Bảo Hành:</p>
                    <p>{warranty.coverage}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
