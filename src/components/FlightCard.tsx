import { Link } from 'react-router';
import { Armchair, BriefcaseBusiness, Check, Plane, ShieldCheck, UsersRound } from 'lucide-react';
import type { FlightSearchItem } from '../lib/api';
import { airlineName, cityOf } from '../lib/airports';
import {
  cabinLabel,
  formatDuration,
  formatIDR,
  formatTime,
  timeZoneLabel,
} from '../lib/format';

type Props = {
  flight: FlightSearchItem;
  query: { date: string; passengers: number; cabinClass: string };
  index?: number;
};

export function FlightCard({ flight, query, index = 0 }: Props) {
  const bookingUrl =
    `/flights/${flight.schedule_id}?` +
    new URLSearchParams({
      date: query.date,
      passengers: String(query.passengers),
      cabin_class: query.cabinClass || flight.cabin_class,
      origin: flight.origin_code,
      destination: flight.destination_code,
    }).toString();

  const lowSeats = flight.seats_left <= query.passengers + 5;
  const soldOut = flight.seats_left === 0;

  return (
    <article className="flight-card" style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}>
      <div className="flight-card-head">
        <div className="airline-lockup">
          <span className="airline-monogram" aria-hidden="true">
            {flight.airline_code}
          </span>
          <div>
            <strong>{airlineName(flight.airline_code)}</strong>
            <span>
              {flight.flight_number} · {cabinLabel(flight.cabin_class)}
            </span>
          </div>
        </div>
        <span className={`seat-pill ${lowSeats ? 'seat-pill--low' : ''} ${soldOut ? 'seat-pill--out' : ''}`}>
          <Armchair size={14} aria-hidden="true" />
          {soldOut ? 'Kursi habis' : lowSeats ? `Tersisa ${flight.seats_left} kursi` : `${flight.seats_left} kursi tersedia`}
        </span>
      </div>

      <div className="flight-card-body">
        <div className="flight-leg">
          <div className="flight-point">
            <span className="flight-time">{formatTime(flight.departure_at, flight.origin_code)}</span>
            <span className="flight-code">{flight.origin_code}</span>
            <span className="flight-city">{cityOf(flight.origin_code)}</span>
            <span className="flight-tz">{timeZoneLabel(flight.origin_code)}</span>
          </div>

          <div className="flight-duration" aria-label={`Durasi penerbangan ${formatDuration(flight.duration_minutes)}`}>
            <span className="flight-duration-label">{formatDuration(flight.duration_minutes)}</span>
            <span className="flight-path" aria-hidden="true">
              <span className="flight-path-dot" />
              <span className="flight-path-line" />
              <Plane size={16} />
              <span className="flight-path-line" />
              <span className="flight-path-dot" />
            </span>
            <span className="flight-duration-sub">Langsung</span>
          </div>

          <div className="flight-point flight-point--end">
            <span className="flight-time">{formatTime(flight.arrival_at, flight.destination_code)}</span>
            <span className="flight-code">{flight.destination_code}</span>
            <span className="flight-city">{cityOf(flight.destination_code)}</span>
            <span className="flight-tz">{timeZoneLabel(flight.destination_code)}</span>
          </div>
        </div>

        <div className="flight-price">
          <strong className="flight-price-value">{formatIDR(flight.price_cents)}</strong>
          <span className="flight-price-sub">per penumpang</span>
          {query.passengers > 1 ? (
            <span className="flight-price-total">
              <UsersRound size={13} aria-hidden="true" />
              Total {formatIDR(flight.total_price_cents)}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flight-card-foot">
        <div className="flight-perks">
          <span className="perk">
            <BriefcaseBusiness size={14} aria-hidden="true" />
            Bagasi {flight.baggage_allowance_kg} kg
          </span>
          {flight.refundable ? (
            <span className="perk perk--ok">
              <ShieldCheck size={14} aria-hidden="true" />
              Bisa direfund
            </span>
          ) : (
            <span className="perk">Tidak bisa direfund</span>
          )}
          <span className="perk perk--ok">
            <Check size={14} aria-hidden="true" />
            Harga akhir
          </span>
        </div>
        <div className="flight-card-actions">
          <Link
            to={bookingUrl}
            className={`button button--primary button--sm ${soldOut ? 'is-disabled' : ''}`}
            aria-disabled={soldOut}
            onClick={(event) => {
              if (soldOut) event.preventDefault();
            }}
          >
            {soldOut ? 'Tidak tersedia' : 'Pilih'}
          </Link>
        </div>
      </div>
    </article>
  );
}
