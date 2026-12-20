import { FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

const STYLES = {
  error: {
    container: 'bg-red-50 border-red-200 text-red-800',
    Icon: FiAlertCircle,
  },
  success: {
    container: 'bg-green-50 border-green-200 text-green-800',
    Icon: FiCheckCircle,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    Icon: FiAlertCircle,
  },
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-900',
    Icon: FiInfo,
  },
};

const Alert = ({ type = 'info', message }) => {
  if (!message) return null;

  const { container, Icon } = STYLES[type] || STYLES.info;

  return (
    <div
      className={`flex items-start gap-2.5 px-4 py-3 rounded-lg border text-sm ${container}`}
      role="alert"
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export default Alert;
