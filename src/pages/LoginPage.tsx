import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Plane, ShieldCheck, UserRound } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { saveLogin, useAuth } from '../lib/auth';
import { ErrorNotice } from '../components/ui';

function safeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '';
  return raw;
}

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const stateMessage = (location.state as { message?: string } | null)?.message ?? '';
  const redirect = safeRedirect(searchParams.get('redirect'));
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const loginMutation = useMutation({
    mutationFn: () => api.login({ username: username.trim(), password }),
    onSuccess: (result) => {
      saveLogin(result.data);
      navigate(redirect || '/orders', { replace: true });
    },
  });

  if (token) {
    return <Navigate to={redirect || '/orders'} replace />;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setFormError('Masukkan username dan password.');
      return;
    }
    setFormError('');
    loginMutation.mutate();
  }

  const error = loginMutation.error;
  const errorMessage =
    error instanceof ApiError
      ? error.status === 401
        ? 'Username atau password tidak cocok. Periksa lalu coba lagi.'
        : error.message
      : error
        ? 'Belum bisa masuk. Coba lagi sebentar lagi.'
        : '';

  const registerLink = redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register';

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        <section className="auth-panel">
          <span className="kicker">Selamat datang kembali</span>
          <h1>Masuk ke Karcis</h1>
          <p className="auth-lede">Lanjutkan pesanan, bayar booking yang tertunda, dan buka e-tiketmu.</p>

          {stateMessage ? (
            <div className="inline-notice inline-notice--success inline-notice--compact" role="status">
              <LockKeyhole size={17} aria-hidden="true" />
              <p>{stateMessage}</p>
            </div>
          ) : null}

          {redirect ? (
            <div className="inline-notice inline-notice--info inline-notice--compact">
              <LockKeyhole size={17} aria-hidden="true" />
              <p>Masuk dulu, lalu kamu akan diarahkan kembali ke halaman yang kamu tuju.</p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="field">
              <label htmlFor="login-username" className="field-label">
                Username
              </label>
              <div className="input-with-icon">
                <UserRound size={17} aria-hidden="true" />
                <input
                  id="login-username"
                  className="input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  placeholder="username kamu"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="login-password" className="field-label">
                Password
              </label>
              <div className="input-with-icon input-with-icon--action">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  id="login-password"
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  placeholder="password kamu"
                  required
                />
                <button
                  type="button"
                  className="input-icon-button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {formError ? (
              <p className="form-error" role="alert">
                {formError}
              </p>
            ) : null}
            {errorMessage ? <ErrorNotice title="Belum berhasil masuk" message={errorMessage} /> : null}

            <button type="submit" className="button button--primary button--lg button--full" disabled={loginMutation.isPending}>
              {loginMutation.isPending ? 'Memeriksa akun…' : 'Masuk'}
              {!loginMutation.isPending ? <ArrowRight size={18} aria-hidden="true" /> : null}
            </button>
          </form>

          <p className="auth-switch">
            Belum punya akun?{' '}
            <Link to={registerLink} className="text-link">
              Daftar sekarang
            </Link>
          </p>
        </section>

        <aside className="auth-visual" aria-label="Informasi Karcis">
          <div className="auth-visual-badge">
            <Plane size={20} aria-hidden="true" />
          </div>
          <span className="kicker kicker--light">Satu akun, semua tiket</span>
          <h2>Pesanan, pembayaran, dan e-tiket ada di satu tempat.</h2>
          <ul className="auth-points">
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Harga dikunci 15 menit setelah booking dibuat.</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>E-tiket dengan QR langsung terbit setelah pembayaran lunas.</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Pembayaran dan refund di demo ini sepenuhnya simulasi.</span>
            </li>
          </ul>
          <div className="auth-visual-stub" aria-hidden="true">
            <span>CGK</span>
            <span className="auth-visual-line" />
            <Plane size={18} />
            <span className="auth-visual-line" />
            <span>DPS</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
