import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FiPlusCircle,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiCalendar,
  FiImage,
  FiSearch,
} from 'react-icons/fi';
import { itemAPI } from '../services/api';
import { formatDate, STATUS_BADGE_CLASSES } from '../utils/itemConstants';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import Alert from '../components/common/Alert';

const MyReportsPage = () => {
  const location = useLocation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [typeFilter, setTypeFilter] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchMyReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const response = await itemAPI.getMyReports(params);
      setItems(response.data.items);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your reports.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    fetchMyReports();
  }, [fetchMyReports]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this report permanently?');
    if (!confirmed) return;

    setDeletingId(id);
    setError('');
    setSuccess('');
    try {
      await itemAPI.remove(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
      setSuccess('Item report deleted successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete report.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">My Reports</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage all lost and found item reports you have submitted.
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

      <div className="flex gap-2">
        {[
          { label: 'All Reports', value: '' },
          { label: 'Lost', value: 'lost' },
          { label: 'Found', value: 'found' },
        ].map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setTypeFilter(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              typeFilter === tab.value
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
        <LoadingState label="Loading your reports..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No reports yet"
          description={
            typeFilter
              ? `You haven't submitted any ${typeFilter} item reports yet.`
              : 'Start by reporting a lost belonging or an item you found.'
          }
          actionLabel="Report Lost Item"
          actionTo="/report-lost"
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isLost = item.type === 'lost';
            const statusClass = STATUS_BADGE_CLASSES[item.status] || STATUS_BADGE_CLASSES.open;

            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-full sm:w-24 h-24 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FiImage className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                        isLost ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                      }`}
                    >
                      {item.type}
                    </span>
                    <span
                      className={`text-[11px] font-medium capitalize px-2 py-0.5 rounded-full border ${statusClass}`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs text-slate-500">{item.category}</span>
                  </div>

                  <h2 className="text-base font-semibold text-slate-900 truncate">{item.title}</h2>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-1.5">
                    <span className="inline-flex items-center gap-1">
                      <FiMapPin className="w-3.5 h-3.5 text-blue-900" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FiCalendar className="w-3.5 h-3.5 text-blue-900" />
                      {formatDate(item.date)}
                    </span>
                  </div>
                </div>

                <div className="flex sm:flex-col md:flex-row gap-2 shrink-0">
                  <Link
                    to={`/matches/${item._id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-900 text-white hover:bg-blue-800"
                  >
                    <FiSearch className="w-3.5 h-3.5" />
                    Matches
                  </Link>
                  <Link
                    to={`/items/${item._id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 text-blue-900 hover:bg-blue-100"
                  >
                    <FiEye className="w-3.5 h-3.5" />
                    View
                  </Link>
                  <Link
                    to={`/items/${item._id}`}
                    state={{ startEditing: true }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    disabled={deletingId === item._id}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                    {deletingId === item._id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyReportsPage;
