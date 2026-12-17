import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import { SeverityBadge, StatusBadge, formatDate, scoreClass } from '../components/Badges';
import type { Dashboard } from '../types';

const SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'] as const;

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await api.get<Dashboard>('/dashboard');
      setDashboard(res.data);
      setError(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load the dashboard'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return <div className="page-loader">Loading dashboard…</div>;
  }
  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">{error}</div>
        <button type="button" className="btn btn-primary" onClick={() => void load()}>
          Retry
        </button>
      </div>
    );
  }
  if (!dashboard) {
    return null;
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Review activity and findings across your connected GitHub repositories.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="muted">Total reviews</span>
          <strong>{dashboard.totalReviews}</strong>
        </div>
        <div className="stat-card">
          <span className="muted">Completed</span>
          <strong>{dashboard.completedReviews}</strong>
        </div>
        <div className="stat-card">
          <span className="muted">Pending</span>
          <strong>{dashboard.pendingReviews}</strong>
        </div>
        <div className="stat-card">
          <span className="muted">Failed</span>
          <strong>{dashboard.failedReviews}</strong>
        </div>
        <div className="stat-card">
          <span className="muted">Average score</span>
          <strong className={scoreClass(dashboard.totalReviews > 0 ? dashboard.averageScore : null)}>
            {dashboard.totalReviews > 0 ? `${dashboard.averageScore}/100` : '—'}
          </strong>
        </div>
        <div className="stat-card">
          <span className="muted">Connected repositories</span>
          <strong>{dashboard.connectedRepositories}</strong>
        </div>
      </div>

      <div className="grid grid-2 align-start">
        <div className="card">
          <div className="card-head">
            <h2>Findings by severity</h2>
            <span className="badge badge-muted">{dashboard.totalFindings} total</span>
          </div>
          <ul className="breakdown">
            {SEVERITIES.map((severity) => (
              <li key={severity}>
                <SeverityBadge severity={severity} />
                <strong>{dashboard.findingsBySeverity?.[severity] ?? 0}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <div className="card-head">
            <h2>Findings by source</h2>
          </div>
          <ul className="breakdown">
            <li>
              <span className="badge badge-muted">RULE</span>
              <strong>{dashboard.findingsBySource?.RULE ?? 0}</strong>
            </li>
            <li>
              <span className="badge badge-ai">AI</span>
              <strong>{dashboard.findingsBySource?.AI ?? 0}</strong>
            </li>
          </ul>
          <p className="muted small">
            Rule findings come from the deterministic analyzer. AI findings appear only when an AI provider is
            enabled on the server.
          </p>
        </div>
      </div>

      <div className="card table-wrap">
        <div className="card-head table-head">
          <h2>Recent reviews</h2>
          <Link to="/reviews" className="small">
            View all reviews
          </Link>
        </div>
        {dashboard.recentReviews.length === 0 ? (
          <div className="empty">
            No reviews yet. Connect a repository and run a review from its open pull requests.
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Pull request</th>
                <th>Status</th>
                <th>Score</th>
                <th>Findings</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.recentReviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <Link to={`/reviews/${review.id}`}>
                      {review.repositoryFullName}#{review.prNumber}
                    </Link>
                    <div className="muted small">{review.prTitle}</div>
                  </td>
                  <td>
                    <StatusBadge status={review.status} />
                  </td>
                  <td className={scoreClass(review.score)}>{review.score !== null ? `${review.score}/100` : '—'}</td>
                  <td>
                    {review.findingCount}
                    {review.criticalCount > 0 && <span className="badge badge-danger ml"> {review.criticalCount} critical</span>}
                  </td>
                  <td className="muted small nowrap">{formatDate(review.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
