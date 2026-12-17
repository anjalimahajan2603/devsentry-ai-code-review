import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import { StatusBadge, formatDate, scoreClass } from '../components/Badges';
import type { ReviewSummary } from '../types';

export default function ReviewsPage() {
  const [searchParams] = useSearchParams();
  const repositoryId = searchParams.get('repositoryId');

  const [reviews, setReviews] = useState<ReviewSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const pollTimer = useRef<number | null>(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get<ReviewSummary[]>('/reviews', {
          params: { repositoryId: repositoryId || undefined, limit: 50 },
        });
        setReviews(res.data);
        setError(null);
      } catch (err) {
        setError(extractErrorMessage(err, 'Could not load reviews'));
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [repositoryId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const hasPending = reviews.some((review) => review.status === 'PENDING');
  useEffect(() => {
    if (!hasPending) return undefined;
    pollTimer.current = window.setInterval(() => {
      void load(true);
    }, 4000);
    return () => {
      if (pollTimer.current !== null) {
        window.clearInterval(pollTimer.current);
      }
    };
  }, [hasPending, load]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Reviews</h1>
          <p className="muted">
            {repositoryId
              ? 'Showing reviews for the selected repository. Pending reviews refresh automatically.'
              : 'All pull request reviews for your repositories. Pending reviews refresh automatically.'}
          </p>
          {repositoryId && (
            <Link to="/reviews" className="small">
              Clear repository filter
            </Link>
          )}
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => void load()} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="page-loader">Loading reviews…</div>
      ) : reviews.length === 0 ? (
        <div className="empty">
          No reviews yet. Open a connected repository and use “Run review” on one of its open pull requests.
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Pull request</th>
                <th>Status</th>
                <th>Score</th>
                <th>Findings</th>
                <th>Trigger</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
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
                    <strong>{review.findingCount}</strong>
                    <div className="badge-row ml0">
                      {review.criticalCount > 0 && <span className="badge badge-danger">{review.criticalCount} critical</span>}
                      {review.highCount > 0 && <span className="badge badge-warning">{review.highCount} high</span>}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-muted">{review.triggerSource}</span>
                  </td>
                  <td className="muted small nowrap">{formatDate(review.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
