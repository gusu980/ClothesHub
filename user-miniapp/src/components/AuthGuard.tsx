import { Navigate, useLocation } from 'react-router-dom';
import { useUserStore } from '../store/userStore';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token } = useUserStore();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
