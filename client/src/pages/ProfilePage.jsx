import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiShield, FiCalendar, FiRefreshCw, FiLogOut } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import Alert from '../components/common/Alert';
import PossibleMatchesSection from '../components/dashboard/PossibleMatchesSection';

const ProfilePage = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleRefresh = async () => {
    setRefreshing(true);
    setFeedback({ type: '', message: '' });
    const updatedUser = await refreshUser();
    setRefreshing(false);

    if (updatedUser) {
      setFeedback({ type: 'success', message: 'Profile refreshed from /api/auth/me.' });
    } else {
      setFeedback({ type: 'error', message: 'Could not refresh profile. Please try again.' });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'N/A';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-900 text-white flex items-center justify-center text-xl font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1>
              <p className="text-sm text-slate-600">{user?.email}</p>
            </div>
          </div>

          <span
            className={`self-start sm:self-center text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full border ${
              user?.role === 'admin'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-blue-50 text-blue-900 border-blue-200'
            }`}
          >
            {user?.role}
          </span>
        </div>

        {feedback.message && (
          <div className="mt-4">
            <Alert type={feedback.type} message={feedback.message} />
          </div>
        )}

        <dl className="grid sm:grid-cols-2 gap-4 mt-6">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
              <FiUser className="w-3.5 h-3.5" />
              Full Name
            </dt>
            <dd className="text-sm font-medium text-slate-900">{user?.name}</dd>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
              <FiMail className="w-3.5 h-3.5" />
              Email Address
            </dt>
            <dd className="text-sm font-medium text-slate-900">{user?.email}</dd>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
              <FiShield className="w-3.5 h-3.5" />
              Account Role
            </dt>
            <dd className="text-sm font-medium text-slate-900 capitalize">{user?.role}</dd>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
              <FiCalendar className="w-3.5 h-3.5" />
              Member Since
            </dt>
            <dd className="text-sm font-medium text-slate-900">{memberSince}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-slate-200">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Profile'}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-700 border border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <FiLogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      <PossibleMatchesSection />

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-blue-900">
        <span>
          View, edit, or delete your submitted lost and found reports anytime from My Reports.
        </span>
        <Link
          to="/my-reports"
          className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 shrink-0"
        >
          Open My Reports
        </Link>
      </div>
    </div>
  );
};

export default ProfilePage;
