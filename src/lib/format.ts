import { tzLabelOf, timeZoneOf } from './airports';

export function formatIDR(value: number | undefined | null): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Backend menyimpan nominal Rupiah utuh pada field `*_cents`. */
export function formatPriceParts(value: number | undefined | null): string {
  return formatIDR(value);
}

export function formatTime(iso: string, airportCode?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: timeZoneOf(airportCode),
  }).format(date);
}

export function formatFlightDate(iso: string, airportCode?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: timeZoneOf(airportCode),
  }).format(date);
}

export function formatShortDate(iso: string, airportCode?: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: timeZoneOf(airportCode),
  }).format(date);
}

export function formatDateTime(iso: string | undefined | null, airportCode?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: timeZoneOf(airportCode),
  }).format(date);
}

export function formatTimestamp(iso: string | undefined | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

/** `date` is a calendar date in YYYY-MM-DD, not a timestamp. */
export function formatCalendarDate(value: string, style: 'long' | 'short' = 'long'): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value || '—';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12));
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: style === 'long' ? 'long' : undefined,
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDuration(totalMinutes: number | undefined | null): string {
  if (!totalMinutes || totalMinutes < 1) return '—';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round(totalMinutes % 60);
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}j` : `${hours}j ${minutes}m`;
}

export function formatDateTimeLong(iso: string | undefined | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

export function timeZoneLabel(code: string | undefined | null): string {
  return tzLabelOf(code);
}

export function todayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function cabinLabel(cabin: string): string {
  switch (cabin.toUpperCase()) {
    case 'ECONOMY':
      return 'Ekonomi';
    case 'BUSINESS':
      return 'Bisnis';
    case 'FIRST':
      return 'First';
    case 'PREMIUM_ECONOMY':
      return 'Ekonomi Premium';
    default:
      return cabin;
  }
}

export function passengerTypeLabel(type: string): string {
  switch (type) {
    case 'ADULT':
      return 'Dewasa';
    case 'CHILD':
      return 'Anak';
    case 'INFANT':
      return 'Bayi';
    default:
      return type;
  }
}

export function titleLabel(title: string): string {
  switch (title) {
    case 'MR':
      return 'Tn.';
    case 'MRS':
      return 'Ny.';
    case 'MS':
      return 'Nn.';
    case 'MISS':
      return 'Nn.';
    case 'DR':
      return 'Dr.';
    default:
      return title;
  }
}

export type StatusTone = 'pending' | 'success' | 'danger' | 'neutral' | 'info';

export function bookingStatusLabel(status: string): string {
  switch (status) {
    case 'PENDING_PAYMENT':
      return 'Menunggu pembayaran';
    case 'PAID':
      return 'Lunas';
    case 'CANCELLED':
      return 'Dibatalkan';
    case 'REFUND_PENDING':
      return 'Refund diproses';
    case 'REFUNDED':
      return 'Dana dikembalikan';
    case 'EXPIRED':
      return 'Kedaluwarsa';
    default:
      return status;
  }
}

export function bookingStatusTone(status: string): StatusTone {
  switch (status) {
    case 'PAID':
      return 'success';
    case 'PENDING_PAYMENT':
      return 'pending';
    case 'CANCELLED':
    case 'EXPIRED':
      return 'danger';
    case 'REFUNDED':
    case 'REFUND_PENDING':
      return 'info';
    default:
      return 'neutral';
  }
}

export function paymentStatusLabel(status: string): string {
  switch (status) {
    case 'UNPAID':
      return 'Belum dibayar';
    case 'FAILED':
      return 'Pembayaran gagal';
    case 'PAID':
      return 'Pembayaran berhasil';
    case 'REFUNDED':
      return 'Sudah direfund';
    default:
      return status;
  }
}

export function ticketStatusLabel(status: string): string {
  switch (status) {
    case 'ISSUED':
      return 'E-tiket aktif';
    case 'INVALIDATED':
      return 'E-tiket tidak berlaku';
    case 'NOT_ISSUED':
      return 'E-tiket belum terbit';
    default:
      return status;
  }
}

export function isPastDate(value: string): boolean {
  return value < todayISO();
}

export function formatHoldCountdown(iso: string, now: number): { text: string; expired: boolean; urgent: boolean } {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) return { text: '—', expired: true, urgent: false };
  const remaining = Math.max(0, Math.floor((target - now) / 1000));
  const expired = remaining <= 0;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  return {
    text: expired ? 'Waktu habis' : `${minutes}:${String(seconds).padStart(2, '0')}`,
    expired,
    urgent: !expired && remaining <= 120,
  };
}
