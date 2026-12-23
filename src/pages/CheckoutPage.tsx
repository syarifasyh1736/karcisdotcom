import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  CreditCard,
  FlaskConical,
  Plane,
  ShieldCheck,
  Ticket,
  UserRoundPlus,
  UsersRound,
  XCircle,
} from 'lucide-react';
import {
  api,
  type Order,
  type PassengerInput,
  type PassengerTitle,
  type PassengerType,
} from '../lib/api';
import { airlineName, cityOf } from '../lib/airports';
import {
  cabinLabel,
  formatDuration,
  formatHoldCountdown,
  formatIDR,
  formatShortDate,
  formatTime,
  passengerTypeLabel,
  timeZoneLabel,
  titleLabel,
} from '../lib/format';
import { BackLink, ErrorNotice, LoadingBlock, StatusBadge } from '../components/ui';

type Draft = {
  type: PassengerType;
  title: PassengerTitle;
  first_name: string;
  last_name: string;
  id_number: string;
};

function emptyDraft(): Draft {
  return { type: 'ADULT', title: 'MR', first_name: '', last_name: '', id_number: '' };
}

const TITLES: { value: PassengerTitle; label: string }[] = [
  { value: 'MR', label: 'Tn.' },
  { value: 'MRS', label: 'Ny.' },
  { value: 'MS', label: 'Nn.' },
  { value: 'MISS', label: 'Nn. (belum menikah)' },
  { value: 'DR', label: 'Dr.' },
];

