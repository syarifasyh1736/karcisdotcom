import { Link, useSearchParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Plane,
  SearchX,
  Ticket,
} from 'lucide-react';
import { api } from '../lib/api';
import { airlineName, cityOf } from '../lib/airports';
import {
  bookingStatusLabel,
  cabinLabel,
  formatIDR,
  formatShortDate,
  formatTime,
} from '../lib/format';
import { EmptyState, ErrorNotice, LoadingBlock, StatusBadge } from '../components/ui';

const TABS = [
  { value: '', label: 'Semua' },
  { value: 'PENDING_PAYMENT', label: 'Menunggu bayar' },
  { value: 'PAID', label: 'Lunas' },
  { value: 'CANCELLED', label: 'Dibatalkan' },
  { value: 'REFUNDED', label: 'Refund' },
  { value: 'EXPIRED', label: 'Kedaluwarsa' },
];

export function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const ordersQuery = useQuery({
    queryKey: ['orders', 'list', status, page],
    queryFn: ({ signal }) => api.listOrders({ status: status || undefined, page, size: 6 }, signal),
  });

  const orders = ordersQuery.data?.data.orders ?? [];
  const totalPage = ordersQuery.data?.data.total_page ?? 0;
  const totalItem = ordersQuery.data?.data.total_item ?? 0;

  function setStatus(next: string) {
    const params = new URLSearchParams();
    if (next) params.set('status', next);
    setSearchParams(params);
  }

  function setPage(next: number) {
    const params = new URLSearchParams(searchParams);
    if (next > 1) params.set('page', String(next));
    else params.delete('page');
    setSearchParams(params);
  }

  return (
    <div className="page page--orders">
      <div className="container page-pad">
        <div className="page-head page-head--row">
          <div>
            <span className="kicker">Riwayat perjalanan</span>
            <h1>Pesanan saya</h1>
            <p className="page-lede">Semua booking yang kamu buat, lengkap dengan status bayar, tiket, dan refund.</p>
          </div>
          <Link to="/" className="button button--primary">
            <Plane size={17} aria-hidden="true" /> Cari penerbangan baru
          </Link>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter status pesanan">
          {TABS.map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              className={status === tab.value ? 'is-active' : ''}
              onClick={() => setStatus(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="list-meta">
          <span>
            {ordersQuery.isLoading ? 'Memuat pesanan…' : `${totalItem} pesanan${status ? ` · ${bookingStatusLabel(status)}` : ''}`}
          </span>
          {totalPage > 1 ? (
            <span>
              Halaman {page} dari {totalPage}
            </span>
          ) : null}
        </div>

        {ordersQuery.isLoading ? <LoadingBlock label="Memuat daftar pesanan…" /> : null}

        {ordersQuery.isError ? (
          <ErrorNotice
            message={(ordersQuery.error as Error).message}
            onRetry={() => {
              void ordersQuery.refetch();
            }}
          />
        ) : null}

        {!ordersQuery.isLoading && !ordersQuery.isError && orders.length === 0 ? (
          <EmptyState
            icon={<SearchX size={26} />}
            title={status ? 'Belum ada pesanan dengan status ini' : 'Kamu belum punya pesanan'}
            description={
              status
                ? 'Coba pilih filter lain untuk melihat pesanan dengan status berbeda.'
                : 'Cari penerbangan pertamamu, kunci harganya, lalu selesaikan pembayaran simulasi untuk mendapatkan e-tiket.'
            }
            action={
              status ? (
                <button type="button" className="button button--outline" onClick={() => setStatus('')}>
                  Lihat semua pesanan
                </button>
              ) : (
                <Link to="/" className="button button--primary">
                  Cari penerbangan <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )
            }
          />
        ) : null}

        {orders.length > 0 ? (
          <div className="orders-grid">
            {orders.map((order, index) => {
              const primaryHref =
                order.status === 'PENDING_PAYMENT'
                  ? `/checkout/${order.code}`
                  : order.status === 'PAID'
                    ? `/orders/${order.code}/ticket`
                    : `/orders/${order.code}`;
              const primaryLabel =
                order.status === 'PENDING_PAYMENT'
                  ? 'Lanjutkan pembayaran'
                  : order.status === 'PAID'
                    ? 'Buka e-tiket'
                    : 'Lihat detail';

              return (
                <article
                  key={order.code}
                  className="order-card"
                  style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
                >
                  <div className="order-card-head">
                    <div>
                      <span className="order-code-label">Kode booking</span>
                      <strong className="order-code">{order.code}</strong>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="order-card-route">
                    <div>
                      <strong>{formatTime(order.departure_at, order.origin_code)}</strong>
                      <span>{order.origin_code}</span>
                    </div>
                    <div className="order-card-path" aria-hidden="true">
                      <span>{formatShortDate(order.departure_at, order.origin_code)}</span>
                      <div>
                        <span />
                        <Plane size={15} />
                        <span />
                      </div>
                      <small>{airlineName(order.airline_code)} · {order.flight_number}</small>
                    </div>
                    <div className="order-card-end">
                      <strong>{formatTime(order.arrival_at, order.destination_code)}</strong>
                      <span>{order.destination_code}</span>
                    </div>
                  </div>

                  <div className="order-card-meta">
                    <span>{cityOf(order.origin_code)} → {cityOf(order.destination_code)}</span>
                    <span>{cabinLabel(order.cabin_class)}</span>
                    <span>{order.passenger_count} penumpang</span>
                  </div>

                  {order.status === 'EXPIRED' || order.cancel_reason ? (
                    <p className="order-card-reason">
                      {order.cancel_reason ? `Alasan batal: ${order.cancel_reason}` : 'Batas waktu pembayaran telah lewat.'}
                    </p>
                  ) : null}

                  <div className="order-card-foot">
                    <div className="order-card-price">
                      <small>Total</small>
                      <strong>{formatIDR(order.total_price_cents)}</strong>
                    </div>
                    <div className="order-card-actions">
                      <Link to={`/orders/${order.code}`} className="button button--ghost button--sm">
                        Detail
                      </Link>
                      <Link to={primaryHref} className="button button--primary button--sm">
                        {order.status === 'PAID' ? <Ticket size={15} aria-hidden="true" /> : null}
                        {order.status === 'PENDING_PAYMENT' ? <CreditCard size={15} aria-hidden="true" /> : null}
                        {primaryLabel}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {totalPage > 1 ? (
          <nav className="pagination" aria-label="Halaman pesanan">
            <button
              type="button"
              className="button button--outline button--sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={16} aria-hidden="true" /> Sebelumnya
            </button>
            <span>
              <Clock3 size={14} aria-hidden="true" /> Halaman {page} dari {totalPage}
            </span>
            <button
              type="button"
              className="button button--outline button--sm"
              disabled={page >= totalPage}
              onClick={() => setPage(page + 1)}
            >
              Berikutnya <ChevronRight size={16} aria-hidden="true" />
            </button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
