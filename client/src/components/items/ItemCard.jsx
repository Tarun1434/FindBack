import { Link } from 'react-router-dom';
import { FiMapPin, FiCalendar, FiTag, FiImage } from 'react-icons/fi';
import { formatDate, STATUS_BADGE_CLASSES } from '../../utils/itemConstants';

const ItemCard = ({ item }) => {
  const isLost = item.type === 'lost';
  const statusClass = STATUS_BADGE_CLASSES[item.status] || STATUS_BADGE_CLASSES.open;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
      <div className="h-44 bg-slate-100 relative overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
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
          className={`absolute top-3 left-3 text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
            isLost ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
          }`}
        >
          {isLost ? 'Lost' : 'Found'}
        </span>

        {item.status && item.status !== 'open' && (
          <span
            className={`absolute top-3 right-3 text-[11px] font-medium capitalize px-2.5 py-0.5 rounded-full border ${statusClass}`}
          >
            {item.status}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-base font-semibold text-slate-900 line-clamp-1 mb-2">
          {item.title}
        </h3>

        <div className="space-y-1.5 text-xs text-slate-600 mb-4">
          <p className="flex items-center gap-1.5">
            <FiTag className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span>{item.category}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <FiMapPin className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span className="line-clamp-1">{item.location}</span>
          </p>
          <p className="flex items-center gap-1.5">
            <FiCalendar className="w-3.5 h-3.5 text-blue-900 shrink-0" />
            <span>{formatDate(item.date)}</span>
          </p>
        </div>

        <Link
          to={`/items/${item._id}`}
          className="mt-auto block text-center w-full py-2 rounded-lg text-sm font-medium bg-blue-50 text-blue-900 hover:bg-blue-900 hover:text-white transition-colors"
        >
          View Details
        </Link>
      </div>
    </article>
  );
};

export default ItemCard;
