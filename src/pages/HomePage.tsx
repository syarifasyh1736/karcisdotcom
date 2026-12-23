import { Link } from 'react-router';
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  CreditCard,
  FileCheck2,
  Luggage,
  Plane,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { FlightSearchForm, buildSearchUrl } from '../components/SearchForm';
import { DEFAULT_SEARCH, DEMO_ROUTES, cityOf, getAirport, type DemoRoute } from '../lib/airports';

function demoUrl(route: DemoRoute) {
  return buildSearchUrl({
    origin: route.origin,
    destination: route.destination,
    departure_date: route.date,
    passengers: 1,
    cabin_class: 'ECONOMY',
  });
}

export function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-orbit hero-orbit--one" aria-hidden="true" />
        <div className="hero-orbit hero-orbit--two" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              Tiket pesawat, dibuat jelas
            </p>
            <h1>
              Terbang tanpa
              <br />
              <em>ribet.</em>
            </h1>
            <p className="hero-lede">
              Bandingkan jadwal, kunci harga selama 15 menit, isi data penumpang, lalu bayar. Semua langkah ada di
              satu tempat—tanpa kejutan di akhir.
            </p>
            <div className="hero-points" aria-label="Keunggulan singkat">
              <span>
                <Clock3 size={16} aria-hidden="true" /> Harga dikunci 15 menit
              </span>
              <span>
                <FileCheck2 size={16} aria-hidden="true" /> E-tiket langsung terbit
              </span>
              <span>
                <ShieldCheck size={16} aria-hidden="true" /> Rincian harga transparan
              </span>
            </div>
          </div>

          <div className="hero-stub" aria-hidden="true">
            <div className="hero-stub-head">
              <span>E-tiket</span>
              <span>KRC · 001</span>
            </div>
            <div className="hero-stub-route">
              <div>
                <strong>CGK</strong>
                <span>Jakarta</span>
              </div>
              <span className="hero-stub-plane">
                <Plane size={26} />
              </span>
              <div className="hero-stub-route-end">
                <strong>DPS</strong>
                <span>Denpasar</span>
              </div>
            </div>
            <div className="hero-stub-meta">
              <div>
                <small>Penerbangan</small>
                <b>GA 401</b>
              </div>
              <div>
                <small>Berangkat</small>
                <b>08.00</b>
              </div>
              <div>
                <small>Kelas</small>
                <b>Ekonomi</b>
              </div>
            </div>
            <div className="hero-stub-perf" />
            <div className="hero-stub-foot">
              <div className="hero-barcode" />
              <span>20 DES 2026</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-search-section" aria-label="Pencarian penerbangan">
        <div className="container">
          <div className="search-card search-card--overlap">
            <div className="search-card-head">
              <div>
                <span className="kicker">Mulai dari sini</span>
                <h2>Mau terbang ke mana?</h2>
              </div>
              <span className="trip-tag">Sekali jalan</span>
            </div>
            <FlightSearchForm initial={DEFAULT_SEARCH} />
            <div className="search-card-demo">
              <span>Jadwal demo bawaan tersedia 20–21 Des 2026.</span>
              <div className="demo-routes-inline">
                {DEMO_ROUTES.map((route) => (
                  <Link key={`${route.origin}-${route.destination}`} to={demoUrl(route)} className="demo-pill">
                    {route.origin} → {route.destination}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section routes-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="kicker">Inspirasi perjalanan</span>
              <h2>Rute yang bisa langsung kamu cari</h2>
            </div>
            <p>
              Jadwal contoh sudah disiapkan di backend. Pilih salah satu untuk melihat hasil pencarian lengkap dengan
              harga dan sisa kursi.
            </p>
          </div>

          <div className="route-grid">
            {DEMO_ROUTES.map((route, index) => {
              const origin = getAirport(route.origin);
              const destination = getAirport(route.destination);
              return (
                <Link
                  key={`${route.origin}-${route.destination}-${route.date}`}
                  to={demoUrl(route)}
                  className={`route-card route-card--${index + 1}`}
                >
                  <div className="route-card-top">
                    <span className="route-date">{route.note}</span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </div>
                  <div className="route-card-codes">
                    <span>{route.origin}</span>
                    <span className="route-card-line" aria-hidden="true">
                      <Plane size={15} />
                    </span>
                    <span>{route.destination}</span>
                  </div>
                  <div className="route-card-cities">
                    <span>{cityOf(route.origin)}</span>
                    <span>{cityOf(route.destination)}</span>
                  </div>
                  <p className="route-card-airports">
                    {origin?.city} ke {destination?.city} · cek jadwal &amp; harga
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section steps-section">
        <div className="container">
          <div className="steps-layout">
            <div className="steps-intro">
              <span className="kicker">Empat langkah, selesai</span>
              <h2>Dari niat ke e-tiket, tanpa muter-muter.</h2>
              <p>
                Setiap langkah punya satu tugas. Kamu selalu tahu sedang di tahap mana dan apa yang perlu diisi
                berikutnya.
              </p>
              <Link to="/search?origin=CGK&destination=DPS&departure_date=2026-12-20&passengers=1&cabin_class=ECONOMY" className="button button--ink">
                Coba alurnya
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <ol className="steps-list">
              <li>
                <span className="steps-number">01</span>
                <div>
                  <h3>Cari &amp; bandingkan</h3>
                  <p>Urutkan berdasarkan harga, durasi, atau jam berangkat. Semua biaya sudah masuk di harga.</p>
                </div>
              </li>
              <li>
                <span className="steps-number">02</span>
                <div>
                  <h3>Kunci kursimu</h3>
                  <p>Begitu booking dibuat, harga dan kursi ditahan selama 15 menit.</p>
                </div>
              </li>
              <li>
                <span className="steps-number">03</span>
                <div>
                  <h3>Isi penumpang &amp; bayar</h3>
                  <p>Data penumpang harus sesuai jumlah booking. Pembayaran di sini adalah simulasi.</p>
                </div>
              </li>
              <li>
                <span className="steps-number">04</span>
                <div>
                  <h3>Terima e-tiket</h3>
                  <p>Setelah lunas, e-tiket dengan kode PNR dan QR langsung bisa dibuka dan dicetak.</p>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section features-section">
        <div className="container">
          <div className="feature-grid">
            <article className="feature-card feature-card--lead">
              <span className="feature-icon">
                <CreditCard size={22} aria-hidden="true" />
              </span>
              <h3>Harga jujur, rinciannya kelihatan.</h3>
              <p>
                Harga dasar, pajak, dan biaya ditampilkan terpisah. Total yang kamu lihat adalah total yang
                ditagihkan—tidak ada tambahan diam-diam.
              </p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">
                <Luggage size={22} aria-hidden="true" />
              </span>
              <h3>Info bagasi &amp; refund jelas</h3>
              <p>Kamu tahu batas bagasi dan apakah tiket bisa direfund sebelum memilih.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">
                <UsersRound size={22} aria-hidden="true" />
              </span>
              <h3>Data penumpang rapi</h3>
              <p>Dewasa, anak, atau bayi—semua tercatat dan tampil di e-tiket serta detail pesanan.</p>
            </article>
            <article className="feature-card">
              <span className="feature-icon">
                <BadgeCheck size={22} aria-hidden="true" />
              </span>
              <h3>Refund penuh saat batal</h3>
              <p>Pesanan lunas yang dibatalkan langsung tercatat refund penuh dalam simulasi ini.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band-inner">
          <div>
            <span className="kicker kicker--light">Siap berangkat?</span>
            <h2>Kursimu menunggu. Tiketmu tinggal beberapa klik.</h2>
          </div>
          <Link to="/search?origin=CGK&destination=DPS&departure_date=2026-12-20&passengers=1&cabin_class=ECONOMY" className="button button--sun button--lg">
            Cari penerbangan
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
