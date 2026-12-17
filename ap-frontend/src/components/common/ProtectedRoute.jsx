import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

// `roles` restricts access to specific roles; `adminOnly` is a shortcut for roles={['admin']}
export default function ProtectedRoute({ children, adminOnly = false, roles }) {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <div className='text-center'>
          <div className='inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4' />
          <p className='text-gray-600'>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' replace />;
  }

  const allowed = adminOnly ? ['admin'] : roles;
  if (allowed && !allowed.includes(user?.role)) {
    return <Navigate to='/' replace />;
  }

  return children;
}
