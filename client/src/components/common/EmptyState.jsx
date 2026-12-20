import { Link } from 'react-router-dom';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({
  title = 'No items found',
  description = 'Try adjusting your search or filter criteria, or report a new item.',
  actionLabel,
  actionTo,
  onAction,
}) => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-6 py-14 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
        <FiInbox className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
