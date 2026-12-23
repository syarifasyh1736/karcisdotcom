import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { LogOut, PlaneTakeoff, Ticket, UserRound } from 'lucide-react';
import { Logo } from './Logo';
import { initials, logout, useAuth } from '../lib/auth';
import { API_BASE, MAILPIT_URL } from '../lib/api';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function Layout() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <ScrollToTop />
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <Logo />
          <nav className="main-nav" aria-label="Navigasi utama">
            <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              <PlaneTakeoff size={17} aria-hidden="true" />
              <span>Cari tiket</span>
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}
            >
              <Ticket size={17} aria-hidden="true" />
              <span>Pesanan saya</span>
            </NavLink>
          </nav>
          <div className="header-account">
            {token && user ? (
              <>
                <Link to="/profile" className="account-chip" aria-label={`Profil ${user.name}`}>
                  <span className="avatar" aria-hidden="true">
                    {initials(user.name)}
                  </span>
                  <span className="account-name">{user.name}</span>
                </Link>
                <button type="button" className="logout-button" onClick={handleLogout} aria-label="Keluar dari akun">
                  <LogOut size={16} aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="button button--ghost button--sm">
                  Masuk
                </Link>
                <Link to="/register" className="button button--ink button--sm">
                  <UserRound size={16} aria-hidden="true" />
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Logo inverted />
            <p>
              Tiket pesawat tanpa drama. Cari jadwal, kunci harga, isi data penumpang, lalu bayar dalam satu alur
              yang jernih.
            </p>
          </div>
          <div className="footer-col">
            <h3>Jelajahi</h3>
            <Link to="/">Cari penerbangan</Link>
            <Link to="/orders">Pesanan saya</Link>
            <Link to="/profile">Profil</Link>
          </div>
          <div className="footer-col">
            <h3>Bantuan</h3>
            <a href={`${API_BASE}/swagger`} target="_blank" rel="noreferrer">
              Dokumentasi API
            </a>
            <a href={MAILPIT_URL} target="_blank" rel="noreferrer">
              Kotak masuk demo
            </a>
            <span className="footer-muted">Harga sudah termasuk pajak &amp; biaya</span>
          </div>
          <div className="footer-col footer-note">
            <h3>Catatan demo</h3>
            <p>
              Semua jadwal, kursi, dan pembayaran adalah simulasi. Tidak ada transaksi atau penerbangan nyata yang
              diproses.
            </p>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Karcis. Proyek demo.</span>
          <span className="footer-stamp">CGK · DPS · SUB · SIN · KUL</span>
        </div>
      </footer>
    </div>
  );
}
