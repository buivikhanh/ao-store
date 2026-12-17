import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validatePassword } from '../utils/validation';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1); // 1: Info, 2: Password, 3: Verification
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Calculate password strength
    if (name === 'password') {
      let strength = 0;
      if (value.length >= 8) strength++;
      if (/[A-Z]/.test(value)) strength++;
      if (/[a-z]/.test(value)) strength++;
      if (/[0-9]/.test(value)) strength++;
      if (/[^A-Za-z0-9]/.test(value)) strength++;
      setPasswordStrength(strength);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Step 1: Validate info
      if (step === 1) {
        if (!formData.fullName.trim()) {
          throw new Error('Vui lòng nhập họ tên');
        }
        if (!validateEmail(formData.email)) {
          throw new Error('Email không hợp lệ');
        }
        setStep(2);
        return;
      }

      // Step 2: Validate password
      if (step === 2) {
        if (!validatePassword(formData.password)) {
          throw new Error(
            'Mật khẩu phải ít nhất 8 ký tự, chứa chữ hoa, chữ thường, số và ký tự đặc biệt'
          );
        }
        if (formData.password !== formData.confirmPassword) {
          throw new Error('Mật khẩu không khớp');
        }
        if (!formData.agreeTerms) {
          throw new Error('Vui lòng đồng ý với Điều khoản Dịch vụ');
        }
        setStep(3);
        return;
      }

      // Step 3: Register
      if (step === 3) {
        await register({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
        });
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return 'bg-red-500';
    if (passwordStrength === 2) return 'bg-yellow-500';
    if (passwordStrength === 3) return 'bg-blue-500';
    if (passwordStrength === 4) return 'bg-green-500';
    return 'bg-green-600';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 1) return 'Yếu';
    if (passwordStrength === 2) return 'Trung bình';
    if (passwordStrength === 3) return 'Khá';
    if (passwordStrength === 4) return 'Mạnh';
    return 'Rất mạnh';
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center py-12 px-4'>
      <div className='w-full max-w-md'>
        {/* Logo */}
        <div className='text-center mb-8'>
          <h1 className='text-4xl font-bold text-blue-600 mb-2'>AP Store</h1>
          <p className='text-gray-600'>Tạo tài khoản mới</p>
        </div>

        {/* Step Indicator */}
        <div className='flex justify-between mb-8'>
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                s <= step
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-300 text-gray-600'
              }`}
            >
              {s}
            </div>
          ))}
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className='bg-white p-8 rounded-lg shadow-lg space-y-6'
        >
          {/* Error Message */}
          {error && (
            <div className='p-4 bg-red-100 text-red-800 rounded-lg text-sm'>
              {error}
            </div>
          )}

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <>
              <div>
                <label className='block text-sm font-semibold mb-2 text-gray-700'>
                  Họ Tên
                </label>
                <input
                  type='text'
                  name='fullName'
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='Nhập họ tên đầy đủ'
                />
              </div>

              <div>
                <label className='block text-sm font-semibold mb-2 text-gray-700'>
                  Email
                </label>
                <input
                  type='email'
                  name='email'
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='example@email.com'
                />
              </div>
            </>
          )}

          {/* Step 2: Password */}
          {step === 2 && (
            <>
              <div>
                <label className='block text-sm font-semibold mb-2 text-gray-700'>
                  Mật Khẩu
                </label>
                <input
                  type='password'
                  name='password'
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='Ít nhất 8 ký tự'
                />
                {formData.password && (
                  <div className='mt-2'>
                    <div className='flex items-center justify-between text-xs mb-1'>
                      <span className='text-gray-600'>Độ mạnh mật khẩu:</span>
                      <span className={`font-semibold ${
                        passwordStrength <= 1 ? 'text-red-600' :
                        passwordStrength === 2 ? 'text-yellow-600' :
                        passwordStrength === 3 ? 'text-blue-600' :
                        'text-green-600'
                      }`}>
                        {getPasswordStrengthText()}
                      </span>
                    </div>
                    <div className='w-full h-2 bg-gray-200 rounded-full overflow-hidden'>
                      <div
                        className={`h-full ${getPasswordStrengthColor()} transition-all`}
                        style={{
                          width: `${(passwordStrength / 5) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className='block text-sm font-semibold mb-2 text-gray-700'>
                  Xác Nhận Mật Khẩu
                </label>
                <input
                  type='password'
                  name='confirmPassword'
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                  placeholder='Nhập lại mật khẩu'
                />
              </div>

              <div className='p-3 bg-blue-50 rounded-lg text-xs text-gray-700 space-y-1'>
                <p className='font-semibold mb-2'>Yêu cầu mật khẩu:</p>
                <ul className='space-y-1'>
                  <li className={formData.password.length >= 8 ? 'text-green-600' : ''}>
                    ✓ Ít nhất 8 ký tự
                  </li>
                  <li className={/[A-Z]/.test(formData.password) ? 'text-green-600' : ''}>
                    ✓ Chứa ít nhất 1 chữ hoa
                  </li>
                  <li className={/[a-z]/.test(formData.password) ? 'text-green-600' : ''}>
                    ✓ Chứa ít nhất 1 chữ thường
                  </li>
                  <li className={/[0-9]/.test(formData.password) ? 'text-green-600' : ''}>
                    ✓ Chứa ít nhất 1 số
                  </li>
                </ul>
              </div>

              <label className='flex items-start gap-3 cursor-pointer'>
                <input
                  type='checkbox'
                  name='agreeTerms'
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className='w-4 h-4 mt-1'
                />
                <span className='text-sm text-gray-700'>
                  Tôi đồng ý với{' '}
                  <a href='#' className='text-blue-600 hover:text-blue-700 font-semibold'>
                    Điều khoản Dịch vụ
                  </a>{' '}
                  và{' '}
                  <a href='#' className='text-blue-600 hover:text-blue-700 font-semibold'>
                    Chính sách Bảo mật
                  </a>
                </span>
              </label>
            </>
          )}

          {/* Step 3: Verification */}
          {step === 3 && (
            <div className='text-center space-y-4'>
              <div className='text-5xl mb-4'>✓</div>
              <h2 className='text-xl font-bold text-gray-800'>
                Đăng ký thành công!
              </h2>
              <p className='text-gray-600'>
                Chúng tôi đã gửi email xác nhận tới{' '}
                <strong>{formData.email}</strong>
              </p>
              <p className='text-sm text-gray-500'>
                Vui lòng kiểm tra email của bạn để xác nhận tài khoản
              </p>
            </div>
          )}

          {/* Buttons */}
          <div className='flex gap-3 pt-4'>
            {step > 1 && (
              <button
                type='button'
                onClick={() => setStep(step - 1)}
                className='flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-semibold transition'
              >
                Quay Lại
              </button>
            )}
            <button
              type='submit'
              disabled={loading}
              className={`${
                step > 1 ? 'flex-1' : 'w-full'
              } px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50 transition`}
            >
              {loading
                ? 'Đang Xử Lý...'
                : step === 1
                ? 'Tiếp Tục'
                : step === 2
                ? 'Đăng Ký'
                : 'Hoàn Thành'}
            </button>
          </div>
        </form>

        {/* Login Link */}
        {step !== 3 && (
          <p className='text-center mt-6 text-gray-700'>
            Đã có tài khoản?{' '}
            <Link to='/login' className='text-blue-600 hover:text-blue-700 font-semibold'>
              Đăng Nhập Ngay
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
