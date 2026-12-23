import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PencilLine,
  PlaneTakeoff,
  SlidersHorizontal,
  UsersRound,
} from 'lucide-react';
import { api, type FlightSort, type CabinClass } from '../lib/api';
import { cityOf } from '../lib/airports';
import { cabinLabel, formatCalendarDate } from '../lib/format';
import { DemoRouteLinks, FlightSearchForm, type SearchValues } from '../components/SearchForm';
import { FlightCard } from '../components/FlightCard';
import { EmptyState, ErrorNotice, Spinner } from '../components/ui';

const SORTS: { value: FlightSort; label: string; short: string }[] = [
  { value: 'departure', label: 'Berangkat paling awal', short: 'Berangkat' },
  { value: 'price', label: 'Harga termurah', short: 'Termurah' },
  { value: 'duration', label: 'Durasi tercepat', short: 'Tercepat' },
];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [formOpen, setFormOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 900,
  );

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
                  'Mau terbang ke mana?'
                )}
              </h1>
            </div>
            {hasQuery ? (
              <div className="search-summary-chips" aria-label="Ringkasan pencarian">
                <span>
                  <CalendarDays size={14} aria-hidden="true" />
                  {formatCalendarDate(date, 'short')}
                </span>
                <span>
                  <UsersRound size={14} aria-hidden="true" />
                  {passengers} penumpang
                </span>
                <span>{cabinLabel(cabinClass)}</span>
              </div>
            ) : null}
          </div>

          {hasQuery ? (
            <button
              type="button"
              className="edit-search-toggle"
              aria-expanded={formOpen}
              aria-controls="search-form-panel"
              onClick={() => setFormOpen((open) => !open)}
            >
              <PencilLine size={15} aria-hidden="true" />
              {formOpen ? 'Tutup pencarian' : 'Ubah rute, tanggal, atau penumpang'}
              <ChevronDown size={16} aria-hidden="true" className={formOpen ? 'is-open' : ''} />
            </button>
          ) : null}

          <div id="search-form-panel" className={`search-card search-card--compact search-form-panel ${hasQuery && !formOpen ? 'is-collapsed' : ''}`}>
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
                    {query.isLoading
                      ? 'Mencari penerbangan…'
                      : flights.length === 0
                        ? 'Tidak ada penerbangan'
                        : `${totalItem} penerbangan tersedia`}
                  </h2>
                  {query.isFetching && !query.isLoading ? <Spinner size={15} label="Memperbarui" /> : null}
                </div>
                {flights.length > 0 ? (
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
                          {option.short}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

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
                  title="Belum ada penerbangan untuk tanggal ini"
                  description="Coba salah satu jadwal contoh di bawah, atau ubah rute dan tanggal lewat tombol pencarian di atas."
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
                <span className="kicker kicker--light">Tenang aja</span>
                <h3>Harga yang tampil sudah harga akhir.</h3>
                <p>Sudah termasuk pajak dan biaya. Total menyesuaikan jumlah penumpang yang kamu pilih.</p>
              </div>

              <div className="aside-card">
                <h3>Mau coba rute lain?</h3>
                <p>Balik arah rute, atau pilih jadwal contoh yang tersedia di data demo.</p>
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
            </aside>
          </div>
        </section>
      )}
    </div>
  );
}
