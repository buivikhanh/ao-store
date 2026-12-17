import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { validateEmail, validatePassword } from '../utils/validation';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validation
      if (!validateEmail(formData.email)) {
        throw new Error('Email không hợp lệ');
      }
      if (!formData.password) {
        throw new Error('Vui lòng nhập mật khẩu');
      }

      // Call login
      await login(formData.email, formData.password);
      
      // Remember me
      if (formData.rememberMe) {
        localStorage.setItem('rememberEmail', formData.email);
      } else {
        localStorage.removeItem('rememberEmail');
      }

      navigate('/');
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center py-12 px-4'>
      <div className='w-full max-w-md'>
        {/* Logo */}
        <div className='text-center mb-8'>
          <h1 className='text-4xl font-bold text-blue-600 mb-2'>AP Store</h1>
          <p className='text-gray-600'>Chào mừng trở lại</p>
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

          {/* Email */}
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

          {/* Password */}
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
              placeholder='••••••••'
            />
          </div>

          {/* Remember Me & Forgot Password */}
          <div className='flex items-center justify-between text-sm'>
            <label className='flex items-center gap-2 cursor-pointer'>
              <input
                type='checkbox'
                name='rememberMe'
                checked={formData.rememberMe}
                onChange={handleChange}
                className='w-4 h-4'
              />
              <span className='text-gray-700'>Ghi nhớ tôi</span>
            </label>
            <Link to='/forgot-password' className='text-blue-600 hover:text-blue-700 font-semibold'>
              Quên mật khẩu?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type='submit'
            disabled={loading}
            className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50 transition'
          >
            {loading ? 'Đang Đăng Nhập...' : 'Đăng Nhập'}
          </button>
        </form>

        {/* Register Link */}
        <p className='text-center mt-6 text-gray-700'>
          Chưa có tài khoản?{' '}
          <Link to='/register' className='text-blue-600 hover:text-blue-700 font-semibold'>
            Đăng Ký Ngay
          </Link>
        </p>
      </div>
    </div>
  );
}
