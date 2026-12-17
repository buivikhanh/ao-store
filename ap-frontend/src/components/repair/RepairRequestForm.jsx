import { useState, useEffect } from 'react';
import ServiceOptionSelector from './ServiceOptionSelector';
import DataSharingNotice from './DataSharingNotice';
import PrivacyConsentCheckboxes from './PrivacyConsentCheckboxes';
import ServiceCenterModal from './ServiceCenterModal';
import repairService from '../../services/repairService';
import serviceCenterService from '../../services/serviceCenterService';
import { getErrorMessage } from '../../services/api';
import { ISSUE_CATEGORY_LABEL, REPAIR_PRIORITY_LABEL } from '../../utils/constants';
import { validatePhone } from '../../utils/validation';

const inputClass = 'w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-blue-600';

export default function RepairRequestForm({ onSuccess }) {
  const [step, setStep] = useState(1);
  const [items, setItems] = useState([]);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  const [centers, setCenters] = useState([]);
  const [showCenterModal, setShowCenterModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    item: '',
    issueType: '',
    description: '',
    priority: 'medium',
    contactPhone: '',
    contactAddress: '',
    serviceType: 'self-repair',
    serviceCenterId: null,
    privacyConsent: false,
    shareInfoWithCenter: false,
  });

  useEffect(() => {
    repairService
      .getEligibleItems()
      .then((response) => setItems(response.data || []))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setItemsLoaded(true));
  }, []);

  useEffect(() => {
    if (formData.serviceType !== 'service-center' || centers.length) return;
    serviceCenterService
      .getAll({ limit: 50 })
      .then((response) => setCenters(response.data || []))
      .catch((err) => setError(getErrorMessage(err)));
  }, [formData.serviceType, centers.length]);

  const selectedItem = items.find(
    (item) => `${item.order_id}:${item.product_id}` === formData.item
  );
  const selectedCenter = centers.find((center) => center.id === formData.serviceCenterId);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleServiceTypeChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      serviceType: value,
      serviceCenterId: null,
      privacyConsent: false,
      shareInfoWithCenter: false,
    }));
  };

  const handleConsentChange = (name, checked) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step !== 4) return;
    setError('');

    const useCenter = formData.serviceType === 'service-center';
    if (useCenter && !(formData.privacyConsent && formData.shareInfoWithCenter)) {
      setError('Vui lòng đồng ý với cả hai điều khoản bảo mật để gửi thông tin cho điểm dịch vụ');
      return;
    }

    setSubmitting(true);
    try {
      const response = await repairService.create({
        productId: selectedItem.product_id,
        orderId: selectedItem.order_id,
        ...(selectedItem.warranty_id ? { warrantyId: selectedItem.warranty_id } : {}),
        issueDescription: formData.description,
        issueCategory: formData.issueType,
        priority: formData.priority,
        contactPhone: formData.contactPhone,
        contactAddress: formData.contactAddress || undefined,
        serviceCenterId: useCenter ? formData.serviceCenterId : null,
        ...(useCenter
          ? {
              privacyConsent: formData.privacyConsent,
              shareInfoWithCenter: formData.shareInfoWithCenter,
            }
          : {}),
      });
      onSuccess?.(response.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Không thể tạo yêu cầu sửa chữa'));
    } finally {
      setSubmitting(false);
    }
  };

  const isStep1Complete =
    selectedItem &&
    formData.issueType &&
    formData.description.trim().length >= 20 &&
    validatePhone(formData.contactPhone);
  const isStep3Complete = formData.serviceType === 'self-repair' || formData.serviceCenterId;
  const buttonBase = 'flex-1 px-4 py-2 rounded-lg';

  return (
    <form onSubmit={handleSubmit} className='bg-white p-8 rounded-lg shadow-lg max-w-2xl mx-auto'>
      <div className='flex gap-2 mb-8'>
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex-1 h-2 rounded-full ${s <= step ? 'bg-blue-600' : 'bg-gray-300'}`}
          />
        ))}
      </div>

      {error && <div className='mb-4 p-3 bg-red-100 text-red-800 rounded-lg text-sm'>{error}</div>}

      {step === 1 && (
        <div className='space-y-4'>
          <h2 className='text-2xl font-bold mb-4'>Bước 1: Mô Tả Vấn Đề</h2>

          <div>
            <label className='block text-sm font-semibold mb-2'>Chọn Sản Phẩm Đã Mua *</label>
            <select
              name='item'
              value={formData.item}
              onChange={handleInputChange}
              className={inputClass}
            >
              <option value=''>-- Chọn sản phẩm --</option>
              {items.map((item) => (
                <option
                  key={`${item.order_id}:${item.product_id}`}
                  value={`${item.order_id}:${item.product_id}`}
                >
                  {item.name} (đơn {item.order_number})
                </option>
              ))}
            </select>
            {itemsLoaded && items.length === 0 && (
              <p className='text-sm text-orange-700 mt-2'>
                Bạn chưa có sản phẩm nào đã mua để yêu cầu sửa chữa.
              </p>
            )}
          </div>

          <div>
            <label className='block text-sm font-semibold mb-2'>Loại Vấn Đề *</label>
            <select
              name='issueType'
              value={formData.issueType}
              onChange={handleInputChange}
              className={inputClass}
            >
              <option value=''>-- Chọn loại vấn đề --</option>
              {Object.entries(ISSUE_CATEGORY_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-sm font-semibold mb-2'>
              Mô Tả Chi Tiết Vấn Đề (Tối Thiểu 20 Ký Tự) *
            </label>
            <textarea
              name='description'
              value={formData.description}
              onChange={handleInputChange}
              maxLength={5000}
              className={inputClass}
              rows={4}
              placeholder='Mô tả chi tiết các triệu chứng, khi nào bắt đầu, những gì bạn đã thử...'
            />
            <p className='text-xs text-gray-500 mt-1'>{formData.description.length} ký tự</p>
          </div>

          <div>
            <label className='block text-sm font-semibold mb-2'>Độ Ưu Tiên</label>
            <select
              name='priority'
              value={formData.priority}
              onChange={handleInputChange}
              className={inputClass}
            >
              {Object.entries(REPAIR_PRIORITY_LABEL).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-sm font-semibold mb-2'>Số Điện Thoại Liên Hệ *</label>
            <input
              name='contactPhone'
              type='tel'
              value={formData.contactPhone}
              onChange={handleInputChange}
              className={inputClass}
              placeholder='0901234567'
            />
          </div>

          <div>
            <label className='block text-sm font-semibold mb-2'>
              Địa Chỉ Liên Hệ (không bắt buộc)
            </label>
            <input
              name='contactAddress'
              value={formData.contactAddress}
              onChange={handleInputChange}
              className={inputClass}
              maxLength={500}
            />
            <p className='text-xs text-gray-500 mt-1'>
              🔒 Số điện thoại và địa chỉ được mã hóa AES-256 trước khi lưu.
            </p>
          </div>

          <button
            type='button'
            onClick={() => setStep(2)}
            disabled={!isStep1Complete}
            className={`w-full ${buttonBase} bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400`}
          >
            Tiếp Tục
          </button>
        </div>
      )}

      {step === 2 && (
        <div className='space-y-4'>
          <h2 className='text-2xl font-bold mb-4'>Bước 2: Chọn Loại Dịch Vụ</h2>
          <ServiceOptionSelector value={formData.serviceType} onChange={handleServiceTypeChange} />
          <div className='flex gap-3'>
            <button
              type='button'
              onClick={() => setStep(1)}
              className={`${buttonBase} border border-gray-300 text-gray-700 hover:bg-gray-50`}
            >
              Quay Lại
            </button>
            <button
              type='button'
              onClick={() => setStep(3)}
              className={`${buttonBase} bg-blue-600 text-white hover:bg-blue-700`}
            >
              Tiếp Tục
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className='space-y-4'>
          <h2 className='text-2xl font-bold mb-4'>
            Bước 3: {formData.serviceType === 'self-repair' ? 'Xác Nhận' : 'Chọn Điểm Dịch Vụ'}
          </h2>

          {formData.serviceType === 'service-center' && (
            <>
              <div className='p-4 bg-blue-50 rounded-lg border border-blue-200'>
                <p className='text-sm text-blue-900 font-semibold mb-2'>
                  Bạn đã chọn: <strong>Thuê Dịch Vụ Sửa Từ Điểm Dịch Vụ</strong>
                </p>
                {selectedCenter ? (
                  <p className='text-sm text-green-700'>
                    ✓ Điểm dịch vụ được chọn: <strong>{selectedCenter.name}</strong>
                  </p>
                ) : (
                  <p className='text-sm text-orange-700'>⚠ Vui lòng chọn một điểm dịch vụ</p>
                )}
              </div>

              <button
                type='button'
                onClick={() => setShowCenterModal(true)}
                className='w-full px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-semibold'
              >
                {selectedCenter ? '✓ Thay Đổi Điểm Dịch Vụ' : '+ Chọn Điểm Dịch Vụ'}
              </button>

              {selectedCenter && <DataSharingNotice serviceCenterName={selectedCenter.name} />}
            </>
          )}

          {formData.serviceType === 'self-repair' && (
            <div className='p-4 bg-green-50 rounded-lg border border-green-200'>
              <p className='text-sm text-green-900 font-semibold mb-2'>
                ✓ Bạn đã chọn: <strong>Tự Sửa (Không Thuê Thợ Ngoài)</strong>
              </p>
              <p className='text-sm text-green-700'>
                Dữ liệu cá nhân của bạn sẽ <strong>không được chia sẻ</strong> với bất kỳ bên thứ ba
                nào
              </p>
            </div>
          )}

          <div className='flex gap-3'>
            <button
              type='button'
              onClick={() => setStep(2)}
              className={`${buttonBase} border border-gray-300 text-gray-700 hover:bg-gray-50`}
            >
              Quay Lại
            </button>
            <button
              type='button'
              onClick={() => setStep(4)}
              disabled={!isStep3Complete}
              className={`${buttonBase} bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400`}
            >
              Tiếp Tục
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className='space-y-4'>
          <h2 className='text-2xl font-bold mb-4'>Bước 4: Xác Nhận Bảo Mật Dữ Liệu</h2>

          {formData.serviceType === 'service-center' && (
            <>
              <DataSharingNotice serviceCenterName={selectedCenter?.name} />
              <PrivacyConsentCheckboxes
                privacyConsent={formData.privacyConsent}
                shareInfoWithCenter={formData.shareInfoWithCenter}
                onChange={handleConsentChange}
              />
            </>
          )}

          {formData.serviceType === 'self-repair' && (
            <div className='p-4 bg-green-50 rounded-lg border border-green-200'>
              <p className='text-sm text-green-900'>
                ✓ Vì bạn chọn tự sửa, dữ liệu cá nhân của bạn{' '}
                <strong>không được chia sẻ cho bên thứ ba</strong>.
              </p>
            </div>
          )}

          <div className='flex gap-3'>
            <button
              type='button'
              onClick={() => setStep(3)}
              className={`${buttonBase} border border-gray-300 text-gray-700 hover:bg-gray-50`}
            >
              Quay Lại
            </button>
            <button
              type='submit'
              disabled={submitting}
              className={`${buttonBase} bg-green-600 text-white hover:bg-green-700 font-semibold disabled:opacity-50`}
            >
              {submitting ? 'Đang gửi...' : 'Gửi Yêu Cầu Sửa Chữa'}
            </button>
          </div>
        </div>
      )}

      <ServiceCenterModal
        isOpen={showCenterModal}
        centers={centers}
        selectedId={formData.serviceCenterId}
        onSelect={(centerId) => setFormData((prev) => ({ ...prev, serviceCenterId: centerId }))}
        onClose={() => setShowCenterModal(false)}
      />
    </form>
  );
}
