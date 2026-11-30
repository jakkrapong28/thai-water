'use client';

import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Info,
  Minus,
} from 'lucide-react';

const TONE_ICONS = {
  critical: AlertTriangle,
  warning: AlertCircle,
  ok: CheckCircle2,
  info: Info,
  stale: Clock,
};

export function StatusBadge({ tone = 'info', label }) {
  const Icon = TONE_ICONS[tone] || Info;
  return (
    <span className={`status-badge tone-${tone}`}>
      <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function TrendValue({ delta }) {
  if (delta === null || delta === undefined || delta === '' || !Number.isFinite(Number(delta))) {
    return <span className="trend-pill is-flat">ไม่มีค่าเทียบ</span>;
  }
  const change = Number(delta);
  const cm = Math.round(change * 100);
  if (change > 0) {
    return (
      <span className="trend-pill is-up mono">
        <ArrowUp size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>+{cm} ซม.</span>
      </span>
    );
  }
  if (change < 0) {
    return (
      <span className="trend-pill is-down mono">
        <ArrowDown size={13} strokeWidth={1.75} aria-hidden="true" />
        <span>{cm} ซม.</span>
      </span>
    );
  }
  return (
    <span className="trend-pill is-flat mono">
      <Minus size={13} strokeWidth={1.75} aria-hidden="true" />
      <span>0 ซม.</span>
    </span>
  );
}

export default StatusBadge;
