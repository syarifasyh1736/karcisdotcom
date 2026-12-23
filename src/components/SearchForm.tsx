import { useId, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeftRight, Armchair, CalendarDays, MapPin, Search, UsersRound } from 'lucide-react';
import { AIRPORTS, DEMO_ROUTES, type DemoRoute } from '../lib/airports';

export type SearchValues = {
  origin: string;
  destination: string;
  departure_date: string;
  passengers: number;
  cabin_class: 'ECONOMY' | 'BUSINESS';
};

export function buildSearchUrl(values: SearchValues, extra?: { sort?: string; page?: number }): string {
  const params = new URLSearchParams({
    origin: values.origin,
    destination: values.destination,
    departure_date: values.departure_date,
    passengers: String(values.passengers),
    cabin_class: values.cabin_class,
  });
  if (extra?.sort) params.set('sort', extra.sort);
  if (extra?.page && extra.page > 1) params.set('page', String(extra.page));
  return `/search?${params.toString()}`;
}

type Props = {
  initial?: Partial<SearchValues>;
  compact?: boolean;
};

export function FlightSearchForm({ initial, compact = false }: Props) {
  const navigate = useNavigate();
  const uid = useId();
  const [origin, setOrigin] = useState(initial?.origin ?? 'CGK');
  const [destination, setDestination] = useState(initial?.destination ?? 'DPS');
  const [departureDate, setDepartureDate] = useState(initial?.departure_date ?? '2026-12-20');
  const [passengers, setPassengers] = useState(initial?.passengers ?? 1);
  const [cabinClass, setCabinClass] = useState<'ECONOMY' | 'BUSINESS'>(initial?.cabin_class ?? 'ECONOMY');
  const [error, setError] = useState('');

  function swap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!origin || !destination) {
      setError('Pilih bandara asal dan tujuan.');
      return;
    }
    if (origin === destination) {
      setError('Bandara asal dan tujuan tidak boleh sama.');
      return;
    }
    if (!departureDate) {
      setError('Pilih tanggal keberangkatan.');
      return;
    }
    setError('');
    navigate(
      buildSearchUrl({
        origin,
        destination,
        departure_date: departureDate,
        passengers,
        cabin_class: cabinClass,
      }),
    );
  }

  return (
    <form className={`search-form ${compact ? 'search-form--compact' : ''}`} onSubmit={handleSubmit} noValidate>
      <div className="search-route-row">
        <div className="field field--airport">
          <label htmlFor={`${uid}-origin`} className="field-label">
            <MapPin size={14} aria-hidden="true" /> Dari
          </label>
          <select
            id={`${uid}-origin`}
            className="input select-airport"
            value={origin}
            onChange={(event) => setOrigin(event.target.value)}
          >
            {AIRPORTS.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.city} ({airport.code})
              </option>
            ))}
          </select>
          <span className="field-hint">{AIRPORTS.find((a) => a.code === origin)?.name}</span>
        </div>

        <button type="button" className="swap-button" onClick={swap} aria-label="Tukar bandara asal dan tujuan">
          <ArrowLeftRight size={18} aria-hidden="true" />
        </button>

        <div className="field field--airport">
          <label htmlFor={`${uid}-destination`} className="field-label">
            <MapPin size={14} aria-hidden="true" /> Ke
          </label>
          <select
            id={`${uid}-destination`}
            className="input select-airport"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
          >
            {AIRPORTS.map((airport) => (
              <option key={airport.code} value={airport.code}>
                {airport.city} ({airport.code})
              </option>
            ))}
          </select>
          <span className="field-hint">{AIRPORTS.find((a) => a.code === destination)?.name}</span>
        </div>
      </div>

      <div className="search-detail-row">
        <div className="field">
          <label htmlFor={`${uid}-date`} className="field-label">
            <CalendarDays size={14} aria-hidden="true" /> Tanggal berangkat
          </label>
          <input
            id={`${uid}-date`}
            type="date"
            className="input"
            value={departureDate}
            onChange={(event) => setDepartureDate(event.target.value)}
            required
          />
        </div>

        <div className="field">
          <label htmlFor={`${uid}-passengers`} className="field-label">
            <UsersRound size={14} aria-hidden="true" /> Penumpang
          </label>
          <select
            id={`${uid}-passengers`}
            className="input"
            value={passengers}
            onChange={(event) => setPassengers(Number(event.target.value))}
          >
            {Array.from({ length: 9 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>
                {count} penumpang
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor={`${uid}-cabin`} className="field-label">
            <Armchair size={14} aria-hidden="true" /> Kelas kabin
          </label>
          <select
            id={`${uid}-cabin`}
            className="input"
            value={cabinClass}
            onChange={(event) => setCabinClass(event.target.value as 'ECONOMY' | 'BUSINESS')}
          >
            <option value="ECONOMY">Ekonomi</option>
            <option value="BUSINESS">Bisnis</option>
          </select>
        </div>

        <button type="submit" className="button button--primary search-submit">
          <Search size={18} aria-hidden="true" />
          Cari penerbangan
        </button>
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function DemoRouteLinks({
  passengers = 1,
  cabinClass = 'ECONOMY',
  active,
  className = '',
}: {
  passengers?: number;
  cabinClass?: 'ECONOMY' | 'BUSINESS';
  active?: DemoRoute;
  className?: string;
}) {
  return (
    <div className={`demo-routes ${className}`}>
      <span className="demo-routes-label">Jadwal contoh · 20–21 Des 2026</span>
      <div className="demo-route-list">
        {DEMO_ROUTES.map((route) => {
          const isActive =
            active &&
            active.origin === route.origin &&
            active.destination === route.destination &&
            active.date === route.date;
          return (
            <button
              key={`${route.origin}-${route.destination}-${route.date}`}
              type="button"
              className={`demo-chip ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                window.location.assign(
                  buildSearchUrl({
                    origin: route.origin,
                    destination: route.destination,
                    departure_date: route.date,
                    passengers,
                    cabin_class: cabinClass,
                  }),
                );
              }}
            >
              <span className="demo-chip-code">
                {route.origin} <span aria-hidden="true">→</span> {route.destination}
              </span>
              <span className="demo-chip-note">{route.note}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
