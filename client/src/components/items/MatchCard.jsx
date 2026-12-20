import { Link } from 'react-router-dom';
import { FiCalendar, FiCheckCircle, FiImage, FiMapPin, FiTag } from 'react-icons/fi';
import { formatDate } from '../../utils/itemConstants';

const LEVEL_STYLES = {
  high: {
    badge: 'bg-green-50 text-green-800 border-green-200',
    scoreBg: 'bg-green-600 text-white',
    bar: 'bg-green-600',
  },
  moderate: {
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    scoreBg: 'bg-amber-500 text-white',
    bar: 'bg-amber-500',
  },
  low: {
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    scoreBg: 'bg-slate-600 text-white',
    bar: 'bg-slate-500',
  },
};

const MatchCard = ({ match }) => {
  const style = LEVEL_STYLES[match.matchLevel] || LEVEL_STYLES.low;
  const breakdown = match.scoreBreakdown || {};

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="h-44 bg-slate-100 relative overflow-hidden">
        {match.image ? (
          <img
            src={match.image}
            alt={match.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
            <FiImage className="w-8 h-8" />
            <span className="text-xs">No photo provided</span>
          </div>
        )}

        <span
          className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm ${style.scoreBg}`}
        >
          {match.matchScore}% Match
        </span>

        <span className="absolute top-3 right-3 text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-white/95 text-slate-800 border border-slate-200">
          {match.type}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col space-y-3">
        <div>
          <span
            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border mb-2 ${style.badge}`}
          >
            {match.matchLabel}
          </span>
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1">{match.title}</h3>
        </div>

        {/* Simple score bar */}
        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${style.bar}`}
            style={{ width: `${Math.min(Math.max(match.matchScore, 0), 100)}%` }}
          />
        </div>

        <div className="space-y-1 text-xs text-slate-600">
          <p className="flex items-center gap-1.5">
            <FiTag className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span>{match.category}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <FiMapPin className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span className="line-clamp-1">{match.location}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <FiCalendar className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span>{formatDate(match.date)}</span>
          </p>
        </div>

        {match.reasons?.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <p className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5">
              Why it matched
            </p>
            <ul className="space-y-1">
              {match.reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-1.5 text-xs text-slate-600">
                  <FiCheckCircle className="w-3.5 h-3.5 text-blue-900 mt-0.5 shrink-0" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-4 gap-1 text-[10px] text-slate-500 text-center pt-1">
          <div className="bg-slate-50 rounded py-1 border border-slate-100">
            <span className="block font-semibold text-slate-700">{breakdown.category ?? 0}/30</span>
            Cat
          </div>
          <div className="bg-slate-50 rounded py-1 border border-slate-100">
            <span className="block font-semibold text-slate-700">{breakdown.keywords ?? 0}/30</span>
            Title
          </div>
          <div className="bg-slate-50 rounded py-1 border border-slate-100">
            <span className="block font-semibold text-slate-700">{breakdown.location ?? 0}/20</span>
            Loc
          </div>
          <div className="bg-slate-50 rounded py-1 border border-slate-100">
            <span className="block font-semibold text-slate-700">{breakdown.date ?? 0}/20</span>
            Date
          </div>
        </div>

        <Link
          to={`/items/${match.matchedItemId}`}
          className="mt-auto block text-center w-full py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 transition-colors"
        >
          View Details
        </Link>
      </div>
    </article>
  );
};

export default MatchCard;
