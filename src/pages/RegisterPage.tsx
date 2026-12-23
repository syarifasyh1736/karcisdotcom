import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Ticket,
  UserRound,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { saveLogin, useAuth } from '../lib/auth';
import { ErrorNotice } from '../components/ui';

function safeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '';
  return raw;
}

export function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const redirect = safeRedirect(searchParams.get('redirect'));

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const registerMutation = useMutation({
    mutationFn: async () => {
      await api.register({
        name: name.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
      });
      const login = await api.login({ username: username.trim(), password });
      return login.data;
    },
    onSuccess: (login) => {
      saveLogin(login);
      navigate(redirect || '/orders', { replace: true });
    },
  });

  if (token) {
    return <Navigate to={redirect || '/orders'} replace />;
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !username.trim() || !email.trim()) {
      setFormError('Lengkapi nama, username, dan email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Format email belum benar. Contoh: nama@email.com.');
      return;
    }
    if (password.length < 12) {
      setFormError('Password minimal 12 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Konfirmasi password belum sama.');
      return;
    }
    setFormError('');
    registerMutation.mutate();
  }

  const error = registerMutation.error;
  let errorMessage = '';
  if (error instanceof ApiError) {
    errorMessage =
      error.status === 409
        ? 'Username atau email sudah terdaftar. Coba yang lain, atau langsung masuk.'
        : error.message;
  } else if (error) {
    errorMessage = 'Pendaftaran belum berhasil. Coba lagi sebentar lagi.';
  }

  const loginLink = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login';

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        <section className="auth-panel auth-panel--wide">
          <span className="kicker">Buat akun baru</span>
          <h1>Mulai pesan tiket di Karcis</h1>
          <p className="auth-lede">
            Cukup isi data dasar. Setelah daftar, kamu langsung masuk dan bisa melanjutkan pencarian penerbangan.
          </p>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="register-name" className="field-label">
                  Nama lengkap
                </label>
                <div className="input-with-icon">
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    id="register-name"
                    className="input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    placeholder="Contoh: Sari Wijaya"
                    maxLength={100}
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="register-username" className="field-label">
                  Username
                </label>
                <div className="input-with-icon">
                  <Ticket size={17} aria-hidden="true" />
                  <input
                    id="register-username"
                    className="input"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    placeholder="huruf, angka, tanpa spasi"
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <div className="field form-grid-span">
                <label htmlFor="register-email" className="field-label">
                  Email
                </label>
                <div className="input-with-icon">
                  <Mail size={17} aria-hidden="true" />
                  <input
                    id="register-email"
                    className="input"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    placeholder="nama@email.com"
                    maxLength={255}
                    inputMode="email"
                    required
                  />
                </div>
                <span className="field-hint">Link verifikasi email akan dikirim ke Mailpit demo.</span>
              </div>

              <div className="field">
                <label htmlFor="register-password" className="field-label">
                  Password
                </label>
                <div className="input-with-icon input-with-icon--action">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input
                    id="register-password"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="minimal 12 karakter"
                    minLength={12}
                    maxLength={100}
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

              <div className="field">
                <label htmlFor="register-confirm" className="field-label">
                  Ulangi password
                </label>
                <div className="input-with-icon">
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input
                    id="register-confirm"
                    className="input"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="ketik ulang password"
                    required
                  />
                </div>
              </div>
            </div>

            <ul className="password-rules">
              <li className={password.length >= 12 ? 'is-ok' : ''}>
                <Check size={14} aria-hidden="true" /> Minimal 12 karakter
              </li>
              <li className={password.length > 0 && password === confirmPassword ? 'is-ok' : ''}>
                <Check size={14} aria-hidden="true" /> Dua password sama
              </li>
            </ul>

            {formError ? (
              <p className="form-error" role="alert">
                {formError}
              </p>
            ) : null}
            {errorMessage ? <ErrorNotice title="Pendaftaran belum berhasil" message={errorMessage} /> : null}

            <button
              type="submit"
              className="button button--primary button--lg button--full"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? 'Membuat akun…' : 'Daftar & masuk'}
              {!registerMutation.isPending ? <ArrowRight size={18} aria-hidden="true" /> : null}
            </button>
          </form>

          <p className="auth-switch">
            Sudah punya akun?{' '}
            <Link to={loginLink} className="text-link">
              Masuk di sini
            </Link>
          </p>
        </section>

        <aside className="auth-visual" aria-label="Informasi pendaftaran">
          <div className="auth-visual-badge">
            <Ticket size={20} aria-hidden="true" />
          </div>
          <span className="kicker kicker--light">Kenapa daftar?</span>
          <h2>Simpan pesanan dan buka e-tiket kapan pun kamu butuh.</h2>
          <ul className="auth-points">
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Riwayat pesanan tersimpan di akunmu.</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Booking yang belum dibayar bisa dilanjutkan selama 15 menit.</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Pembatalan pesanan lunas tercatat sebagai refund penuh.</span>
            </li>
          </ul>
          <div className="auth-visual-note">
            <strong>Catatan demo</strong>
            <p>
              Semua data penerbangan dan pembayaran adalah tiruan. Jangan gunakan data pribadi atau password asli.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
