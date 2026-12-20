import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiExternalLink, FiImage, FiMapPin } from 'react-icons/fi';
import { claimAPI } from '../services/api';
import { formatDate } from '../utils/itemConstants';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';

const STATUS_BADGE = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-green-50 text-green-800 border-green-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
};

const MyClaimsPage = () => {
  const [claims, setClaims] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadClaims = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await claimAPI.getMyClaims(params);
      setClaims(response.data.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your claims.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Claims</h1>
          <p className="text-sm text-slate-600 mt-1">
            Track the verification status of ownership claims you have submitted.
          </p>
        </div>
        <Link
          to="/found"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 shrink-0"
        >
          Browse Found Items
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { label: 'All Claims', value: '' },
          { label: 'Pending', value: 'pending' },
          { label: 'Approved', value: 'approved' },
          { label: 'Rejected', value: 'rejected' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setStatusFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              statusFilter === tab.value
                ? 'bg-blue-900 text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <Alert type="error" message={error} />}

      {loading ? (
        <LoadingState label="Loading your claims..." />
      ) : claims.length === 0 ? (
        <EmptyState
          title="No claims found"
          description={
            statusFilter
              ? `You have no ${statusFilter} ownership claims.`
              : 'Browse found items and submit ownership proof if you recognize your belonging.'
          }
          actionLabel="Browse Found Items"
          actionTo="/found"
        />
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => {
            const item = claim.itemId;
            return (
              <article
                key={claim._id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-24 h-24 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {item?.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FiImage className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold text-slate-900">
                      {item?.title || 'Item removed'}
                    </h2>
                    <span
                      className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                        STATUS_BADGE[claim.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  {item && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <FiMapPin className="w-3.5 h-3.5 text-blue-900" />
                        {item.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiCalendar className="w-3.5 h-3.5 text-blue-900" />
                        Found: {formatDate(item.date)}
                      </span>
                      <span>Item status: <strong className="capitalize">{item.status}</strong></span>
                    </div>
                  )}

                  <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <strong>Your proof:</strong> {claim.proofDescription}
                  </p>

                  {claim.reviewNote && (
                    <p className="text-xs text-slate-700 bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                      <strong>Reviewer note:</strong> {claim.reviewNote}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500">
                    <span>
                      Submitted {new Date(claim.createdAt).toLocaleString('en-IN')}
                      {claim.reviewedAt &&
                        ` • Reviewed ${new Date(claim.reviewedAt).toLocaleString('en-IN')}`}
                    </span>
                    {item && (
                      <Link
                        to={`/items/${item._id}`}
                        className="inline-flex items-center gap-1 font-medium text-blue-900 hover:underline"
                      >
                        View Item
                        <FiExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyClaimsPage;
