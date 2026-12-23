import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  BadgeCheck,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Plane,
  Printer,
  Ticket as TicketIcon,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { airlineName, cityOf, getAirport } from '../lib/airports';
import {
  cabinLabel,
  formatDuration,
  formatIDR,
  formatShortDate,
  formatTime,
  formatTimestamp,
  passengerTypeLabel,
  timeZoneLabel,
  titleLabel,
} from '../lib/format';
import { Logo } from '../components/Logo';
import { BackLink, ErrorNotice, LoadingBlock, StatusBadge } from '../components/ui';

export function TicketPage() {
  const { code = '' } = useParams();

  const ticketQuery = useQuery({
    queryKey: ['tickets', code],
    queryFn: ({ signal }) => api.ticket(code, signal),
    enabled: Boolean(code),
    retry: false,
  });

  if (ticketQuery.isLoading) {
    return (
      <div className="container page-pad">
        <LoadingBlock label="Menyiapkan e-tiket…" />
      </div>
    );
  }

  if (ticketQuery.isError || !ticketQuery.data) {
    const error = ticketQuery.error as ApiError | undefined;
    const isConflict = error?.status === 409;
    return (
      <div className="container page-pad">
        <BackLink to={`/orders/${code}`}>Kembali ke detail pesanan</BackLink>
        <ErrorNotice
          title={isConflict ? 'E-tiket belum bisa diterbitkan' : 'E-tiket tidak bisa dimuat'}
          message={
            isConflict
              ? 'E-tiket hanya tersedia untuk pesanan yang sudah lunas. Selesaikan pembayaran atau periksa status pesanan.'
              : error?.message ?? 'Terjadi kendala saat mengambil e-tiket.'
          }
          onRetry={
            isConflict
              ? undefined
              : () => {
                  void ticketQuery.refetch();
                }
          }
        />
        <div className="inline-actions">
          <Link to={`/orders/${code}`} className="button button--ink">
            <ArrowLeft size={16} aria-hidden="true" /> Lihat detail pesanan
          </Link>
          {isConflict ? (
            <Link to={`/checkout/${code}`} className="button button--outline">
              Lanjutkan pembayaran
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  const ticket = ticketQuery.data.data;
  const passengers = ticket.passengers ?? [];
  const durationMinutes = Math.round(
    (new Date(ticket.arrival_at).getTime() - new Date(ticket.departure_at).getTime()) / 60000,
  );
  const originAirport = getAirport(ticket.origin_code);
  const destinationAirport = getAirport(ticket.destination_code);

  return (
    <div className="page page--ticket">
      <div className="container page-pad">
        <div className="no-print ticket-toolbar">
          <BackLink to={`/orders/${code}`}>Kembali ke detail pesanan</BackLink>
          <div className="inline-actions">
            <button type="button" className="button button--ink" onClick={() => window.print()}>
              <Printer size={16} aria-hidden="true" /> Cetak e-tiket
            </button>
            <Link to="/orders" className="button button--outline">
              Semua pesanan
            </Link>
          </div>
        </div>

        <div className="ticket-success-banner no-print">
          <span className="ticket-success-icon" aria-hidden="true">
            <BadgeCheck size={24} />
          </span>
          <div>
            <strong>E-tiket sudah aktif</strong>
            <p>
              Tunjukkan kode PNR <span className="mono">{ticket.code}</span> atau kode QR di bawah saat boarding.
            </p>
          </div>
          <StatusBadge status={ticket.status} />
        </div>

        <article className="eticket" aria-label={`E-tiket ${ticket.code}`}>
          <header className="eticket-head">
            <div className="eticket-brand">
              <Logo inverted />
              <span>E-TIKET · BOARDING PASS</span>
            </div>
            <div className="eticket-pnr">
              <small>Kode booking / PNR</small>
              <strong>{ticket.code}</strong>
            </div>
          </header>

          <section className="eticket-route">
            <div className="eticket-point">
              <span className="eticket-code">{ticket.origin_code}</span>
              <strong>{cityOf(ticket.origin_code)}</strong>
              <small>{originAirport?.name}</small>
              <div className="eticket-time-row">
                <b>{formatTime(ticket.departure_at, ticket.origin_code)}</b>
                <span>{timeZoneLabel(ticket.origin_code)}</span>
              </div>
            </div>

            <div className="eticket-path" aria-hidden="true">
              <span className="eticket-date">
                <CalendarDays size={14} /> {formatShortDate(ticket.departure_at, ticket.origin_code)}
              </span>
              <div className="eticket-path-line">
                <span className="eticket-dot" />
                <Plane size={22} />
                <span className="eticket-dot" />
              </div>
              <span className="eticket-duration">
                <Clock3 size={14} /> {formatDuration(durationMinutes)} · langsung
              </span>
            </div>

            <div className="eticket-point eticket-point--end">
              <span className="eticket-code">{ticket.destination_code}</span>
              <strong>{cityOf(ticket.destination_code)}</strong>
              <small>{destinationAirport?.name}</small>
              <div className="eticket-time-row">
                <b>{formatTime(ticket.arrival_at, ticket.destination_code)}</b>
                <span>{timeZoneLabel(ticket.destination_code)}</span>
              </div>
            </div>
          </section>

          <section className="eticket-meta">
            <div>
              <small>Maskapai</small>
              <strong>{airlineName(ticket.airline_code)}</strong>
              <span>{ticket.flight_number}</span>
            </div>
            <div>
              <small>Kelas kabin</small>
              <strong>{cabinLabel(ticket.cabin_class)}</strong>
              <span>Fare basis {ticket.fare_basis_code}</span>
            </div>
            <div>
              <small>Tanggal</small>
              <strong>{formatShortDate(ticket.departure_at, ticket.origin_code)}</strong>
              <span>{formatTimestamp(ticket.paid_at)} · lunas</span>
            </div>
            <div>
              <small>Total dibayar</small>
              <strong>{formatIDR(ticket.total_price_cents)}</strong>
              <span>{ticket.passenger_count} penumpang</span>
            </div>
          </section>

          <div className="eticket-perforation" aria-hidden="true">
            <span />
          </div>

          <section className="eticket-bottom">
            <div className="eticket-passengers">
              <div className="eticket-section-title">
                <TicketIcon size={17} aria-hidden="true" />
                <h2>Penumpang</h2>
                <span>{passengers.length} orang</span>
              </div>
              <ul className="eticket-passenger-list">
                {passengers.map((passenger, index) => (
                  <li key={passenger.id}>
                    <span className="eticket-passenger-num">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>
                        {titleLabel(passenger.title)} {passenger.first_name} {passenger.last_name}
                      </strong>
                      <span>
                        {passengerTypeLabel(passenger.type)}
                        {passenger.id_number ? ` · ID ${passenger.id_number}` : ''}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="eticket-notes">
                <BriefcaseBusiness size={15} aria-hidden="true" />
                <span>Data penumpang mengikuti yang tersimpan di pesanan. Perubahan data tidak tersedia di demo ini.</span>
              </div>
            </div>

            <div className="eticket-qr">
              <div className="eticket-qr-frame">
                <QRCodeSVG value={ticket.qr_payload} size={148} level="M" marginSize={2} />
              </div>
              <strong className="mono">{ticket.qr_payload}</strong>
              <span>Tunjukkan kode QR ini saat boarding</span>
              <small>Payload QR berisi kode booking (PNR).</small>
            </div>
          </section>

          <footer className="eticket-foot">
            <span>Karcis · demo pemesanan tiket pesawat</span>
            <span>Bukan dokumen perjalanan resmi</span>
          </footer>
        </article>
      </div>
    </div>
  );
}
