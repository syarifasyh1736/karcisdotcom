import { Link } from 'react-router';
import { Compass, Home, Search } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container page-pad">
      <div className="not-found">
        <span className="not-found-code" aria-hidden="true">
          404
        </span>
        <span className="state-icon" aria-hidden="true">
          <Compass size={28} />
        </span>
        <h1>Sepertinya kamu tersesat di terminal yang salah.</h1>
        <p>Halaman yang kamu cari tidak ada atau sudah dipindahkan. Mari kembali ke jalur yang benar.</p>
        <div className="inline-actions inline-actions--center">
          <Link to="/" className="button button--primary">
            <Home size={17} aria-hidden="true" /> Ke beranda
          </Link>
          <Link to="/orders" className="button button--outline">
            <Search size={17} aria-hidden="true" /> Lihat pesanan
          </Link>
        </div>
      </div>
    </div>
  );
}
