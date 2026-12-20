import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiClock,
  FiExternalLink,
  FiFileText,
  FiPackage,
  FiShield,
  FiTrash2,
  FiUsers,
  FiXCircle,
} from 'react-icons/fi';
import { adminAPI, claimAPI, dashboardAPI } from '../services/api';
import { ITEM_STATUSES, formatDate, STATUS_BADGE_CLASSES } from '../utils/itemConstants';
import StatCard from '../components/dashboard/StatCard';
import LoadingState from '../components/common/LoadingState';
import Alert from '../components/common/Alert';

const CLAIM_BADGE = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-green-50 text-green-800 border-green-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
};

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [claims, setClaims] = useState([]);
  const [items, setItems] = useState([]);
  const [users, setUsers] = useState([]);
  const [claimFilter, setClaimFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadTabData = useCallback(async (tab) => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'overview') {
        const res = await dashboardAPI.getAdmin();
        setOverview(res.data);
      } else if (tab === 'claims') {
        const res = await adminAPI.getClaims(claimFilter ? { status: claimFilter } : {});
        setClaims(res.data.claims || []);
      } else if (tab === 'items') {
        const res = await adminAPI.getItems();
        setItems(res.data.items || []);
      } else if (tab === 'users') {
        const res = await adminAPI.getUsers();
        setUsers(res.data.users || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [claimFilter]);

  useEffect(() => {
    loadTabData(activeTab);
  }, [activeTab, loadTabData]);

  const handleClaimAction = async (claimId, nextStatus) => {
    const confirmed = window.confirm(
      nextStatus === 'approved'
        ? 'Approve this ownership claim? Other pending claims for the same item will be rejected.'
        : 'Reject this ownership claim?'
    );
    if (!confirmed) return;

    setBusyId(claimId);
    setError('');
    setSuccess('');
    try {
      await claimAPI.updateStatus(claimId, { status: nextStatus });
      setSuccess(`Claim ${nextStatus} successfully.`);
      await loadTabData(activeTab);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to mark claim as ${nextStatus}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleItemStatusChange = async (itemId, nextStatus) => {
    setBusyId(itemId);
    setError('');
    setSuccess('');
    try {
      await adminAPI.updateItemStatus(itemId, nextStatus);
      setSuccess(`Item status updated to ${nextStatus}.`);
      setItems((prev) =>
        prev.map((item) => (item._id === itemId ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update item status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteItem = async (itemId, title) => {
    const confirmed = window.confirm(
      `Remove report "${title}" and its associated claims? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(itemId);
    setError('');
    setSuccess('');
    try {
      await adminAPI.deleteItem(itemId);
      setSuccess('Item report removed successfully.');
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove item report.');
    } finally {
      setBusyId(null);
    }
  };

  const stats = overview?.stats || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 mb-2">
            <FiShield className="w-3.5 h-3.5" />
            Administrator Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Review claims, manage lost &amp; found reports, and monitor platform activity.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'claims', label: 'Claims' },
          { key: 'items', label: 'Items' },
          { key: 'users', label: 'Users' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setSuccess('');
              setActiveTab(tab.key);
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-blue-900 text-white'
                : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {success && <Alert type="success" message={success} />}
      {error && <Alert type="error" message={error} />}

      {loading ? (
        <LoadingState label="Loading admin data..." />
      ) : activeTab === 'overview' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Registered Users" value={stats.totalUsers ?? 0} icon={FiUsers} accent="blue" />
            <StatCard
              label="Total Reports"
              value={stats.totalItems ?? 0}
              icon={FiFileText}
              accent="blue"
              hint={`${stats.totalLostItems ?? 0} lost • ${stats.totalFoundItems ?? 0} found`}
            />
            <StatCard
              label="Pending Claims"
              value={stats.pendingClaims ?? 0}
              icon={FiClock}
              accent="amber"
              hint={`${stats.approvedClaims ?? 0} approved • ${stats.rejectedClaims ?? 0} rejected`}
            />
            <StatCard
              label="Returned Items"
              value={stats.returnedItems ?? 0}
              icon={FiPackage}
              accent="green"
              hint={`${stats.claimedItems ?? 0} claimed • ${stats.closedItems ?? 0} closed`}
            />
          </div>

          <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Pending Claims</h2>
              <button
                type="button"
                onClick={() => setActiveTab('claims')}
                className="text-xs font-medium text-blue-900 hover:underline cursor-pointer"
              >
                Review all claims →
              </button>
            </div>

            {overview?.recentPendingClaims?.length > 0 ? (
              <div className="space-y-3">
                {overview.recentPendingClaims.map((claim) => (
                  <div
                    key={claim._id}
                    className="border border-slate-200 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {claim.itemId?.title || 'Item'}
                      </p>
                      <p className="text-xs text-slate-600">
                        Claimant: {claim.claimantId?.name} ({claim.claimantId?.email})
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleClaimAction(claim._id, 'approved')}
                        disabled={busyId === claim._id}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-green-700 text-white hover:bg-green-800 disabled:opacity-60 cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleClaimAction(claim._id, 'rejected')}
                        disabled={busyId === claim._id}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No pending claims right now.</p>
            )}
          </section>
        </div>
      ) : activeTab === 'claims' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Pending', value: 'pending' },
              { label: 'Approved', value: 'approved' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'All', value: '' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setClaimFilter(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  claimFilter === opt.value
                    ? 'bg-slate-800 text-white'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {claims.length === 0 ? (
            <p className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              No claims matched this status filter.
            </p>
          ) : (
            <div className="space-y-3">
              {claims.map((claim) => (
                <article
                  key={claim._id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {claim.itemId?.title || 'Item removed'}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Claimant: <strong>{claim.claimantId?.name}</strong> ({claim.claimantId?.email})
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                        CLAIM_BADGE[claim.status] || CLAIM_BADGE.pending
                      }`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-800 space-y-1">
                    <p className="whitespace-pre-line">{claim.proofDescription}</p>
                    {claim.supportingInfo && (
                      <p className="text-xs text-slate-600 pt-1">
                        <strong>Supporting info:</strong> {claim.supportingInfo}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      Submitted {formatDate(claim.createdAt)}
                      {claim.reviewedBy?.name && ` • Reviewed by ${claim.reviewedBy.name}`}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {claim.itemId && (
                        <Link
                          to={`/items/${claim.itemId._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
                        >
                          View Item
                          <FiExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      {claim.status === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleClaimAction(claim._id, 'approved')}
                            disabled={busyId === claim._id}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-700 text-white hover:bg-green-800 disabled:opacity-60 cursor-pointer"
                          >
                            <FiCheckCircle className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClaimAction(claim._id, 'rejected')}
                            disabled={busyId === claim._id}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                          >
                            <FiXCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'items' ? (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Reporter</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No item reports found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <Link
                        to={`/items/${item._id}`}
                        className="font-semibold text-slate-900 hover:text-blue-900"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {item.category} • {item.location}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                          item.type === 'lost'
                            ? 'bg-red-600 text-white'
                            : 'bg-green-600 text-white'
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{item.userId?.name}</p>
                      <p>{item.userId?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={item.status}
                        disabled={busyId === item._id}
                        onChange={(e) => handleItemStatusChange(item._id, e.target.value)}
                        className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${
                          STATUS_BADGE_CLASSES[item.status] || STATUS_BADGE_CLASSES.open
                        }`}
                      >
                        {ITEM_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item._id, item.title)}
                        disabled={busyId === item._id}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                      >
                        <FiTrash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No registered users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                          u.role === 'admin'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-blue-50 text-blue-900 border-blue-200'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDate(u.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