export function CheckoutPage() {
  const { code = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const paymentRef = useRef<HTMLElement | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [formError, setFormError] = useState('');
  const [paymentChoice, setPaymentChoice] = useState<'SUCCESS' | 'FAILED'>('SUCCESS');
  const [paymentFeedback, setPaymentFeedback] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const orderQuery = useQuery({
    queryKey: ['orders', code],
    queryFn: ({ signal }) => api.order(code, signal),
    enabled: Boolean(code),
  });

  const order: Order | undefined = orderQuery.data?.data;
  const existingPassengers = order?.passengers ?? [];
  const needed = order ? Math.max(0, order.passenger_count - existingPassengers.length) : 0;

  useEffect(() => {
    setDrafts((previous) => {
      if (previous.length === needed) return previous;
      return Array.from({ length: needed }, (_, index) => previous[index] ?? emptyDraft());
    });
  }, [needed]);

  const addPassengersMutation = useMutation({
    mutationFn: (passengers: PassengerInput[]) => api.addPassengers(code, passengers),
    onSuccess: async () => {
      setFormError('');
      await queryClient.invalidateQueries({ queryKey: ['orders', code] });
      window.setTimeout(() => {
        paymentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    },
  });

  const paymentMutation = useMutation({
    mutationFn: (result: 'SUCCESS' | 'FAILED') => api.mockPayment(code, result),
    onSuccess: async (result, choice) => {
      await queryClient.invalidateQueries({ queryKey: ['orders', code] });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      if (choice === 'SUCCESS' && result.data.status === 'PAID') {
        navigate(`/orders/${code}/ticket`);
      } else {
        setPaymentFeedback(
          choice === 'FAILED'
            ? 'Pembayaran gagal tercatat. Kamu masih bisa mencoba lagi sebelum batas waktu habis.'
            : 'Pembayaran belum lunas. Periksa status pesanan lalu coba lagi.',
        );
      }
    },
  });

  function updateDraft(index: number, patch: Partial<Draft>) {
    setDrafts((previous) => previous.map((draft, i) => (i === index ? { ...draft, ...patch } : draft)));
  }

  function handlePassengerSubmit(event: FormEvent) {
    event.preventDefault();
    if (drafts.length === 0) return;
    for (let i = 0; i < drafts.length; i += 1) {
      const draft = drafts[i];
      if (!draft.first_name.trim() || !draft.last_name.trim()) {
        setFormError(`Nama depan dan nama belakang penumpang ${i + 1} belum lengkap.`);
        return;
      }
    }
    setFormError('');
    addPassengersMutation.mutate(
      drafts.map((draft) => ({
        type: draft.type,
        title: draft.title,
        first_name: draft.first_name.trim(),
        last_name: draft.last_name.trim(),
        id_number: draft.id_number.trim() || undefined,
      })),
    );
  }

  if (orderQuery.isLoading) {
    return (
      <div className="container page-pad">
        <LoadingBlock label="Menyiapkan halaman pembayaran…" />
      </div>
    );
  }

  if (orderQuery.isError || !order) {
    return (
      <div className="container page-pad">
        <ErrorNotice
          title="Pesanan tidak bisa dibuka"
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

  const passengersComplete = needed === 0;
  const hold = formatHoldCountdown(order.hold_expires_at, now);
  const isPending = order.status === 'PENDING_PAYMENT';
  const canPay = isPending && passengersComplete && !hold.expired;
  const durationMinutes = Math.round(
    (new Date(order.arrival_at).getTime() - new Date(order.departure_at).getTime()) / 60000,
  );

  return (
    <div className="page page--checkout">
      <div className="container page-pad">
        <BackLink to="/orders">Kembali ke pesanan saya</BackLink>

        <div className="page-head page-head--row">
          <div>
            <span className="kicker">Pesanan · {order.code}</span>
            <h1>
              {order.status === 'PAID'
                ? 'Pembayaran selesai'
                : isPending
                  ? passengersComplete
                    ? 'Selesaikan pembayaran'
                    : 'Isi data penumpang'
                  : 'Pesanan ini sudah tidak aktif'}
            </h1>
          </div>
          <StatusBadge status={order.status} />
        </div>

        {isPending ? (
          <div className={`hold-banner ${hold.urgent ? 'hold-banner--urgent' : ''} ${hold.expired ? 'hold-banner--expired' : ''}`}>
            <Clock3 size={20} aria-hidden="true" />
            <div>
              <strong>{hold.expired ? 'Waktu tunggu harga sudah habis' : 'Harga & kursi ditahan untukmu'}</strong>
              <p>
                {hold.expired
                  ? 'Pesanan ini akan ditandai kedaluwarsa. Buat pesanan baru untuk mencoba lagi.'
                  : 'Selesaikan pembayaran sebelum waktu di sebelah habis.'}
              </p>
            </div>
            <span className="hold-timer" aria-live="polite">
              {hold.text}
            </span>
          </div>
        ) : null}

        {order.status === 'PAID' ? (
          <div className="status-panel status-panel--success">
            <CheckCircle2 size={28} aria-hidden="true" />
            <div>
              <h2>Tiketmu sudah terbit</h2>
              <p>Pembayaran tercatat lunas. Buka e-tiket untuk melihat kode booking dan kode QR.</p>
            </div>
            <Link to={`/orders/${order.code}/ticket`} className="button button--primary">
              <Ticket size={17} aria-hidden="true" /> Buka e-tiket
            </Link>
          </div>
        ) : null}

        {!isPending && order.status !== 'PAID' ? (
          <div className="status-panel status-panel--muted">
            <CircleAlert size={28} aria-hidden="true" />
            <div>
              <h2>Pesanan berstatus “{order.status}”</h2>
              <p>Data pesanan tetap bisa dilihat di halaman detail pesanan.</p>
            </div>
            <Link to={`/orders/${order.code}`} className="button button--outline">
              Lihat detail pesanan
            </Link>
          </div>
        ) : null}

        <div className="checkout-layout">
          <div className="checkout-main">
            {passengersComplete ? (
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <span className="kicker">Langkah 1 · selesai</span>
                    <h2>Data penumpang</h2>
                  </div>
                  <span className="count-tag count-tag--ok">
                    <BadgeCheck size={13} aria-hidden="true" /> Sudah lengkap
                  </span>
                </div>
                <ul className="passenger-summary">
                  {existingPassengers.map((passenger, index) => (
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
                      <BadgeCheck size={18} aria-label="Tersimpan" className="ok-icon" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <span className="kicker">Langkah 1 dari 2</span>
                    <h2>Data penumpang</h2>
                  </div>
                  <span className="count-tag">
                    {existingPassengers.length}/{order.passenger_count} terisi
                  </span>
                </div>
                <p className="card-lede">
                  Isi data <strong>{needed} penumpang</strong> sesuai jumlah yang dipesan. Setelah disimpan, kamu
                  langsung bisa membayar.
                </p>

                <form onSubmit={handlePassengerSubmit} className="passenger-form" noValidate>
                  {drafts.map((draft, index) => (
                    <fieldset key={index} className="passenger-fieldset">
                      <legend>
                        <span className="passenger-index">{String(existingPassengers.length + index + 1).padStart(2, '0')}</span>
                        Penumpang {existingPassengers.length + index + 1}
                      </legend>
                      <div className="form-grid form-grid--passenger">
                        <div className="field">
                          <label htmlFor={`p-title-${index}`} className="field-label">
                            Sapaan
                          </label>
                          <select
                            id={`p-title-${index}`}
                            className="input"
                            value={draft.title}
                            onChange={(event) => updateDraft(index, { title: event.target.value as PassengerTitle })}
                          >
                            {TITLES.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor={`p-type-${index}`} className="field-label">
                            Jenis penumpang
                          </label>
                          <select
                            id={`p-type-${index}`}
                            className="input"
                            value={draft.type}
                            onChange={(event) => updateDraft(index, { type: event.target.value as PassengerType })}
                          >
                            <option value="ADULT">Dewasa</option>
                            <option value="CHILD">Anak</option>
                            <option value="INFANT">Bayi</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor={`p-first-${index}`} className="field-label">
                            Nama depan <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id={`p-first-${index}`}
                            className="input"
                            value={draft.first_name}
                            onChange={(event) => updateDraft(index, { first_name: event.target.value })}
                            autoComplete="given-name"
                            placeholder="Contoh: Eko"
                            required
                            aria-invalid={Boolean(formError && !draft.first_name.trim())}
                          />
                        </div>
                        <div className="field">
                          <label htmlFor={`p-last-${index}`} className="field-label">
                            Nama belakang <span aria-hidden="true">*</span>
                          </label>
                          <input
                            id={`p-last-${index}`}
                            className="input"
                            value={draft.last_name}
                            onChange={(event) => updateDraft(index, { last_name: event.target.value })}
                            autoComplete="family-name"
                            placeholder="Contoh: Khannedy"
                            required
                            aria-invalid={Boolean(formError && !draft.last_name.trim())}
                          />
                        </div>
                        <div className="field form-grid-span">
                          <label htmlFor={`p-id-${index}`} className="field-label">
                            Nomor identitas <span className="optional">(opsional)</span>
                          </label>
                          <input
                            id={`p-id-${index}`}
                            className="input"
                            value={draft.id_number}
                            onChange={(event) => updateDraft(index, { id_number: event.target.value })}
                            inputMode="numeric"
                            placeholder="KTP, paspor, atau nomor identitas lain"
                          />
                        </div>
                      </div>
                    </fieldset>
                  ))}

                  {formError ? (
                    <p className="form-error" role="alert">
                      {formError}
                    </p>
                  ) : null}
                  {addPassengersMutation.isError ? (
                    <ErrorNotice
                      title="Data penumpang belum tersimpan"
                      message={(addPassengersMutation.error as Error).message}
                    />
                  ) : null}

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="button button--primary button--lg"
                      disabled={addPassengersMutation.isPending}
                    >
                      {addPassengersMutation.isPending ? (
                        'Menyimpan…'
                      ) : (
                        <>
                          <UserRoundPlus size={18} aria-hidden="true" /> Simpan &amp; lanjut ke pembayaran
                        </>
                      )}
                    </button>
                    <span className="form-actions-note">Nama akan tercetak di e-tiket.</span>
                  </div>
                </form>
              </section>
            )}

            {isPending && passengersComplete ? (
              <section className="content-card payment-card" ref={paymentRef} id="pembayaran">
                <div className="card-heading">
                  <div>
                    <span className="kicker">Langkah 2 dari 2</span>
                    <h2>Pembayaran</h2>
                  </div>
                  <span className="mock-badge">
                    <FlaskConical size={14} aria-hidden="true" /> Simulasi
                  </span>
                </div>
                <p className="card-lede">
                  Ini pembayaran tiruan—tidak ada uang sungguhan yang ditagihkan. Pilih hasil yang ingin kamu coba,
                  lalu tekan tombol bayar.
                </p>

                {order.payment_status === 'FAILED' ? (
                  <div className="inline-notice inline-notice--danger" role="alert">
                    <XCircle size={18} aria-hidden="true" />
                    <div>
                      <strong>Pembayaran sebelumnya gagal.</strong>
                      <p>Kamu masih bisa mencoba lagi selama waktu tunggu belum habis.</p>
                    </div>
                  </div>
                ) : null}

                {paymentFeedback ? (
                  <div className="inline-notice inline-notice--danger" role="alert">
                    <CircleAlert size={18} aria-hidden="true" />
                    <div>
                      <p>{paymentFeedback}</p>
                    </div>
                  </div>
                ) : null}

                <fieldset className="payment-options">
                  <legend className="sr-only">Pilih hasil simulasi pembayaran</legend>
                  <label className={`payment-option ${paymentChoice === 'SUCCESS' ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment-result"
                      value="SUCCESS"
                      checked={paymentChoice === 'SUCCESS'}
                      onChange={() => {
                        setPaymentChoice('SUCCESS');
                        setPaymentFeedback('');
                      }}
                    />
                    <span className="payment-radio" aria-hidden="true" />
                    <span className="payment-option-icon payment-option-icon--ok">
                      <CheckCircle2 size={22} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Pembayaran berhasil</strong>
                      <small>Pesanan lunas dan e-tiket langsung terbit.</small>
                    </span>
                  </label>
                  <label className={`payment-option ${paymentChoice === 'FAILED' ? 'is-selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment-result"
                      value="FAILED"
                      checked={paymentChoice === 'FAILED'}
                      onChange={() => {
                        setPaymentChoice('FAILED');
                        setPaymentFeedback('');
                      }}
                    />
                    <span className="payment-radio" aria-hidden="true" />
                    <span className="payment-option-icon payment-option-icon--fail">
                      <XCircle size={22} aria-hidden="true" />
                    </span>
                    <span>
                      <strong>Pembayaran gagal</strong>
                      <small>Pesanan tetap menunggu dan bisa dicoba lagi.</small>
                    </span>
                  </label>
                </fieldset>

                {paymentMutation.isError ? (
                  <ErrorNotice
                    title="Pembayaran belum diproses"
                    message={(paymentMutation.error as Error).message}
                  />
                ) : null}

                <button
                  type="button"
                  className={`button button--lg button--full ${paymentChoice === 'SUCCESS' ? 'button--primary' : 'button--danger'}`}
                  disabled={!canPay || paymentMutation.isPending}
                  onClick={() => {
                    setPaymentFeedback('');
                    paymentMutation.mutate(paymentChoice);
                  }}
                >
                  {paymentMutation.isPending ? (
                    'Memproses pembayaran…'
                  ) : paymentChoice === 'SUCCESS' ? (
                    <>
                      <CreditCard size={18} aria-hidden="true" /> Bayar {formatIDR(order.total_price_cents)}
                    </>
                  ) : (
                    <>
                      <XCircle size={18} aria-hidden="true" /> Simulasikan pembayaran gagal
                    </>
                  )}
                </button>
                {!canPay && !hold.expired ? (
                  <p className="form-hint">Pembayaran aktif setelah semua data penumpang lengkap.</p>
                ) : null}
                {hold.expired ? (
                  <p className="form-error" role="alert">
                    Waktu tunggu sudah habis. Pembayaran dinonaktifkan.
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>

          <aside className="checkout-aside">
            <div className="sticky-card order-flight-card">
              <span className="kicker">Penerbanganmu</span>
              <div className="order-flight-top">
                <div className="airline-lockup">
                  <span className="airline-monogram" aria-hidden="true">
                    {order.airline_code}
                  </span>
                  <div>
                    <strong>{airlineName(order.airline_code)}</strong>
                    <span>
                      {order.flight_number} · {cabinLabel(order.cabin_class)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mini-route">
                <div>
                  <strong>{formatTime(order.departure_at, order.origin_code)}</strong>
                  <span>
                    {order.origin_code} · {cityOf(order.origin_code)}
                  </span>
                  <small>{timeZoneLabel(order.origin_code)}</small>
                </div>
                <span className="mini-route-line" aria-hidden="true">
                  <Plane size={15} />
                </span>
                <div className="mini-route-end">
                  <strong>{formatTime(order.arrival_at, order.destination_code)}</strong>
                  <span>
                    {order.destination_code} · {cityOf(order.destination_code)}
                  </span>
                  <small>{timeZoneLabel(order.destination_code)}</small>
                </div>
              </div>

              <dl className="summary-list summary-list--tight">
                <div>
                  <dt>Tanggal</dt>
                  <dd>{formatShortDate(order.departure_at, order.origin_code)}</dd>
                </div>
                <div>
                  <dt>Durasi</dt>
                  <dd>{formatDuration(durationMinutes)}</dd>
                </div>
                <div>
                  <dt>Penumpang</dt>
                  <dd>
                    <UsersRound size={13} aria-hidden="true" /> {order.passenger_count} orang
                  </dd>
                </div>
              </dl>

              <div className="order-total">
                <span>Total pembayaran</span>
                <strong>{formatIDR(order.total_price_cents)}</strong>
              </div>

              <details className="price-details">
                <summary>
                  Lihat rincian harga
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <dl className="price-breakdown price-breakdown--compact">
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
                </dl>
              </details>

              <p className="secure-note">
                <ShieldCheck size={15} aria-hidden="true" /> Simulasi aman—tidak ada data pembayaran nyata yang
                diminta.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
