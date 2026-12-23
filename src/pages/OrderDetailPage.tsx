import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  Plane,
  RefreshCcw,
  Ticket,
  TriangleAlert,
  UsersRound,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { airlineName, cityOf } from '../lib/airports';
import {
  cabinLabel,
  formatDateTime,
  formatIDR,
  formatShortDate,
  formatTime,
  formatTimestamp,
  passengerTypeLabel,
  ticketStatusLabel,
  titleLabel,
  timeZoneLabel,
} from '../lib/format';
import { BackLink, ErrorNotice, LoadingBlock, StatusBadge } from '../components/ui';

export function OrderDetailPage() {
  const { code = '' } = useParams();
  const queryClient = useQueryClient();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [cancelNotice, setCancelNotice] = useState('');

  const orderQuery = useQuery({
    queryKey: ['orders', code],
    queryFn: ({ signal }) => api.order(code, signal),
    enabled: Boolean(code),
  });

  const cancelMutation = useMutation({
    mutationFn: (cancelReason: string) => api.cancelOrder(code, cancelReason),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: ['orders', code] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      setCancelOpen(false);
      setReason('');
      setCancelNotice(
        result.data.refund_amount_cents > 0
          ? `Pesanan dibatalkan. Refund simulasi sebesar ${formatIDR(result.data.refund_amount_cents)} tercatat penuh.`
          : 'Pesanan berhasil dibatalkan.',
      );
    },
  });

  function submitCancel(event: FormEvent) {
    event.preventDefault();
    if (!reason.trim()) {
      setReasonError('Tuliskan alasan pembatalan dulu.');
      return;
    }
    if (reason.trim().length > 500) {
      setReasonError('Alasan maksimal 500 karakter.');
      return;
    }
    setReasonError('');
    cancelMutation.mutate(reason.trim());
  }

  if (orderQuery.isLoading) {
    return (
      <div className="container page-pad">
        <LoadingBlock label="Memuat detail pesanan…" />
      </div>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <div className="container page-pad">
        <ErrorNotice
          title="Pesanan tidak ditemukan"
          message={
            orderQuery.error
              ? (orderQuery.error as Error).message
              : 'Kode pesanan tidak ditemukan atau bukan milik akun ini.'
          }
          onRetry={() => {
            void orderQuery.refetch();
          }}
        />
        <BackLink to="/orders">Kembali ke pesanan saya</BackLink>
      </div>
    );
  }

  const order = orderQuery.data.data;
  const passengers = order.passengers ?? [];
  const canCancel = order.status === 'PENDING_PAYMENT' || order.status === 'PAID';
  const isPaid = order.status === 'PAID';
  const durationMinutes = Math.round(
    (new Date(order.arrival_at).getTime() - new Date(order.departure_at).getTime()) / 60000,
  );

  const timeline = [
    {
      label: 'Pesanan dibuat',
      detail: formatTimestamp(order.created_at),
      done: true,
    },
    {
      label: 'Pembayaran',
      detail:
        order.payment_status === 'PAID'
          ? `Lunas pada ${formatTimestamp(order.paid_at)}`
          : order.payment_status === 'FAILED'
            ? 'Percobaan pembayaran terakhir gagal'
            : order.payment_status === 'REFUNDED'
              ? 'Dana sudah dikembalikan'
              : order.status === 'PENDING_PAYMENT'
                ? `Menunggu pembayaran sebelum ${formatTimestamp(order.hold_expires_at)}`
                : 'Belum dibayar',
      done: order.payment_status === 'PAID' || order.payment_status === 'REFUNDED',
      current: order.status === 'PENDING_PAYMENT',
    },
    {
      label: 'E-tiket',
      detail:
        order.ticket_status === 'ISSUED'
          ? 'Diterbitkan dan aktif'
          : order.ticket_status === 'INVALIDATED'
            ? 'Tidak berlaku karena pesanan dibatalkan'
            : 'Belum diterbitkan',
      done: order.ticket_status === 'ISSUED',
    },
    ...(order.cancelled_at
      ? [
          {
            label: order.refunded_at ? 'Pembatalan & refund' : 'Pembatalan',
            detail: order.refunded_at
              ? `Refund ${formatIDR(order.refund_amount_cents)} pada ${formatTimestamp(order.refunded_at)}`
              : `Dibatalkan pada ${formatTimestamp(order.cancelled_at)}`,
            done: true,
          },
        ]
      : []),
  ];

  return (
    <div className="page page--order-detail">
      <div className="container page-pad">
        <BackLink to="/orders">Kembali ke pesanan saya</BackLink>

        <div className="page-head page-head--row">
          <div>
            <span className="kicker">Detail pesanan</span>
            <h1>
              {cityOf(order.origin_code)} <span className="title-arrow">→</span> {cityOf(order.destination_code)}
            </h1>
            <p className="page-lede">
              Kode booking <strong className="mono">{order.code}</strong> · dibuat {formatTimestamp(order.created_at)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {cancelNotice ? (
          <div className="inline-notice inline-notice--success" role="status">
            <BadgeCheck size={19} aria-hidden="true" />
            <div>
              <strong>Pesanan diperbarui</strong>
              <p>{cancelNotice}</p>
            </div>
          </div>
        ) : null}

        <div className="order-detail-layout">
          <div className="order-detail-main">
            <article className="ticket-panel">
              <div className="ticket-panel-head">
                <div className="airline-lockup">
                  <span className="airline-monogram" aria-hidden="true">
                    {order.airline_code}
                  </span>
                  <div>
                    <strong>{airlineName(order.airline_code)}</strong>
                    <span>
                      {order.flight_number} · {cabinLabel(order.cabin_class)} · {order.fare_basis_code}
                    </span>
                  </div>
                </div>
                <span className="cabin-tag">{formatShortDate(order.departure_at, order.origin_code)}</span>
              </div>

              <div className="fare-route">
                <div className="fare-point">
                  <span className="fare-time">{formatTime(order.departure_at, order.origin_code)}</span>
                  <strong>{order.origin_code}</strong>
                  <span>{cityOf(order.origin_code)}</span>
                  <em>{timeZoneLabel(order.origin_code)}</em>
                </div>
                <div className="fare-duration" aria-hidden="true">
                  <span>{Math.floor(durationMinutes / 60)}j {durationMinutes % 60}m</span>
                  <div className="fare-duration-line">
                    <span className="fare-dot" />
                    <Plane size={18} />
                    <span className="fare-dot" />
                  </div>
                  <small>Langsung</small>
                </div>
                <div className="fare-point fare-point--end">
                  <span className="fare-time">{formatTime(order.arrival_at, order.destination_code)}</span>
                  <strong>{order.destination_code}</strong>
                  <span>{cityOf(order.destination_code)}</span>
                  <em>{timeZoneLabel(order.destination_code)}</em>
                </div>
              </div>

              <div className="fare-facts">
                <div>
                  <CalendarDays size={17} aria-hidden="true" />
                  <span>
                    <small>Tanggal</small>
                    <strong>{formatShortDate(order.departure_at, order.origin_code)}</strong>
                  </span>
                </div>
                <div>
                  <UsersRound size={17} aria-hidden="true" />
                  <span>
                    <small>Penumpang</small>
                    <strong>{order.passenger_count} orang</strong>
                  </span>
                </div>
                <div>
                  <Ticket size={17} aria-hidden="true" />
                  <span>
                    <small>Status tiket</small>
                    <strong>{ticketStatusLabel(order.ticket_status)}</strong>
                  </span>
                </div>
              </div>
            </article>

            <section className="content-card">
              <div className="card-heading">
                <h2>Penumpang</h2>
                <span className="count-tag">{passengers.length} tersimpan</span>
              </div>
              {passengers.length === 0 ? (
                <p className="card-lede">Belum ada data penumpang yang disimpan untuk pesanan ini.</p>
              ) : (
                <ul className="passenger-summary">
                  {passengers.map((passenger, index) => (
                    <li key={passenger.id}>
                      <span className="passenger-index">{String(index + 1).padStart(2, '0')}</span>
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
              )}
            </section>

            <section className="content-card">
              <div className="card-heading">
                <h2>Pembayaran</h2>
                <StatusBadge status={order.payment_status} kind="payment" />
              </div>
              <dl className="price-breakdown">
                <div>
                  <dt>Harga dasar × {order.passenger_count}</dt>
                  <dd>{formatIDR(order.base_price_cents * order.passenger_count)}</dd>
                </div>
                <div>
                  <dt>Pajak × {order.passenger_count}</dt>
                  <dd>{formatIDR(order.tax_cents * order.passenger_count)}</dd>
                </div>
                <div>
                  <dt>Biaya layanan × {order.passenger_count}</dt>
                  <dd>{formatIDR(order.fee_cents * order.passenger_count)}</dd>
                </div>
                <div className="price-breakdown-total">
                  <dt>Total pesanan</dt>
                  <dd>{formatIDR(order.total_price_cents)}</dd>
                </div>
                {order.payment_amount_cents > 0 ? (
                  <div>
                    <dt>Jumlah dibayar</dt>
                    <dd>{formatIDR(order.payment_amount_cents)}</dd>
                  </div>
                ) : null}
                {order.refund_amount_cents > 0 ? (
                  <div className="price-breakdown-refund">
                    <dt>Refund simulasi</dt>
                    <dd>{formatIDR(order.refund_amount_cents)}</dd>
                  </div>
                ) : null}
              </dl>

              {order.cancel_reason ? (
                <div className="cancel-summary">
                  <strong>Alasan pembatalan</strong>
                  <p>{order.cancel_reason}</p>
                  <span>
                    Dibatalkan {formatTimestamp(order.cancelled_at)}
                    {order.refunded_at ? ` · Refund dicatat ${formatTimestamp(order.refunded_at)}` : ''}
                  </span>
                </div>
              ) : null}
            </section>

            <section className="content-card">
              <h2>Perjalanan pesanan</h2>
              <ol className="timeline">
                {timeline.map((item) => (
                  <li key={item.label} className={`${item.done ? 'is-done' : ''} ${item.current ? 'is-current' : ''}`}>
                    <span className="timeline-dot" aria-hidden="true" />
                    <div>
                      <strong>{item.label}</strong>
                      <p>{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="order-detail-aside">
            <div className="sticky-card action-card">
              <span className="kicker">Aksi pesanan</span>
              <div className="action-card-total">
                <small>Total pesanan</small>
                <strong>{formatIDR(order.total_price_cents)}</strong>
                <StatusBadge status={order.status} />
              </div>

              {order.status === 'PENDING_PAYMENT' ? (
                <>
                  <Link to={`/checkout/${order.code}`} className="button button--primary button--full">
                    <CreditCard size={17} aria-hidden="true" /> Lanjutkan pembayaran
                  </Link>
                  <p className="action-note">
                    <Clock3 size={14} aria-hidden="true" /> Bayar sebelum {formatDateTime(order.hold_expires_at)}
                  </p>
                </>
              ) : null}

              {isPaid ? (
                <Link to={`/orders/${order.code}/ticket`} className="button button--primary button--full">
                  <Ticket size={17} aria-hidden="true" /> Buka e-tiket
                </Link>
              ) : null}

              {order.status === 'REFUNDED' ? (
                <p className="action-note action-note--ok">
                  <RefreshCcw size={14} aria-hidden="true" /> Refund penuh {formatIDR(order.refund_amount_cents)}{' '}
                  sudah tercatat.
                </p>
              ) : null}

              {canCancel ? (
                <button
                  type="button"
                  className="button button--danger-ghost button--full"
                  onClick={() => {
                    cancelMutation.reset();
                    setCancelOpen(true);
                  }}
                >
                  Batalkan pesanan
                </button>
              ) : null}

              <Link to="/orders" className="text-link text-link--center">
                Kembali ke daftar pesanan
              </Link>
            </div>

            <div className="aside-card aside-card--plain">
              <h3>Butuh bantuan?</h3>
              <p>
                Semua transaksi di Karcis adalah simulasi. Pembatalan pesanan lunas akan langsung tercatat sebagai
                refund penuh.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {cancelOpen ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => !cancelMutation.isPending && setCancelOpen(false)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              aria-label="Tutup dialog pembatalan"
              onClick={() => setCancelOpen(false)}
              disabled={cancelMutation.isPending}
            >
              <X size={18} aria-hidden="true" />
            </button>
            <span className="modal-icon" aria-hidden="true">
              <TriangleAlert size={24} />
            </span>
            <h2 id="cancel-title">Batalkan pesanan {order.code}?</h2>
            <p>
              {isPaid
                ? `Pesanan sudah lunas. Jika dibatalkan, e-tiket tidak berlaku dan refund simulasi penuh sebesar ${formatIDR(order.total_price_cents)} akan tercatat.`
                : 'Pesanan yang belum dibayar akan langsung dibatalkan. Tindakan ini tidak bisa diurungkan.'}
            </p>

            <form onSubmit={submitCancel} className="cancel-form" noValidate>
              <div className="field">
                <label htmlFor="cancel-reason" className="field-label">
                  Alasan pembatalan <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="cancel-reason"
                  className="input textarea"
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Contoh: rencana berubah"
                  autoFocus
                />
                <span className="field-hint">{reason.length}/500 karakter</span>
              </div>
              {reasonError ? (
                <p className="form-error" role="alert">
                  {reasonError}
                </p>
              ) : null}
              {cancelMutation.isError ? (
                <ErrorNotice message={(cancelMutation.error as Error).message} />
              ) : null}
              <div className="modal-actions">
                <button
                  type="button"
                  className="button button--outline"
                  onClick={() => setCancelOpen(false)}
                  disabled={cancelMutation.isPending}
                >
                  Kembali
                </button>
                <button type="submit" className="button button--danger" disabled={cancelMutation.isPending}>
                  {cancelMutation.isPending ? 'Membatalkan…' : isPaid ? 'Batalkan & refund' : 'Batalkan pesanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
