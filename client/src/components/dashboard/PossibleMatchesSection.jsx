import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiSearch } from 'react-icons/fi';
import { itemAPI } from '../../services/api';
import LoadingState from '../common/LoadingState';
import Alert from '../common/Alert';

const PossibleMatchesSection = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reportMatches, setReportMatches] = useState([]);

  useEffect(() => {
    const loadMatches = async () => {
      setLoading(true);
      setError('');
      try {
        const reportsRes = await itemAPI.getMyReports({ limit: 5 });
        const activeReports = (reportsRes.data?.items || []).filter((item) =>
          ['open', 'matched', 'claimed'].includes(item.status)
        );

        if (activeReports.length === 0) {
          setReportMatches([]);
          setLoading(false);
          return;
        }

        const results = await Promise.all(
          activeReports.map(async (report) => {
            const matchRes = await itemAPI.getMatches(report._id);
            const matches = matchRes.data?.matches || [];
            return {
              report,
              matchCount: matches.length,
              topMatch: matches[0] || null,
            };
          })
        );

        setReportMatches(results);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load possible matches right now.');
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, []);

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FiSearch className="w-4 h-4 text-blue-900" />
            Possible Matches
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Rule-based match suggestions for your active lost and found reports.
          </p>
        </div>
        <Link to="/my-reports" className="text-xs font-medium text-blue-900 hover:underline">
          Manage Reports
        </Link>
      </div>

      {loading ? (
        <LoadingState label="Checking for possible matches..." />
      ) : error ? (
        <Alert type="error" message={error} />
      ) : reportMatches.length === 0 ? (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 text-sm text-slate-600">
          You have no active reports yet. Submit a lost or found report to see possible match suggestions here.
        </div>
      ) : (
        <div className="space-y-3">
          {reportMatches.map(({ report, matchCount, topMatch }) => (
            <div
              key={report._id}
              className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                      report.type === 'lost'
                        ? 'bg-red-600 text-white'
                        : 'bg-green-600 text-white'
                    }`}
                  >
                    {report.type}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 truncate">{report.title}</h3>
                </div>

                {matchCount > 0 && topMatch ? (
                  <p className="text-xs text-slate-600">
                    <strong className="text-green-700">
                      {matchCount} possible {matchCount === 1 ? 'match' : 'matches'}
                    </strong>{' '}
                    — top suggestion: <span className="font-medium">{topMatch.title}</span> (
                    {topMatch.matchScore}%, {topMatch.matchLabel})
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    No matching reports found yet for this item.
                  </p>
                )}
              </div>

              <Link
                to={`/matches/${report._id}`}
                className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-lg text-xs font-medium bg-blue-50 text-blue-900 hover:bg-blue-900 hover:text-white transition-colors shrink-0"
              >
                {matchCount > 0 ? 'View Matches' : 'Check Matches'}
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default PossibleMatchesSection;
