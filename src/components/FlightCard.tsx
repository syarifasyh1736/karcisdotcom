import { Link } from 'react-router';
import { Armchair, BriefcaseBusiness, Check, Plane, ShieldCheck, UsersRound } from 'lucide-react';
import type { FlightSearchItem } from '../lib/api';
import { airlineName, cityOf } from '../lib/airports';
import {
  cabinLabel,
  formatDuration,
  formatIDR,
  formatShortDate,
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
        <span className={`seat-pill ${lowSeats ? 'seat-pill--low' : ''}`}>
          <Armchair size={14} aria-hidden="true" />
          {flight.seats_left > 0 ? `Sisa ${flight.seats_left} kursi` : 'Kursi habis'}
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
          <span className="flight-price-label">Mulai dari</span>
          <strong className="flight-price-value">{formatIDR(flight.price_cents)}</strong>
          <span className="flight-price-sub">/ penumpang</span>
          {query.passengers > 1 ? (
            <span className="flight-price-total">
              <UsersRound size={13} aria-hidden="true" />
              {formatIDR(flight.total_price_cents)} untuk {query.passengers} orang
            </span>
          ) : (
            <span className="flight-price-total">Harga akhir, tanpa biaya tersembunyi</span>
          )}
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
            <span className="perk">Non-refundable</span>
          )}
          <span className="perk perk--ok">
            <Check size={14} aria-hidden="true" />
            Konfirmasi instan
          </span>
        </div>
        <div className="flight-card-actions">
          <span className="flight-date-inline">{formatShortDate(flight.departure_at, flight.origin_code)}</span>
          <Link
            to={bookingUrl}
            className={`button button--primary button--sm ${flight.seats_left === 0 ? 'is-disabled' : ''}`}
            aria-disabled={flight.seats_left === 0}
            onClick={(event) => {
              if (flight.seats_left === 0) event.preventDefault();
            }}
          >
            Pilih penerbangan
          </Link>
        </div>
      </div>
    </article>
  );
}
