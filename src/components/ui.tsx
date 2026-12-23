import type { ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, Inbox, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router';
import {
  bookingStatusLabel,
  bookingStatusTone,
  paymentStatusLabel,
  type StatusTone,
} from '../lib/format';

export function StatusBadge({ status, kind = 'booking' }: { status: string; kind?: 'booking' | 'payment' }) {
  const label = kind === 'booking' ? bookingStatusLabel(status) : paymentStatusLabel(status);
  let tone: StatusTone;
  if (kind === 'payment') {
    tone =
      status === 'PAID'
        ? 'success'
        : status === 'FAILED'
          ? 'danger'
          : status === 'REFUNDED'
            ? 'info'
            : 'pending';
  } else {
    tone = bookingStatusTone(status);
  }
  return <span className={`status-badge status-badge--${tone}`}>{label}</span>;
}

export function Spinner({ size = 18, label }: { size?: number; label?: string }) {
  return (
    <span className="spinner-wrap" role="status" aria-live="polite">
      <LoaderCircle size={size} className="spin" aria-hidden="true" />
      {label ? <span>{label}</span> : <span className="sr-only">Memuat</span>}
    </span>
  );
}

export function LoadingBlock({ label = 'Memuat data…' }: { label?: string }) {
  return (
    <div className="state-card" role="status" aria-live="polite">
      <LoaderCircle size={26} className="spin" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorNotice({
  title = 'Ada yang belum berhasil',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="inline-notice inline-notice--danger" role="alert">
      <AlertTriangle size={19} aria-hidden="true" />
      <div className="inline-notice-body">
        <strong>{title}</strong>
        <p>{message}</p>
        {onRetry ? (
          <button type="button" className="text-button" onClick={onRetry}>
            Coba lagi
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="state-card state-card--empty">
      <span className="state-icon" aria-hidden="true">
        {icon ?? <Inbox size={26} />}
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action ? <div className="state-action">{action}</div> : null}
    </div>
  );
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="back-link">
      <ArrowLeft size={16} aria-hidden="true" />
      {children}
    </Link>
  );
}

export function StepRail({ current }: { current: 1 | 2 | 3 | 4 }) {
  const steps = [
    { n: 1, label: 'Pilih penerbangan' },
    { n: 2, label: 'Data penumpang' },
    { n: 3, label: 'Pembayaran' },
    { n: 4, label: 'E-tiket' },
  ];
  return (
    <ol className="step-rail" aria-label="Tahapan pemesanan">
      {steps.map((step) => (
        <li
          key={step.n}
          className={`step-rail-item ${step.n === current ? 'is-current' : ''} ${step.n < current ? 'is-done' : ''}`}
          aria-current={step.n === current ? 'step' : undefined}
        >
          <span className="step-number">{step.n < current ? '✓' : step.n}</span>
          <span>{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
