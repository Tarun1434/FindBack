import {
  FiFlag,
  FiFileText,
  FiCheckCircle,
  FiXCircle,
  FiPackage,
  FiLock,
} from 'react-icons/fi';

const EVENT_CONFIG = {
  item_reported: {
    label: 'Item Reported',
    dotClass: 'bg-blue-900 text-white',
    Icon: FiFlag,
  },
  claim_submitted: {
    label: 'Claim Submitted',
    dotClass: 'bg-amber-500 text-white',
    Icon: FiFileText,
  },
  claim_approved: {
    label: 'Claim Approved',
    dotClass: 'bg-green-600 text-white',
    Icon: FiCheckCircle,
  },
  claim_rejected: {
    label: 'Claim Rejected',
    dotClass: 'bg-red-600 text-white',
    Icon: FiXCircle,
  },
  item_returned: {
    label: 'Item Returned',
    dotClass: 'bg-green-700 text-white',
    Icon: FiPackage,
  },
  report_closed: {
    label: 'Report Closed',
    dotClass: 'bg-slate-600 text-white',
    Icon: FiLock,
  },
};

const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const RecoveryTimeline = ({ events = [] }) => {
  if (!events || events.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 mb-2">Recovery Timeline</h2>
        <p className="text-sm text-slate-500">No timeline events recorded yet.</p>
      </div>
    );
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900 mb-1">Recovery Timeline</h2>
      <p className="text-xs text-slate-500 mb-5">
        Verified history of key report, claim, and recovery milestones.
      </p>

      <ol className="relative border-l-2 border-slate-200 ml-3.5 space-y-5">
        {events.map((evt, index) => {
          const config = EVENT_CONFIG[evt.event] || EVENT_CONFIG.item_reported;
          const Icon = config.Icon;

          return (
            <li key={`${evt.event}-${index}-${evt.createdAt}`} className="ml-6">
              <span
                className={`absolute -left-3.5 flex items-center justify-center w-7 h-7 rounded-full ring-4 ring-white ${config.dotClass}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-semibold text-slate-900">{config.label}</span>
                  <time className="text-xs text-slate-500">{formatDateTime(evt.createdAt)}</time>
                </div>
                <p className="text-xs text-slate-700">{evt.message}</p>
                {evt.actor?.name && (
                  <p className="text-[11px] text-slate-500 mt-1">
                    By: <span className="font-medium text-slate-700">{evt.actor.name}</span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
};

export default RecoveryTimeline;
