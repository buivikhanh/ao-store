import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import repairService from '../services/repairService';
import { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import {
  REPAIR_STATUS_LABEL,
  REPAIR_PRIORITY_LABEL,
  ISSUE_CATEGORY_LABEL,
  PAYMENT_METHOD_LABEL,
} from '../utils/constants';

const TIMELINE_LABEL = {
  submitted: 'Đã tiếp nhận',
  reviewed: 'Đã xem xét',
  approved: 'Đã duyệt',
  rejected: 'Bị từ chối',
  in_progress: 'Đang sửa chữa',
  waiting_parts: 'Chờ linh kiện',
  testing: 'Đang kiểm tra',
  completed: 'Hoàn thành',
  delivered: 'Đã bàn giao',
  cancelled: 'Đã hủy',
};

const NEXT_STATUSES = {
  pending: ['accepted', 'rejected'],
  accepted: ['in_progress', 'rejected'],
  in_progress: ['completed', 'rejected'],
  completed: [],
  rejected: [],
};

const PAYMENT_STATUS_LABEL = {
  paid: 'Đã thanh toán',
  pending: 'Chờ xác nhận thanh toán',
  unpaid: 'Chưa thanh toán',
};

export default function RepairDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [repair, setRepair] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [costInput, setCostInput] = useState('');
  const [notice, setNotice] = useState({ text: '', ok: true });
  const [busy, setBusy] = useState(false);

  const isOwner = repair?.user_id === user?.id;
  const isAdmin = user?.role === 'admin';
  const canManage = isAdmin || user?.role === 'technician';

  const load = useCallback(async () => {
    try {
      const [repairResponse, timelineResponse] = await Promise.all([
        repairService.getById(id),
        repairService.getTimeline(id),
      ]);
      setRepair(repairResponse.data);
      setTimeline(timelineResponse.data || []);
    } catch (error) {
      setRepair(null);
      setNotice({ text: getErrorMessage(error, 'Không tìm thấy yêu cầu sửa chữa'), ok: false });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (action, successText) => {
    setBusy(true);
    setNotice({ text: '', ok: true });
    try {
      await action();
      setNotice({ text: successText, ok: true });
      await load();
    } catch (error) {
      setNotice({ text: getErrorMessage(error), ok: false });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitRating = () =>
    runAction(async () => {
      await repairService.rate(id, { rating, comment: feedback || undefined });
      setRating(0);
      setFeedback('');
    }, 'Cảm ơn bạn đã đánh giá dịch vụ!');

  const handleCancel = () => {
    if (window.confirm('Bạn chắc chắn muốn hủy yêu cầu này?')) {
      runAction(() => repairService.cancel(id), 'Đã hủy yêu cầu sửa chữa');
    }
  };

  const handlePay = () =>
    runAction(
      () => repairService.processPayment(id, { method: paymentMethod }),
      'Đã ghi nhận thanh toán'
    );

  const handleStatus = (status) =>
    runAction(() => repairService.updateStatus(id, { status }), 'Đã cập nhật trạng thái');

  const handleCost = () =>
    runAction(
      () => repairService.updateCost(id, { cost: Number(costInput) }),
      'Đã cập nhật chi phí'
    );

  if (loading) {
    return (
      <div className='py-16 text-center'>
        <p className='text-gray-500'>Đang tải chi tiết yêu cầu sửa chữa...</p>
      </div>
    );
  }

  if (!repair) {
    return (
      <div className='py-16 text-center'>
        <p className='text-gray-500 mb-4'>{notice.text || 'Yêu cầu sửa chữa không tìm thấy'}</p>
        <button
          onClick={() => navigate('/repairs')}
          className='px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700'
        >
          Quay Lại
        </button>
      </div>
    );
  }

  const service = repair.service;
  const canCancel =
    (isOwner || user?.role === 'admin' || user?.role === 'staff') &&
    ['pending', 'accepted', 'in_progress'].includes(repair.status);
  const canPay =
    isOwner &&
    repair.status === 'completed' &&
    repair.repair_cost &&
    repair.payment_status === 'unpaid';
  const canRate = isOwner && repair.status === 'completed' && repair.service_center;
  const nextStatuses = (NEXT_STATUSES[repair.status] || []).filter(
    (status) => isAdmin || ['in_progress', 'completed'].includes(status)
  );

  return (
    <div className='py-8'>
      <button
        onClick={() => navigate('/repairs')}
        className='mb-6 px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 font-semibold'
      >
        ← Quay Lại
      </button>

      {notice.text && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            notice.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2 space-y-6'>
          <div className='bg-white p-6 rounded-lg shadow'>
            <div className='flex justify-between items-start mb-4'>
              <div>
                <h1 className='text-3xl font-bold'>#{repair.id}</h1>
                <p className='text-gray-600 mt-2'>
                  Ngày tạo: {new Date(repair.created_at).toLocaleDateString('vi-VN')}
                </p>
              </div>
              <span
                className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${
                  repair.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : repair.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : repair.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                }`}
              >
                {REPAIR_STATUS_LABEL[repair.status] || repair.status}
              </span>
            </div>
          </div>

          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-xl font-bold mb-4'>Chi Tiết Vấn Đề</h2>
            <div className='grid grid-cols-2 gap-4 mb-4'>
              <div>
                <p className='text-sm text-gray-600 font-semibold'>Sản Phẩm</p>
                <p className='text-lg'>{repair.product?.name || 'N/A'}</p>
              </div>
              <div>
                <p className='text-sm text-gray-600 font-semibold'>Loại Vấn Đề</p>
                <p className='text-lg'>
                  {ISSUE_CATEGORY_LABEL[repair.issue_category] || repair.issue_category}
                </p>
              </div>
              <div>
                <p className='text-sm text-gray-600 font-semibold'>Độ Ưu Tiên</p>
                <p className='text-lg'>
                  {REPAIR_PRIORITY_LABEL[repair.priority] || repair.priority}
                </p>
              </div>
              <div>
                <p className='text-sm text-gray-600 font-semibold'>Thời Gian Dự Kiến</p>
                <p className='text-lg'>
                  {repair.estimated_completion_date
                    ? new Date(repair.estimated_completion_date).toLocaleDateString('vi-VN')
                    : 'Chưa xác định'}
                </p>
              </div>
            </div>

            <div>
              <p className='text-sm text-gray-600 font-semibold mb-2'>Mô Tả Vấn Đề</p>
              <p className='text-gray-700 leading-relaxed'>{repair.issue_description}</p>
            </div>

            {repair.images?.length > 0 && (
              <div className='mt-4 pt-4 border-t'>
                <p className='text-sm text-gray-600 font-semibold mb-3'>Ảnh Chụp</p>
                <div className='grid grid-cols-3 gap-3'>
                  {repair.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Issue ${idx + 1}`}
                      className='w-full h-24 object-cover rounded'
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {repair.service_center ? (
            <div className='bg-blue-50 p-6 rounded-lg border border-blue-200'>
              <h2 className='text-xl font-bold mb-4'>Thông Tin Dịch Vụ Ngoài</h2>
              <div className='space-y-2'>
                <p>
                  <strong>Điểm Dịch Vụ:</strong> {repair.service_center.name}
                </p>
                <p>
                  <strong>Địa chỉ:</strong> {repair.service_center.address},{' '}
                  {repair.service_center.city}
                </p>
                <p>
                  <strong>Thợ Sửa:</strong> {service?.technician_name || 'Chưa phân công'}
                </p>
                {service && (
                  <p>
                    <strong>Trạng thái dịch vụ:</strong> {service.status}
                  </p>
                )}
              </div>
              <div className='mt-4 p-3 bg-green-50 rounded text-sm text-green-700'>
                🔒 Dữ liệu cá nhân của bạn được bảo vệ bằng mã hóa AES-256
              </div>
            </div>
          ) : (
            <div className='bg-green-50 p-6 rounded-lg border border-green-200 text-sm text-green-800'>
              Tự sửa - không có dịch vụ ngoài. Dữ liệu cá nhân không được chia sẻ.
            </div>
          )}

          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-xl font-bold mb-6'>Lộ Trình Sửa Chữa</h2>
            <div className='space-y-6'>
              {timeline.length === 0 ? (
                <p className='text-gray-500 text-center py-8'>
                  Chưa có cập nhật nào cho yêu cầu này
                </p>
              ) : (
                timeline.map((item, idx) => (
                  <div key={item.id} className='flex gap-4'>
                    <div className='relative'>
                      <div className='w-4 h-4 bg-blue-600 rounded-full mt-2'></div>
                      {idx < timeline.length - 1 && (
                        <div className='absolute left-2 top-6 w-0.5 h-12 bg-gray-300'></div>
                      )}
                    </div>
                    <div className='pb-4'>
                      <p className='font-semibold text-gray-800'>
                        {TIMELINE_LABEL[item.status_change] || item.status_change}
                      </p>
                      <p className='text-sm text-gray-600'>
                        {new Date(item.created_at).toLocaleString('vi-VN')}
                      </p>
                      {item.description && <p className='text-gray-700 mt-2'>{item.description}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {canRate && (
            <div className='bg-white p-6 rounded-lg shadow'>
              <h2 className='text-xl font-bold mb-4'>Đánh Giá Dịch Vụ</h2>
              <div className='space-y-4'>
                <div className='flex gap-2'>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type='button'
                      onClick={() => setRating(star)}
                      className={`text-3xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder='Chia sẻ trải nghiệm của bạn...'
                  className='w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  rows={3}
                />
                <button
                  onClick={handleSubmitRating}
                  disabled={!rating || busy}
                  className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50'
                >
                  Gửi Đánh Giá
                </button>
              </div>
            </div>
          )}
        </div>

        <div className='lg:col-span-1 space-y-6'>
          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-xl font-bold mb-4'>Chi Phí Sửa Chữa</h2>
            <div className='flex justify-between font-bold text-lg mb-2'>
              <span>Tổng Cộng:</span>
              <span className='text-blue-600'>
                {repair.repair_cost !== null ? formatCurrency(repair.repair_cost) : 'Chưa báo giá'}
              </span>
            </div>
            <p className='text-sm text-gray-600 mb-4'>
              {PAYMENT_STATUS_LABEL[repair.payment_status] || repair.payment_status}
            </p>

            {canPay && (
              <div className='space-y-2 mb-3'>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className='w-full px-3 py-2 border rounded-lg'
                >
                  {Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handlePay}
                  disabled={busy}
                  className='w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold disabled:opacity-50'
                >
                  Thanh Toán
                </button>
              </div>
            )}

            {canCancel && (
              <button
                onClick={handleCancel}
                disabled={busy}
                className='w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-semibold disabled:opacity-50'
              >
                Hủy Yêu Cầu
              </button>
            )}
          </div>

          {repair.contact_phone && (
            <div className='bg-white p-6 rounded-lg shadow'>
              <h2 className='text-xl font-bold mb-4'>Thông Tin Liên Hệ</h2>
              <p className='text-sm'>
                <strong>Điện Thoại:</strong>
                <br />
                {repair.contact_phone}
              </p>
              {repair.contact?.address && (
                <p className='text-sm mt-3'>
                  <strong>Địa chỉ:</strong>
                  <br />
                  {repair.contact.address}
                </p>
              )}
            </div>
          )}

          {canManage && (
            <div className='bg-white p-6 rounded-lg shadow space-y-4'>
              <h2 className='text-xl font-bold'>Quản Lý</h2>
              {isAdmin && (
                <div className='flex gap-2'>
                  <input
                    type='number'
                    min='0'
                    value={costInput}
                    onChange={(e) => setCostInput(e.target.value)}
                    placeholder='Chi phí (VND)'
                    className='flex-1 px-3 py-2 border rounded-lg'
                  />
                  <button
                    onClick={handleCost}
                    disabled={busy || costInput === ''}
                    className='px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50'
                  >
                    Lưu
                  </button>
                </div>
              )}
              <div className='flex flex-wrap gap-2'>
                {nextStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatus(status)}
                    disabled={busy}
                    className='px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 text-sm font-semibold disabled:opacity-50'
                  >
                    → {REPAIR_STATUS_LABEL[status]}
                  </button>
                ))}
                {nextStatuses.length === 0 && (
                  <p className='text-sm text-gray-500'>Không có bước chuyển trạng thái nào.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
