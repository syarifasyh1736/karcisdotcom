import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../lib/auth';
import { LockKeyhole } from 'lucide-react';

export function RequireAuth() {
  const { token } = useAuth();
  const location = useLocation();

  if (!token) {
    const redirect = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirect}`} replace />;
  }

  return <Outlet />;
}

export function AuthRequiredNotice({ redirect }: { redirect: string }) {
  return (
    <div className="inline-notice inline-notice--info">
      <LockKeyhole size={18} aria-hidden="true" />
      <div>
        <strong>Masuk dulu untuk melanjutkan.</strong>
        <p>
          Kamu akan diarahkan ke halaman masuk, lalu kembali ke <code>{redirect}</code>.
        </p>
      </div>
    </div>
  );
}
