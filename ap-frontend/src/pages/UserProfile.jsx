import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import userService from '../services/userService';
import { getErrorMessage } from '../services/api';
import { validatePhone, validatePassword } from '../utils/validation';

const inputClass =
  'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500';
const secondaryButton =
  'px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 font-semibold text-sm';
const primaryButton =
  'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  province: '',
  postalCode: '',
  isDefault: false,
};
const EMPTY_PAYMENT = {
  type: 'card',
  holderName: '',
  cardNumber: '',
  expiryMonth: '',
  expiryYear: '',
};

const PAYMENT_TYPE_LABEL = { card: 'Thẻ', bank_transfer: 'Chuyển khoản', e_wallet: 'Ví điện tử' };

export default function UserProfile() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('info');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', ok: true });

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth ? user.dateOfBirth.slice(0, 10) : '',
    gender: user?.gender || '',
  });
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentForm, setPaymentForm] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const notify = (text, ok = true) => setMessage({ text, ok });

  // Runs an API call and reports its outcome in the message banner
  const run = useCallback(async (action, successText, { quiet = false } = {}) => {
    setLoading(true);
    if (!quiet) setMessage({ text: '', ok: true });
    try {
      const result = await action();
      if (successText) setMessage({ text: successText, ok: true });
      return result;
    } catch (error) {
      setMessage({ text: getErrorMessage(error), ok: false });
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    userService
      .getProfile()
      .then((response) => {
        const profile = response.data;
        updateUser(profile);
        setProfileData({
          fullName: profile.fullName || '',
          phone: profile.phone || '',
          dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.slice(0, 10) : '',
          gender: profile.gender || '',
        });
      })
      .catch(() => {});
  }, []);

  const loadAddresses = useCallback(async () => {
    const response = await run(() => userService.getAddresses(), undefined, { quiet: true });
    if (response) setAddresses(response.data);
  }, [run]);

  const loadPaymentMethods = useCallback(async () => {
    const response = await run(() => userService.getPaymentMethods(), undefined, { quiet: true });
    if (response) setPaymentMethods(response.data);
  }, [run]);

  const loadSessions = useCallback(async () => {
    const response = await run(() => userService.getSessions(), undefined, { quiet: true });
    if (response) setSessions(response.data);
  }, [run]);

  useEffect(() => {
    if (activeTab === 'address') loadAddresses();
    if (activeTab === 'payment') loadPaymentMethods();
    if (activeTab === 'security') loadSessions();
  }, [activeTab, loadAddresses, loadPaymentMethods, loadSessions]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (profileData.phone && !validatePhone(profileData.phone)) {
      notify('Số điện thoại không hợp lệ', false);
      return;
    }
    const response = await run(
      () =>
        userService.updateProfile({
          fullName: profileData.fullName,
          phone: profileData.phone || null,
          dateOfBirth: profileData.dateOfBirth || null,
          gender: profileData.gender || null,
        }),
      'Cập nhật hồ sơ thành công!'
    );
    if (response) updateUser(response.data);
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!validatePhone(addressForm.phone)) {
      notify('Số điện thoại không hợp lệ', false);
      return;
    }
    const { id, ...data } = addressForm;
    const saved = await run(
      () => (id ? userService.updateAddress(id, data) : userService.addAddress(data)),
      'Đã lưu địa chỉ'
    );
    if (saved) {
      setAddressForm(null);
      loadAddresses();
    }
  };

  const toAddressForm = (addr) => ({
    id: addr.id,
    fullName: addr.full_name,
    phone: addr.phone,
    address: addr.address,
    city: addr.city,
    province: addr.province,
    postalCode: addr.postal_code || '',
    isDefault: Boolean(addr.is_default),
  });

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Xóa địa chỉ này?')) return;
    if (await run(() => userService.deleteAddress(id), 'Đã xóa địa chỉ')) loadAddresses();
  };

  const handleSetDefault = async (addr) => {
    const { id, ...data } = toAddressForm(addr);
    if (
      await run(
        () => userService.updateAddress(id, { ...data, isDefault: true }),
        'Đã đặt làm mặc định'
      )
    ) {
      loadAddresses();
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    const payload = { type: paymentForm.type, holderName: paymentForm.holderName || undefined };
    if (paymentForm.type === 'card') {
      payload.cardNumber = paymentForm.cardNumber;
      payload.expiryMonth = Number(paymentForm.expiryMonth) || undefined;
      payload.expiryYear = Number(paymentForm.expiryYear) || undefined;
    }
    if (await run(() => userService.addPaymentMethod(payload), 'Đã thêm phương thức thanh toán')) {
      setPaymentForm(null);
      loadPaymentMethods();
    }
  };

  const handleDeletePayment = async (id) => {
    if (await run(() => userService.deletePaymentMethod(id), 'Đã xóa phương thức thanh toán')) {
      loadPaymentMethods();
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword(passwordData.newPassword)) {
      notify('Mật khẩu phải ít nhất 8 ký tự', false);
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      notify('Mật khẩu xác nhận không khớp', false);
      return;
    }
    const done = await run(
      () =>
        userService.changePassword({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      'Thay đổi mật khẩu thành công!'
    );
    if (done) {
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      loadSessions();
    }
  };

  const handleLogoutSession = async (id) => {
    if (await run(() => userService.logoutSession(id), 'Đã đăng xuất thiết bị')) loadSessions();
  };

  const field = (label, name, state, setState, props = {}) => (
    <div>
      <label className='block text-sm font-semibold mb-2'>{label}</label>
      <input
        name={name}
        value={state[name]}
        onChange={(e) => setState((prev) => ({ ...prev, [name]: e.target.value }))}
        className={inputClass}
        {...props}
      />
    </div>
  );

  return (
    <div className='py-8'>
      <h1 className='text-3xl font-bold mb-8'>Hồ Sơ Người Dùng</h1>

      <div className='flex gap-2 mb-8 overflow-x-auto pb-2 border-b'>
        {[
          { key: 'info', label: 'Thông Tin' },
          { key: 'address', label: 'Địa Chỉ' },
          { key: 'payment', label: 'Thanh Toán' },
          { key: 'security', label: 'Bảo Mật' },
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

      {activeTab === 'info' && (
        <div className='max-w-2xl bg-white p-6 rounded-lg shadow'>
          <h2 className='text-xl font-bold mb-6'>Thông Tin Cá Nhân</h2>
          <form onSubmit={handleProfileSubmit} className='space-y-4'>
            {field('Tên Đầy Đủ', 'fullName', profileData, setProfileData, { required: true })}
            <div>
              <label className='block text-sm font-semibold mb-2'>Email</label>
              <input value={user?.email || ''} disabled className={`${inputClass} bg-gray-100`} />
              <p className='text-xs text-gray-500 mt-1'>
                {user?.emailVerified ? 'Email đã được xác thực' : 'Email chưa được xác thực'}
              </p>
            </div>
            {field('Số Điện Thoại', 'phone', profileData, setProfileData, {
              type: 'tel',
              placeholder: '0901234567',
            })}
            {field('Ngày Sinh', 'dateOfBirth', profileData, setProfileData, { type: 'date' })}
            <div>
              <label className='block text-sm font-semibold mb-2'>Giới Tính</label>
              <select
                value={profileData.gender}
                onChange={(e) => setProfileData((prev) => ({ ...prev, gender: e.target.value }))}
                className={inputClass}
              >
                <option value=''>-- Chọn --</option>
                <option value='male'>Nam</option>
                <option value='female'>Nữ</option>
                <option value='other'>Khác</option>
              </select>
            </div>
            <button type='submit' disabled={loading} className={`w-full ${primaryButton}`}>
              {loading ? 'Đang Cập Nhật...' : 'Lưu Thay Đổi'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'address' && (
        <div>
          <div className='flex justify-between items-center mb-6'>
            <h2 className='text-xl font-bold'>Địa Chỉ Của Tôi</h2>
            {!addressForm && (
              <button
                onClick={() => setAddressForm({ ...EMPTY_ADDRESS })}
                className={primaryButton}
              >
                + Thêm Địa Chỉ
              </button>
            )}
          </div>

          {addressForm && (
            <form
              onSubmit={handleAddressSubmit}
              className='bg-white p-6 rounded-lg shadow mb-6 space-y-4 max-w-2xl'
            >
              {field('Họ tên người nhận', 'fullName', addressForm, setAddressForm, {
                required: true,
              })}
              {field('Số điện thoại', 'phone', addressForm, setAddressForm, {
                required: true,
                type: 'tel',
              })}
              {field('Địa chỉ', 'address', addressForm, setAddressForm, {
                required: true,
                minLength: 5,
              })}
              <div className='grid grid-cols-2 gap-4'>
                {field('Quận/Huyện', 'city', addressForm, setAddressForm, { required: true })}
                {field('Tỉnh/Thành phố', 'province', addressForm, setAddressForm, {
                  required: true,
                })}
              </div>
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  checked={addressForm.isDefault}
                  onChange={(e) =>
                    setAddressForm((prev) => ({ ...prev, isDefault: e.target.checked }))
                  }
                />
                Đặt làm địa chỉ mặc định
              </label>
              <div className='flex gap-2'>
                <button type='submit' disabled={loading} className={primaryButton}>
                  Lưu
                </button>
                <button
                  type='button'
                  onClick={() => setAddressForm(null)}
                  className={secondaryButton}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 && !loading && !addressForm && (
            <p className='text-gray-500'>Bạn chưa lưu địa chỉ nào</p>
          )}
          <div className='space-y-4'>
            {addresses.map((addr) => (
              <div key={addr.id} className='bg-white p-6 rounded-lg shadow'>
                <div className='flex justify-between items-start mb-4'>
                  <div>
                    <h3 className='font-bold text-lg'>{addr.full_name}</h3>
                    <p className='text-sm text-gray-600 mt-1'>{addr.phone}</p>
                  </div>
                  {Boolean(addr.is_default) && (
                    <span className='px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold'>
                      Mặc Định
                    </span>
                  )}
                </div>
                <p className='text-gray-700 mb-4'>
                  {addr.address}, {addr.city}, {addr.province}
                </p>
                <div className='flex gap-2'>
                  <button
                    onClick={() => setAddressForm(toAddressForm(addr))}
                    className={secondaryButton}
                  >
                    Chỉnh Sửa
                  </button>
                  <button onClick={() => handleDeleteAddress(addr.id)} className={secondaryButton}>
                    Xóa
                  </button>
                  {!addr.is_default && (
                    <button onClick={() => handleSetDefault(addr)} className={secondaryButton}>
                      Đặt Mặc Định
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'payment' && (
        <div className='max-w-2xl space-y-6'>
          <div className='flex justify-between items-center'>
            <h2 className='text-xl font-bold'>Phương Thức Thanh Toán</h2>
            {!paymentForm && (
              <button
                onClick={() => setPaymentForm({ ...EMPTY_PAYMENT })}
                className={primaryButton}
              >
                + Thêm Phương Thức
              </button>
            )}
          </div>

          {paymentForm && (
            <form
              onSubmit={handlePaymentSubmit}
              className='bg-white p-6 rounded-lg shadow space-y-4'
            >
              <div>
                <label className='block text-sm font-semibold mb-2'>Loại</label>
                <select
                  value={paymentForm.type}
                  onChange={(e) => setPaymentForm((prev) => ({ ...prev, type: e.target.value }))}
                  className={inputClass}
                >
                  {Object.entries(PAYMENT_TYPE_LABEL).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              {field('Tên chủ tài khoản', 'holderName', paymentForm, setPaymentForm)}
              {paymentForm.type === 'card' && (
                <>
                  {field('Số thẻ', 'cardNumber', paymentForm, setPaymentForm, {
                    required: true,
                    inputMode: 'numeric',
                    autoComplete: 'off',
                    placeholder: '1234 5678 9012 3456',
                  })}
                  <div className='grid grid-cols-2 gap-4'>
                    {field('Tháng hết hạn', 'expiryMonth', paymentForm, setPaymentForm, {
                      type: 'number',
                      min: 1,
                      max: 12,
                    })}
                    {field('Năm hết hạn', 'expiryYear', paymentForm, setPaymentForm, {
                      type: 'number',
                      min: 2024,
                    })}
                  </div>
                  <p className='text-xs text-gray-500'>
                    Chỉ 4 số cuối của thẻ được lưu. AP Store không lưu số thẻ đầy đủ hay mã CVC.
                  </p>
                </>
              )}
              <div className='flex gap-2'>
                <button type='submit' disabled={loading} className={primaryButton}>
                  Lưu
                </button>
                <button
                  type='button'
                  onClick={() => setPaymentForm(null)}
                  className={secondaryButton}
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {paymentMethods.length === 0 && !loading && !paymentForm && (
            <p className='text-gray-500'>Chưa có phương thức thanh toán nào được lưu</p>
          )}
          {paymentMethods.map((method) => (
            <div
              key={method.id}
              className='bg-white p-4 rounded-lg shadow flex justify-between items-center'
            >
              <div>
                <p className='font-semibold'>
                  {PAYMENT_TYPE_LABEL[method.type]}
                  {method.last4 && ` •••• ${method.last4}`}
                </p>
                {method.holder_name && (
                  <p className='text-sm text-gray-600'>{method.holder_name}</p>
                )}
              </div>
              <button onClick={() => handleDeletePayment(method.id)} className={secondaryButton}>
                Xóa
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'security' && (
        <div className='max-w-2xl space-y-8'>
          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-xl font-bold mb-6'>Thay Đổi Mật Khẩu</h2>
            <form onSubmit={handlePasswordSubmit} className='space-y-4'>
              {field('Mật Khẩu Hiện Tại', 'currentPassword', passwordData, setPasswordData, {
                type: 'password',
                required: true,
                autoComplete: 'current-password',
              })}
              {field('Mật Khẩu Mới', 'newPassword', passwordData, setPasswordData, {
                type: 'password',
                required: true,
                minLength: 8,
                autoComplete: 'new-password',
              })}
              {field('Xác Nhận Mật Khẩu Mới', 'confirmPassword', passwordData, setPasswordData, {
                type: 'password',
                required: true,
                minLength: 8,
                autoComplete: 'new-password',
              })}
              <button type='submit' disabled={loading} className={`w-full ${primaryButton}`}>
                {loading ? 'Đang Cập Nhật...' : 'Thay Đổi Mật Khẩu'}
              </button>
            </form>
          </div>

          <div className='bg-white p-6 rounded-lg shadow'>
            <h2 className='text-xl font-bold mb-4'>Thiết Bị Đang Đăng Nhập</h2>
            <div className='divide-y'>
              {sessions.map((session) => (
                <div key={session.id} className='py-3 flex justify-between items-center gap-4'>
                  <div className='text-sm'>
                    <p className='font-semibold'>
                      {session.current ? 'Thiết bị này' : 'Thiết bị khác'}
                      {session.ip_address && ` • ${session.ip_address}`}
                    </p>
                    <p className='text-gray-500 line-clamp-1'>
                      {session.user_agent || 'Không rõ trình duyệt'}
                    </p>
                    <p className='text-gray-400 text-xs'>
                      Hoạt động: {new Date(session.last_active_at).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {!session.current && (
                    <button
                      onClick={() => handleLogoutSession(session.id)}
                      className={secondaryButton}
                    >
                      Đăng xuất
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
