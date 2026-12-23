import { useNavigate, useParams, useSearchParams } from 'react-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  LockKeyhole,
  Plane,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { api } from '../lib/api';
import { airlineName, cityOf, getAirport } from '../lib/airports';
import {
  cabinLabel,
  formatCalendarDate,
  formatDuration,
  formatIDR,
  formatTime,
  timeZoneLabel,
} from '../lib/format';
import { useAuth } from '../lib/auth';
import { buildSearchUrl } from '../components/SearchForm';
import { BackLink, ErrorNotice, LoadingBlock, StepRail } from '../components/ui';

export function BookingPage() {
  const { scheduleId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const date = searchParams.get('date') ?? '';
  const passengers = Math.min(9, Math.max(1, Number(searchParams.get('passengers') ?? '1') || 1));
  const cabinClass = searchParams.get('cabin_class') === 'BUSINESS' ? 'BUSINESS' : 'ECONOMY';
  const numericId = Number(scheduleId);
  const validId = Number.isFinite(numericId) && numericId > 0;

  const fareQuery = useQuery({
    queryKey: ['flights', 'fare', scheduleId, date, passengers, cabinClass],
    queryFn: ({ signal }) =>
      api.getFare(
        scheduleId,
        { date: date || undefined, passengers, cabin_class: cabinClass },
        signal,
      ),
    enabled: validId,
  });

  const bookingMutation = useMutation({
    mutationFn: () =>
      api.createBooking({
        schedule_id: numericId,
        passenger_count: passengers,
        cabin_class: cabinClass,
      }),
    onSuccess: (result) => {
      navigate(`/checkout/${result.data.code}`);
    },
  });

  const fare = fareQuery.data?.data;

  function handleContinue() {
    if (!fare) return;
    if (!token) {
      navigate(`/login?redirect=${encodeURIComponent(`/flights/${scheduleId}${window.location.search}`)}`);
      return;
    }
    bookingMutation.mutate();
  }

  const backUrl = fare
    ? buildSearchUrl({
        origin: fare.origin_code,
        destination: fare.destination_code,
        departure_date: fare.date || date || '2026-12-20',
        passengers: fare.passengers,
        cabin_class: fare.cabin_class === 'BUSINESS' ? 'BUSINESS' : 'ECONOMY',
      })
    : '/';

  if (!validId) {
    return (
      <div className="container page-pad">
        <ErrorNotice message="Nomor jadwal penerbangan tidak valid." />
        <BackLink to="/">Kembali ke beranda</BackLink>
      </div>
    );
  }

  return (
    <div className="page page--booking">
      <div className="container page-pad">
        <BackLink to={backUrl}>Kembali ke hasil pencarian</BackLink>
        <div className="page-head">
          <span className="kicker">Detail penerbangan</span>
          <h1>Konfirmasi penerbangan</h1>
          <p className="page-lede">Periksa jadwal dan harga, lalu kunci kursimu.</p>
        </div>
        <StepRail current={1} />

        {fareQuery.isLoading ? <LoadingBlock label="Memuat detail harga…" /> : null}

        {fareQuery.isError ? (
          <ErrorNotice
            title="Detail penerbangan tidak bisa dimuat"
            message={(fareQuery.error as Error).message}
            onRetry={() => {
              void fareQuery.refetch();
            }}
          />
        ) : null}

        {fare ? (
          <div className="booking-layout">
            <div className="booking-main">
              <article className="ticket-panel">
                <div className="ticket-panel-head">
                  <div className="airline-lockup">
                    <span className="airline-monogram" aria-hidden="true">
                      {fare.airline_code}
                    </span>
                    <div>
                      <strong>{airlineName(fare.airline_code)}</strong>
                      <span>
                        {fare.flight_number} · {cabinLabel(fare.cabin_class)} · {fare.fare_basis_code}
                      </span>
                    </div>
                  </div>
                  <span className="cabin-tag">{cabinLabel(fare.cabin_class)}</span>
                </div>

                <div className="fare-route">
                  <div className="fare-point">
                    <span className="fare-time">{formatTime(fare.departure_at, fare.origin_code)}</span>
                    <strong>{fare.origin_code}</strong>
                    <span>{cityOf(fare.origin_code)}</span>
                    <small>{getAirport(fare.origin_code)?.name}</small>
                    <em>{timeZoneLabel(fare.origin_code)}</em>
                  </div>

                  <div className="fare-duration" aria-hidden="true">
                    <span>{formatDuration(fare.duration_minutes)}</span>
                    <div className="fare-duration-line">
                      <span className="fare-dot" />
                      <Plane size={18} />
                      <span className="fare-dot" />
                    </div>
                    <small>Penerbangan langsung</small>
                  </div>

                  <div className="fare-point fare-point--end">
                    <span className="fare-time">{formatTime(fare.arrival_at, fare.destination_code)}</span>
                    <strong>{fare.destination_code}</strong>
                    <span>{cityOf(fare.destination_code)}</span>
                    <small>{getAirport(fare.destination_code)?.name}</small>
                    <em>{timeZoneLabel(fare.destination_code)}</em>
                  </div>
                </div>

                <div className="fare-facts">
                  <div>
                    <CalendarDays size={17} aria-hidden="true" />
                    <span>
                      <small>Tanggal berangkat</small>
                      <strong>{formatCalendarDate(fare.date || date, 'long')}</strong>
                    </span>
                  </div>
                  <div>
                    <UsersRound size={17} aria-hidden="true" />
                    <span>
                      <small>Penumpang</small>
                      <strong>{fare.passengers} orang</strong>
                    </span>
                  </div>
                  <div>
                    <Clock3 size={17} aria-hidden="true" />
                    <span>
                      <small>Durasi</small>
                      <strong>{formatDuration(fare.duration_minutes)}</strong>
                    </span>
                  </div>
                </div>
              </article>

              <article className="content-card">
                <h2>Termasuk dalam tiket</h2>
                <ul className="perk-list">
                  <li>
                    <span className="perk-icon">
                      <BriefcaseBusiness size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <strong>Bagasi {fare.baggage_allowance_kg} kg</strong>
                      <p>Batas bagasi tercantum di tiket dan detail pesanan.</p>
                    </div>
                  </li>
                  <li>
                    <span className="perk-icon">
                      <ShieldCheck size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <strong>{fare.refundable ? 'Tiket bisa direfund' : 'Tiket tidak dapat direfund'}</strong>
                      <p>
                        {fare.refundable
                          ? 'Jika dibatalkan setelah dibayar, seluruh total akan dikembalikan dalam simulasi.'
                          : 'Pembatalan tidak menghasilkan refund untuk tiket ini.'}
                      </p>
                    </div>
                  </li>
                  <li>
                    <span className="perk-icon">
                      <Check size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <strong>Harga akhir sudah termasuk pajak &amp; biaya</strong>
                      <p>Tidak ada biaya tambahan yang muncul belakangan.</p>
                    </div>
                  </li>
                </ul>
              </article>

              <article className="content-card">
                <h2>Rincian harga per penumpang</h2>
                <p className="card-lede">Harga yang kamu lihat sudah termasuk pajak dan biaya.</p>
                <dl className="price-breakdown">
                  <div>
                    <dt>Harga dasar</dt>
                    <dd>{formatIDR(fare.base_price_cents)}</dd>
                  </div>
                  <div>
                    <dt>Pajak</dt>
                    <dd>{formatIDR(fare.tax_cents)}</dd>
                  </div>
                  <div>
                    <dt>Biaya layanan</dt>
                    <dd>{formatIDR(fare.fee_cents)}</dd>
                  </div>
                  <div className="price-breakdown-total">
                    <dt>Total per penumpang</dt>
                    <dd>{formatIDR(fare.total_per_passenger_cents)}</dd>
                  </div>
                </dl>
              </article>
            </div>

            <aside className="booking-aside">
              <div className="sticky-card price-card">
                <span className="kicker">Ringkasan pembayaran</span>
                <div className="price-card-total">
                  <span>Total untuk {fare.passengers} penumpang</span>
                  <strong>{formatIDR(fare.total_price_cents)}</strong>
                </div>
                <details className="price-details">
                  <summary>
                    Lihat rincian harga
                    <ChevronDown size={15} aria-hidden="true" />
                  </summary>
                  <dl className="price-breakdown price-breakdown--compact">
                    <div>
                      <dt>Harga dasar × {fare.passengers}</dt>
                      <dd>{formatIDR(fare.base_price_cents * fare.passengers)}</dd>
                    </div>
                    <div>
                      <dt>Pajak × {fare.passengers}</dt>
                      <dd>{formatIDR(fare.tax_cents * fare.passengers)}</dd>
                    </div>
                    <div>
                      <dt>Biaya layanan × {fare.passengers}</dt>
                      <dd>{formatIDR(fare.fee_cents * fare.passengers)}</dd>
                    </div>
                  </dl>
                </details>

                {!token ? (
                  <div className="inline-notice inline-notice--info inline-notice--compact">
                    <LockKeyhole size={17} aria-hidden="true" />
                    <p>Kamu perlu masuk sebelum membuat booking. Setelah masuk, kamu akan kembali ke halaman ini.</p>
                  </div>
                ) : null}

                {bookingMutation.isError ? (
                  <ErrorNotice
                    title="Booking belum berhasil dibuat"
                    message={(bookingMutation.error as Error).message}
                  />
                ) : null}

                {fare.seats_left < fare.passengers ? (
                  <div className="inline-notice inline-notice--danger inline-notice--compact" role="alert">
                    <p>
                      Kursi tersisa {fare.seats_left}, lebih sedikit dari jumlah penumpang ({fare.passengers}).
                      Kurangi penumpang atau pilih penerbangan lain.
                    </p>
                  </div>
                ) : null}

                <button
                  type="button"
                  className="button button--primary button--lg button--full"
                  onClick={handleContinue}
                  disabled={
                    bookingMutation.isPending || fare.seats_left < fare.passengers || fare.seats_left === 0
                  }
                >
                  {bookingMutation.isPending ? (
                    'Membuat booking…'
                  ) : token ? (
                    <>
                      Kunci harga &amp; lanjut <ArrowRight size={18} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Masuk untuk melanjutkan <ArrowRight size={18} aria-hidden="true" />
                    </>
                  )}
                </button>
                <p className="price-card-note">
                  Setelah booking dibuat, harga dan kursi ditahan selama <strong>15 menit</strong>.
                </p>
                <p className="price-card-seats">
                  Sisa kursi saat ini: <strong>{fare.seats_left}</strong>
                </p>
              </div>
            </aside>
          </div>
        ) : null}
      </div>
    </div>
  );
}
