import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import authService from '../services/authService';
import { getErrorMessage } from '../services/api';
import { validateEmail, validatePassword } from '../utils/validation';

const inputClass =
  'w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500';

function Shell({ title, children }) {
  return (
    <div className='flex items-center justify-center py-12 px-4'>
      <div className='w-full max-w-md bg-white p-8 rounded-lg shadow-lg space-y-6'>
        <h1 className='text-2xl font-bold text-center'>{title}</h1>
        {children}
        <p className='text-center text-sm'>
          <Link to='/login' className='text-blue-600 hover:text-blue-700 font-semibold'>
            Quay lại đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ text: '', ok: true });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setStatus({ text: 'Email không hợp lệ', ok: false });
      return;
    }
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setStatus({
        text: 'Nếu email tồn tại, chúng tôi đã gửi liên kết đặt lại mật khẩu.',
        ok: true,
      });
    } catch (error) {
      setStatus({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell title='Quên mật khẩu'>
      <form onSubmit={handleSubmit} className='space-y-4'>
        {status.text && (
          <div
            className={`p-3 rounded-lg text-sm ${status.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
          >
            {status.text}
          </div>
        )}
        <input
          type='email'
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='Email đã đăng ký'
          required
          className={inputClass}
        />
        <button
          type='submit'
          disabled={loading}
          className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50'
        >
          {loading ? 'Đang gửi...' : 'Gửi liên kết đặt lại'}
        </button>
      </form>
    </Shell>
  );
}

export function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [status, setStatus] = useState({ text: '', ok: true });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword(password)) {
      setStatus({ text: 'Mật khẩu phải ít nhất 8 ký tự', ok: false });
      return;
    }
    if (password !== confirm) {
      setStatus({ text: 'Mật khẩu xác nhận không khớp', ok: false });
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      setStatus({ text: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập.', ok: true });
    } catch (error) {
      setStatus({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell title='Đặt lại mật khẩu'>
      {!token ? (
        <p className='text-sm text-red-700'>Liên kết không hợp lệ.</p>
      ) : (
        <form onSubmit={handleSubmit} className='space-y-4'>
          {status.text && (
            <div
              className={`p-3 rounded-lg text-sm ${status.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
            >
              {status.text}
            </div>
          )}
          <input
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder='Mật khẩu mới'
            autoComplete='new-password'
            required
            className={inputClass}
          />
          <input
            type='password'
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder='Xác nhận mật khẩu mới'
            autoComplete='new-password'
            required
            className={inputClass}
          />
          <button
            type='submit'
            disabled={loading}
            className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50'
          >
            {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
          </button>
        </form>
      )}
    </Shell>
  );
}

export function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const [status, setStatus] = useState({ text: '', ok: true });
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      await authService.verifyEmail(token);
      setStatus({ text: 'Email đã được xác thực.', ok: true });
    } catch (error) {
      setStatus({ text: getErrorMessage(error), ok: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Shell title='Xác thực email'>
      {status.text && (
        <div
          className={`p-3 rounded-lg text-sm ${status.ok ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
        >
          {status.text}
        </div>
      )}
      {token ? (
        <button
          onClick={handleVerify}
          disabled={loading}
          className='w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50'
        >
          {loading ? 'Đang xác thực...' : 'Xác thực email của tôi'}
        </button>
      ) : (
        <p className='text-sm text-red-700'>Liên kết không hợp lệ.</p>
      )}
    </Shell>
  );
}
