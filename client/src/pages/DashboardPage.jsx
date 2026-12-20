import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiPackage,
  FiPlusCircle,
  FiSearch,
} from 'react-icons/fi';
import { dashboardAPI } from '../services/api';
import useAuth from '../hooks/useAuth';
import StatCard from '../components/dashboard/StatCard';
import LoadingState from '../components/common/LoadingState';
import Alert from '../components/common/Alert';

const ACTIVITY_LABELS = {
  item_reported: 'Reported',
  claim_submitted: 'Claim Submitted',
  claim_approved: 'Claim Approved',
  claim_rejected: 'Claim Rejected',
  item_returned: 'Returned',
  report_closed: 'Closed',
};

const ACTIVITY_BADGE = {
  item_reported: 'bg-blue-50 text-blue-800 border-blue-200',
  claim_submitted: 'bg-amber-50 text-amber-800 border-amber-200',
  claim_approved: 'bg-green-50 text-green-800 border-green-200',
  claim_rejected: 'bg-red-50 text-red-800 border-red-200',
  item_returned: 'bg-green-50 text-green-800 border-green-200',
  report_closed: 'bg-slate-100 text-slate-700 border-slate-300',
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardAPI.getUser();
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingState label="Loading your dashboard..." />;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert type="error" message={error} />
        <button
          type="button"
          onClick={loadDashboard}
          className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = data?.stats || {};
  const matches = data?.possibleMatches || [];
  const activity = data?.recentActivity || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track your lost &amp; found reports, possible matches, and ownership claims.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/report-lost"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700"
          >
            <FiPlusCircle className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/report-found"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-green-700 text-white hover:bg-green-800"
          >
            <FiPlusCircle className="w-4 h-4" />
            Report Found
          </Link>
        </div>
      </div>

      {stats.incomingPendingClaims > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-amber-950">
          <span>
            You have <strong>{stats.incomingPendingClaims}</strong> pending ownership{' '}
            {stats.incomingPendingClaims === 1 ? 'claim' : 'claims'} awaiting your review on your found items.
          </span>
          <Link
            to="/my-reports"
            className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg text-xs font-medium bg-amber-700 text-white hover:bg-amber-800 shrink-0"
          >
            Review Claims
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Lost Reports" value={stats.totalLostReports ?? 0} icon={FiAlertCircle} accent="red" />
        <StatCard label="Found Reports" value={stats.totalFoundReports ?? 0} icon={FiCheckCircle} accent="green" />
        <StatCard label="Possible Matches" value={stats.possibleMatchesCount ?? 0} icon={FiSearch} accent="blue" />
        <StatCard label="Pending Claims" value={stats.pendingClaims ?? 0} icon={FiClock} accent="amber" />
        <StatCard label="Approved Claims" value={stats.approvedClaims ?? 0} icon={FiFileText} accent="green" />
        <StatCard
          label="Recovered Items"
          value={stats.recoveredItems ?? 0}
          icon={FiPackage}
          accent="green"
          hint={`${stats.activeReports ?? 0} active report(s)`}
        />
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Possible Matches */}
        <section className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Possible Matches</h2>
            <Link to="/my-reports" className="text-xs font-medium text-blue-900 hover:underline shrink-0">
              My Reports
            </Link>
          </div>

          {matches.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-5">
              No active reports yet. Submit a lost or found item to discover potential matches.
            </p>
          ) : (
            <div className="space-y-3">
              {matches.map(({ report, matchCount, topMatch }) => (
                <div
                  key={report._id}
                  className="border border-slate-200 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 min-w-0">
                      <span
                        className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                          report.type === 'lost'
                            ? 'bg-red-600 text-white'
                            : 'bg-green-600 text-white'
                        }`}
                      >
                        {report.type}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {report.title}
                      </p>
                    </div>
                    {matchCount > 0 && topMatch ? (
                      <p className="text-xs text-slate-600 break-words">
                        <strong className="text-green-700">{matchCount} match(es)</strong> — top:{' '}
                        {topMatch.title} ({topMatch.matchScore}%)
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500">No matches found yet.</p>
                    )}
                  </div>
                  <Link
                    to={`/matches/${report._id}`}
                    className="inline-flex items-center justify-center gap-1 text-xs font-medium text-blue-900 bg-blue-50 hover:bg-blue-900 hover:text-white px-3 py-1.5 rounded-lg transition-colors shrink-0 self-start sm:self-center"
                  >
                    Matches
                    <FiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity & Recovery Timeline */}
        <section className="min-w-0 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
            <Link to="/my-claims" className="text-xs font-medium text-blue-900 hover:underline shrink-0">
              My Claims
            </Link>
          </div>

          {activity.length === 0 ? (
            <p className="text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-5">
              Your report and claim activity timeline will appear here once you interact with FindBack.
            </p>
          ) : (
            <ul className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {activity.map((entry) => (
                <li
                  key={entry.id}
                  className="border border-slate-200 rounded-lg p-3 flex flex-col gap-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        ACTIVITY_BADGE[entry.event] || ACTIVITY_BADGE.item_reported
                      }`}
                    >
                      {ACTIVITY_LABELS[entry.event] || entry.event}
                    </span>
                    <time className="text-[11px] text-slate-500">
                      {new Date(entry.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                  </div>
                  <Link
                    to={`/items/${entry.itemId}`}
                    className="text-xs text-slate-800 hover:text-blue-900 hover:underline"
                  >
                    {entry.message}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;
