import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import { formatDate } from '../components/Badges';
import type { GitHubPullRequest, RepositoryConnection, ReviewSummary } from '../types';

export default function PullRequestsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [repo, setRepo] = useState<RepositoryConnection | null>(null);
  const [pulls, setPulls] = useState<GitHubPullRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyPr, setBusyPr] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [pullsRes, reposRes] = await Promise.all([
        api.get<GitHubPullRequest[]>(`/repositories/${id}/pulls`),
        api.get<RepositoryConnection[]>('/repositories'),
      ]);
      setPulls(pullsRes.data);
      setRepo(reposRes.data.find((item) => item.id === id) ?? null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Could not load pull requests'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const runReview = async (prNumber: number) => {
    if (!id) return;
    setBusyPr(prNumber);
    setError(null);
    setNotice(null);
    try {
      const res = await api.post<ReviewSummary>(`/repositories/${id}/reviews`, { prNumber });
      navigate(`/reviews/${res.data.id}`);
    } catch (err) {
      setError(extractErrorMessage(err, `Could not start a review for pull request #${prNumber}`));
      setBusyPr(null);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <div className="breadcrumbs small">
            <Link to="/repositories">Repositories</Link> / <span>{repo ? repo.fullName : 'Open pull requests'}</span>
          </div>
          <h1>Open pull requests</h1>
          {repo && (
            <p className="muted">
              {repo.fullName} · default branch <code>{repo.defaultBranch || '—'}</code>
            </p>
          )}
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => void load()} disabled={loading}>
          Refresh from GitHub
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert alert-success">{notice}</div>}

      {loading ? (
        <div className="page-loader">Loading open pull requests from GitHub…</div>
      ) : pulls.length === 0 ? (
        <div className="empty">This repository has no open pull requests.</div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Pull request</th>
                <th>Branches</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pulls.map((pr) => (
                <tr key={pr.number}>
                  <td className="mono">#{pr.number}</td>
                  <td>
                    <strong>{pr.title}</strong>
                    <div className="muted small">
                      {pr.author ? `by @${pr.author}` : 'unknown author'}
                      {pr.htmlUrl && (
                        <>
                          {' · '}
                          <a href={pr.htmlUrl} target="_blank" rel="noreferrer">
                            Open on GitHub
                          </a>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="mono small">
                    {pr.headBranch || '?'} → {pr.baseBranch || '?'}
                  </td>
                  <td className="muted small nowrap">{formatDate(pr.updatedAt)}</td>
                  <td className="nowrap">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => void runReview(pr.number)}
                      disabled={busyPr !== null}
                    >
                      {busyPr === pr.number ? 'Queueing…' : 'Run review'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
