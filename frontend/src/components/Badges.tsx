import type { FindingSeverity, ReviewStatus } from '../types';

const severityClass: Record<FindingSeverity, string> = {
  CRITICAL: 'badge-danger',
  HIGH: 'badge-warning',
  MEDIUM: 'badge-info',
  LOW: 'badge-muted',
  INFO: 'badge-muted',
};

export function SeverityBadge({ severity }: { severity: FindingSeverity }) {
  return <span className={`badge ${severityClass[severity]}`}>{severity}</span>;
}

const statusClass: Record<ReviewStatus, string> = {
  PENDING: 'badge-warning',
  COMPLETED: 'badge-success',
  FAILED: 'badge-danger',
};

export function StatusBadge({ status }: { status: ReviewStatus }) {
  return <span className={`badge ${statusClass[status]}`}>{status}</span>;
}

export function SourceBadge({ source }: { source: string }) {
  return (
    <span className={`badge ${source === 'AI' ? 'badge-ai' : 'badge-muted'}`}>{source === 'AI' ? 'AI' : 'RULE'}</span>
  );
}

export function scoreClass(score: number | null): string {
  if (score === null) return 'score-none';
  if (score >= 85) return 'score-good';
  if (score >= 60) return 'score-mid';
  return 'score-low';
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
