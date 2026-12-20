import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiCalendar, FiMapPin, FiTag } from 'react-icons/fi';
import { itemAPI } from '../services/api';
import { formatDate } from '../utils/itemConstants';
import MatchResults from '../components/items/MatchResults';

const MatchesPage = () => {
  const { itemId } = useParams();
  const [sourceItem, setSourceItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await itemAPI.getMatches(itemId);
      setSourceItem(response.data.sourceItem);
      setMatches(response.data.matches || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load possible matches for this report.');
    } finally {
      setLoading(false);
    }
  }, [itemId]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={sourceItem ? `/items/${sourceItem._id}` : '/my-reports'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-900"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to {sourceItem ? 'Item Details' : 'My Reports'}
        </Link>

        <Link
          to="/my-reports"
          className="text-sm font-medium text-blue-900 hover:underline"
        >
          View My Reports
        </Link>
      </div>

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Possible Matches</h1>
        <p className="text-sm text-slate-600 mt-1">
          Rule-based comparison using category (30), title keywords (30), location (20), and date proximity (20).
        </p>
      </div>

      {sourceItem && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className={`inline-block text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                sourceItem.type === 'lost'
                  ? 'bg-red-600 text-white'
                  : 'bg-green-600 text-white'
              }`}
            >
              Your {sourceItem.type} Report
            </span>
            <h2 className="text-lg font-semibold text-slate-900">{sourceItem.title}</h2>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <FiTag className="w-3.5 h-3.5 text-blue-900" />
                {sourceItem.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <FiMapPin className="w-3.5 h-3.5 text-blue-900" />
                {sourceItem.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <FiCalendar className="w-3.5 h-3.5 text-blue-900" />
                {formatDate(sourceItem.date)}
              </span>
            </div>
          </div>

          <Link
            to={`/items/${sourceItem._id}`}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 shrink-0"
          >
            Open Report
          </Link>
        </div>
      )}

      <MatchResults
        matches={matches}
        loading={loading}
        error={error}
        sourceType={sourceItem?.type || 'lost'}
      />
    </div>
  );
};

export default MatchesPage;
