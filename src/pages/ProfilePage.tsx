import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Image as ImageIcon,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { api, MAILPIT_URL, type User } from '../lib/api';
import { initials, logout, saveUser } from '../lib/auth';
import { formatTimestamp } from '../lib/format';
import { ErrorNotice, LoadingBlock } from '../components/ui';

export function ProfilePage() {
  const profileQuery = useQuery({
    queryKey: ['users', 'current'],
    queryFn: ({ signal }) => api.currentUser(signal),
  });

  if (profileQuery.isLoading) {
    return (
      <div className="container page-pad">
        <LoadingBlock label="Memuat profil…" />
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <div className="container page-pad">
        <ErrorNotice
          title="Profil tidak bisa dimuat"
          message={(profileQuery.error as Error | null)?.message ?? 'Terjadi kendala saat mengambil profil.'}
          onRetry={() => {
            void profileQuery.refetch();
          }}
        />
      </div>
    );
  }

  return <ProfileEditor key={profileQuery.data.data.id} initial={profileQuery.data.data} />;
}

function ProfileEditor({ initial }: { initial: User }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio ?? '');
  const [avatarUrl, setAvatarUrl] = useState(initial.avatar_url ?? '');
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [imageFailed, setImageFailed] = useState(false);

  const updateProfileMutation = useMutation({
    mutationFn: () =>
      api.updateCurrentUser({
        name: name.trim(),
        bio: bio.trim(),
        avatar_url: avatarUrl.trim(),
      }),
    onSuccess: async (result) => {
      saveUser(result.data);
      setProfileNotice('Profil berhasil diperbarui.');
      setProfileError('');
      await queryClient.invalidateQueries({ queryKey: ['users', 'current'] });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: () =>
      api.updateCurrentUser({
        name: initial.name,
        current_password: currentPassword,
        password: newPassword,
      }),
    onSuccess: () => {
      logout();
      navigate('/login', {
        replace: true,
        state: { message: 'Password berhasil diperbarui. Silakan masuk kembali dengan password baru.' },
      });
    },
  });

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setProfileError('Nama tidak boleh kosong.');
      return;
    }
    if (bio.trim().length > 150) {
      setProfileError('Bio maksimal 150 karakter.');
      return;
    }
    if (avatarUrl.trim() && !/^https?:\/\/.+/i.test(avatarUrl.trim())) {
      setProfileError('URL avatar harus diawali http:// atau https://.');
      return;
    }
    setProfileError('');
    setProfileNotice('');
    updateProfileMutation.mutate();
  }

  function savePassword(event: FormEvent) {
    event.preventDefault();
    if (!currentPassword) {
      setPasswordError('Masukkan password saat ini.');
      return;
    }
    if (newPassword.length < 12) {
      setPasswordError('Password baru minimal 12 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi password baru belum sama.');
      return;
    }
    setPasswordError('');
    changePasswordMutation.mutate();
  }

  const previewUrl = avatarUrl.trim();
  const showImage = Boolean(previewUrl) && !imageFailed;

  return (
    <div className="page page--profile">
      <div className="container page-pad">
        <div className="page-head">
          <span className="kicker">Akun kamu</span>
          <h1>Profil saya</h1>
          <p className="page-lede">Atur informasi yang tampil di akun Karcis dan perbarui password secara berkala.</p>
        </div>

        <div className="profile-layout">
          <aside className="profile-summary">
            <div className="profile-card">
              <span className="profile-avatar" aria-hidden="true">
                {initials(name || initial.name)}
                {showImage ? (
                  <img
                    src={previewUrl}
                    alt=""
                    onError={() => setImageFailed(true)}
                  />
                ) : null}
              </span>
              <h2>{name || initial.name}</h2>
              <span className="profile-username">@{initial.username}</span>

              <dl className="summary-list summary-list--tight">
                <div>
                  <dt>
                    <Mail size={14} aria-hidden="true" /> Email
                  </dt>
                  <dd>{initial.email}</dd>
                </div>
                <div>
                  <dt>
                    <ShieldCheck size={14} aria-hidden="true" /> Status email
                  </dt>
                  <dd>
                    {initial.email_verified_at ? (
                      <span className="verified-label">
                        <BadgeCheck size={15} aria-hidden="true" /> Terverifikasi
                      </span>
                    ) : (
                      'Belum terverifikasi'
                    )}
                  </dd>
                </div>
                <div>
                  <dt>
                    <CalendarDays size={14} aria-hidden="true" /> Bergabung
                  </dt>
                  <dd>{formatTimestamp(initial.created_at)}</dd>
                </div>
              </dl>
              {bio.trim() ? <p className="profile-bio">{bio.trim()}</p> : null}
            </div>
            <div className="aside-card aside-card--plain">
              <h3>Email verifikasi</h3>
              <p>
                Saat mendaftar, backend mengirim link verifikasi ke kotak masuk demo (Mailpit). Email yang belum
                terverifikasi tetap bisa masuk pada konfigurasi demo ini.
              </p>
              <a href={MAILPIT_URL} target="_blank" rel="noreferrer" className="text-link">
                Buka Mailpit demo
              </a>
            </div>
          </aside>

          <div className="profile-main">
            <section className="content-card">
              <div className="card-heading">
                <div>
                  <span className="kicker">Informasi publik</span>
                  <h2>Data profil</h2>
                </div>
                <UserRound size={22} aria-hidden="true" />
              </div>

              <form onSubmit={saveProfile} className="auth-form" noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="profile-name" className="field-label">
                      Nama lengkap
                    </label>
                    <input
                      id="profile-name"
                      className="input"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      maxLength={100}
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="profile-username" className="field-label">
                      Username
                    </label>
                    <input id="profile-username" className="input" value={initial.username} disabled readOnly />
                    <span className="field-hint">Username tidak dapat diubah.</span>
                  </div>
                  <div className="field form-grid-span">
                    <label htmlFor="profile-bio" className="field-label">
                      Bio singkat
                    </label>
                    <textarea
                      id="profile-bio"
                      className="input textarea"
                      rows={3}
                      maxLength={150}
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      placeholder="Ceritakan sedikit tentang rencana perjalananmu"
                    />
                    <span className="field-hint">{bio.length}/150 karakter</span>
                  </div>
                  <div className="field form-grid-span">
                    <label htmlFor="profile-avatar" className="field-label">
                      URL avatar <span className="optional">(opsional)</span>
                    </label>
                    <div className="input-with-icon">
                      <ImageIcon size={17} aria-hidden="true" />
                      <input
                        id="profile-avatar"
                        className="input"
                        value={avatarUrl}
                        onChange={(event) => {
                          setAvatarUrl(event.target.value);
                          setImageFailed(false);
                        }}
                        placeholder="https://contoh.com/foto.jpg"
                        maxLength={2048}
                        inputMode="url"
                      />
                    </div>
                    <span className="field-hint">Harus berupa URL http:// atau https:// yang valid.</span>
                  </div>
                </div>

                {profileError ? (
                  <p className="form-error" role="alert">
                    {profileError}
                  </p>
                ) : null}
                {profileNotice ? (
                  <div className="inline-notice inline-notice--success" role="status">
                    <Check size={18} aria-hidden="true" />
                    <p>{profileNotice}</p>
                  </div>
                ) : null}
                {updateProfileMutation.isError ? (
                  <ErrorNotice message={(updateProfileMutation.error as Error).message} />
                ) : null}

                <div className="form-actions">
                  <button type="submit" className="button button--primary" disabled={updateProfileMutation.isPending}>
                    <Save size={17} aria-hidden="true" />
                    {updateProfileMutation.isPending ? 'Menyimpan…' : 'Simpan profil'}
                  </button>
                </div>
              </form>
            </section>

            <section className="content-card">
              <div className="card-heading">
                <div>
                  <span className="kicker">Keamanan akun</span>
                  <h2>Ubah password</h2>
                </div>
                <KeyRound size={22} aria-hidden="true" />
              </div>
              <p className="card-lede">
                Setelah password berhasil diubah, semua sesi lama akan dicabut dan kamu perlu masuk kembali.
              </p>

              <form onSubmit={savePassword} className="auth-form" noValidate>
                <div className="form-grid">
                  <div className="field form-grid-span">
                    <label htmlFor="current-password" className="field-label">
                      Password saat ini
                    </label>
                    <input
                      id="current-password"
                      className="input"
                      type="password"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="new-password" className="field-label">
                      Password baru
                    </label>
                    <input
                      id="new-password"
                      className="input"
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      placeholder="minimal 12 karakter"
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="confirm-new-password" className="field-label">
                      Ulangi password baru
                    </label>
                    <input
                      id="confirm-new-password"
                      className="input"
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </div>
                </div>

                {passwordError ? (
                  <p className="form-error" role="alert">
                    {passwordError}
                  </p>
                ) : null}
                {changePasswordMutation.isError ? (
                  <ErrorNotice
                    title="Password belum berubah"
                    message={
                      (changePasswordMutation.error as { status?: number }).status === 401
                        ? 'Password saat ini tidak cocok.'
                        : (changePasswordMutation.error as Error).message
                    }
                  />
                ) : null}

                <div className="form-actions">
                  <button type="submit" className="button button--ink" disabled={changePasswordMutation.isPending}>
                    <KeyRound size={17} aria-hidden="true" />
                    {changePasswordMutation.isPending ? 'Memperbarui…' : 'Perbarui password'}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
