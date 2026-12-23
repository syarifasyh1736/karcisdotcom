import { Link } from 'react-router';
import { Plane } from 'lucide-react';

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className={`logo ${inverted ? 'logo--inverted' : ''}`} aria-label="Karcis — beranda">
      <span className="logo-mark" aria-hidden="true">
        <Plane size={18} strokeWidth={2.4} />
      </span>
      <span className="logo-word">
        karcis<span className="logo-dot">.</span>
      </span>
    </Link>
  );
}
