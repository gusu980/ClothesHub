import { Navigate, useLocation } from 'react-router-dom';
import { useMerchantStore } from '../store/merchantStore';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token } = useMerchantStore();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
