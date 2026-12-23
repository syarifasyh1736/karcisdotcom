import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, PlaneTakeoff, SlidersHorizontal } from 'lucide-react';
import { api, type FlightSort, type CabinClass } from '../lib/api';
import { cityOf } from '../lib/airports';
import { cabinLabel, formatCalendarDate, isPastDate } from '../lib/format';
import { DemoRouteLinks, FlightSearchForm, type SearchValues } from '../components/SearchForm';
import { FlightCard } from '../components/FlightCard';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui';

const SORTS: { value: FlightSort; label: string }[] = [
  { value: 'departure', label: 'Berangkat paling awal' },
  { value: 'price', label: 'Harga termurah' },
  { value: 'duration', label: 'Durasi tercepat' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const origin = (searchParams.get('origin') ?? '').toUpperCase();
  const destination = (searchParams.get('destination') ?? '').toUpperCase();
  const date = searchParams.get('departure_date') ?? '';
  const passengers = Math.min(9, Math.max(1, Number(searchParams.get('passengers') ?? '1') || 1));
  const cabinClass: CabinClass = searchParams.get('cabin_class') === 'BUSINESS' ? 'BUSINESS' : 'ECONOMY';
  const sortParam = searchParams.get('sort');
  const sort: FlightSort =
    sortParam === 'price' || sortParam === 'duration' || sortParam === 'departure' ? sortParam : 'departure';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const hasQuery = Boolean(origin && destination && date && origin !== destination);

  const query = useQuery({
    queryKey: ['flights', 'search', origin, destination, date, passengers, cabinClass, sort, page],
    queryFn: ({ signal }) =>
      api.searchFlights(
        {
          origin,
          destination,
          departure_date: date,
          passengers,
          cabin_class: cabinClass,
          sort,
          page,
          size: 10,
        },
        signal,
      ),
    enabled: hasQuery,
  });

  const flights = query.data?.data.flights ?? [];
  const totalPage = query.data?.data.total_page ?? 0;
  const totalItem = query.data?.data.total_item ?? 0;

  const initial = useMemo<Partial<SearchValues>>(
    () => ({
      origin: origin || 'CGK',
      destination: destination || 'DPS',
      departure_date: date || '2026-12-20',
      passengers,
      cabin_class: cabinClass,
    }),
    [origin, destination, date, passengers, cabinClass],
  );

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    setSearchParams(next);
  }

  const swapUrl = (() => {
    const next = new URLSearchParams(searchParams);
    next.set('origin', destination);
    next.set('destination', origin);
    next.delete('page');
    return `/search?${next.toString()}`;
  })();

  return (
    <div className="page page--search">
      <section className="search-top">
        <div className="container">
          <div className="search-top-head">
            <div>
              <span className="kicker">Cari penerbangan</span>
              <h1>
                {hasQuery ? (
                  <>
                    {cityOf(origin)} <span className="title-arrow">→</span> {cityOf(destination)}
                  </>
                ) : (
                  'Tentukan rute penerbanganmu'
                )}
              </h1>
            </div>
            {hasQuery ? (
              <div className="search-summary-chips" aria-label="Ringkasan pencarian">
                <span>
                  <CalendarDays size={14} aria-hidden="true" />
                  {formatCalendarDate(date, 'short')}
                </span>
                <span>{passengers} penumpang</span>
                <span>{cabinLabel(cabinClass)}</span>
              </div>
            ) : null}
          </div>

          <div className="search-card search-card--compact">
            <FlightSearchForm
              key={`${origin}|${destination}|${date}|${passengers}|${cabinClass}`}
              initial={initial}
              compact
            />
          </div>
        </div>
      </section>

      {!hasQuery ? (
        <section className="section section--tight">
          <div className="container">
            <EmptyState
              icon={<PlaneTakeoff size={26} />}
              title="Lengkapi rute dan tanggal dulu"
              description="Pilih bandara asal, tujuan, dan tanggal keberangkatan. Setelah itu daftar penerbangan akan muncul di sini."
              action={
                <Link to="/" className="button button--ink">
                  Kembali ke beranda
                </Link>
              }
            />
          </div>
        </section>
      ) : (
        <section className="section section--tight">
          <div className="container results-layout">
            <div className="results-main">
              <div className="results-toolbar">
                <div>
                  <h2>
                    {query.isLoading ? 'Mencari penerbangan…' : `${totalItem} penerbangan ditemukan`}
                  </h2>
                  {query.isFetching && !query.isLoading ? <Spinner size={15} label="Memperbarui" /> : null}
                </div>
                <div className="sort-control" role="group" aria-label="Urutkan hasil">
                  <span className="sort-label">
                    <SlidersHorizontal size={14} aria-hidden="true" /> Urutkan
                  </span>
                  <div className="segmented">
                    {SORTS.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={sort === option.value ? 'is-active' : ''}
                        aria-pressed={sort === option.value}
                        onClick={() => updateParams({ sort: option.value, page: null })}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {isPastDate(date) ? (
                <p className="date-note">
                  Tanggal ini sudah lewat, tetapi jadwal demo tetap bisa dilihat dan dipesan selama datanya ada di
                  server.
                </p>
              ) : null}

              {query.isLoading ? (
                <div className="flight-list" aria-hidden="true">
                  {[0, 1, 2].map((item) => (
                    <div className="flight-card skeleton-card" key={item}>
                      <div className="skeleton skeleton-line skeleton-line--sm" />
                      <div className="skeleton skeleton-line skeleton-line--lg" />
                      <div className="skeleton skeleton-line skeleton-line--md" />
                    </div>
                  ))}
                </div>
              ) : query.isError ? (
                <ErrorNotice
                  message={(query.error as Error).message}
                  onRetry={() => {
                    void query.refetch();
                  }}
                />
              ) : flights.length === 0 ? (
                <EmptyState
                  icon={<PlaneTakeoff size={26} />}
                  title="Belum ada penerbangan untuk rute dan tanggal ini"
                  description="Coba salah satu jadwal contoh bawaan backend di bawah, atau ubah rute dan tanggal pada formulir di atas."
                  action={<DemoRouteLinks passengers={passengers} cabinClass={cabinClass} className="demo-routes--center" />}
                />
              ) : (
                <>
                  <div className="flight-list">
                    {flights.map((flight, index) => (
                      <FlightCard
                        key={`${flight.schedule_id}-${flight.cabin_class}`}
                        flight={flight}
                        query={{ date, passengers, cabinClass }}
                        index={index}
                      />
                    ))}
                  </div>

                  {totalPage > 1 ? (
                    <nav className="pagination" aria-label="Halaman hasil pencarian">
                      <button
                        type="button"
                        className="button button--outline button--sm"
                        disabled={page <= 1}
                        onClick={() => updateParams({ page: String(page - 1) })}
                      >
                        <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
                      </button>
                      <span>
                        Halaman {page} dari {totalPage}
                      </span>
                      <button
                        type="button"
                        className="button button--outline button--sm"
                        disabled={page >= totalPage}
                        onClick={() => updateParams({ page: String(page + 1) })}
                      >
                        Berikutnya <ChevronRight size={16} aria-hidden="true" />
                      </button>
                    </nav>
                  ) : null}
                </>
              )}
            </div>

            <aside className="results-aside">
              <div className="aside-card aside-card--ink">
                <span className="kicker kicker--light">Tips singkat</span>
                <h3>Harga sudah termasuk pajak dan biaya.</h3>
                <p>
                  Angka yang kamu lihat adalah harga akhir per penumpang. Total otomatis menyesuaikan jumlah
                  penumpang yang dipilih.
                </p>
              </div>

              <div className="aside-card">
                <h3>Mau coba rute lain?</h3>
                <p>Balik arah rute, atau pilih jadwal contoh lain yang tersedia di data demo.</p>
                <Link to={swapUrl} className="button button--outline button--sm button--full">
                  Tukar arah rute
                </Link>
                <DemoRouteLinks
                  passengers={passengers}
                  cabinClass={cabinClass}
                  active={{ origin, destination, date, label: '', note: '' }}
                  className="demo-routes--stack"
                />
              </div>

              {query.data?.data ? (
                <div className="aside-card aside-card--plain">
                  <h3>Ringkasan</h3>
                  <dl className="summary-list">
                    <div>
                      <dt>Rute</dt>
                      <dd>
                        {origin} → {destination}
                      </dd>
                    </div>
                    <div>
                      <dt>Tanggal</dt>
                      <dd>{formatCalendarDate(date, 'short')}</dd>
                    </div>
                    <div>
                      <dt>Kabin</dt>
                      <dd>{cabinLabel(cabinClass)}</dd>
                    </div>
                    <div>
                      <dt>Penumpang</dt>
                      <dd>{passengers} orang</dd>
                    </div>
                  </dl>
                  <Link to="/" className="text-link">
                    Ubah pencarian dari beranda <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              ) : null}
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}
