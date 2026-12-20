import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  FiArrowLeft,
  FiCalendar,
  FiCheckCircle,
  FiEdit2,
  FiImage,
  FiLock,
  FiMapPin,
  FiSearch,
  FiTag,
  FiTrash2,
  FiUser,
} from 'react-icons/fi';
import { itemAPI } from '../services/api';
import { formatDate, STATUS_BADGE_CLASSES } from '../utils/itemConstants';
import LoadingState from '../components/common/LoadingState';
import Alert from '../components/common/Alert';
import ItemForm from '../components/items/ItemForm';
import ClaimSection from '../components/items/ClaimSection';
import RecoveryTimeline from '../components/items/RecoveryTimeline';

const ItemDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');
  const [isEditing, setIsEditing] = useState(Boolean(location.state?.startEditing));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchItem = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await itemAPI.getById(id);
      setItem(response.data.item);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load item details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchItem();
  }, [fetchItem]);

  const handleUpdate = async (formData) => {
    setSaving(true);
    setSuccess('');
    try {
      const response = await itemAPI.update(id, formData);
      setItem(response.data.item);
      setIsEditing(false);
      setSuccess('Item report updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this report? This action cannot be undone.'
    );
    if (!confirmed) return;

    setDeleting(true);
    setError('');
    try {
      await itemAPI.remove(id);
      navigate('/my-reports', {
        replace: true,
        state: { successMessage: 'Item report deleted successfully.' },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete item report.');
      setDeleting(false);
    }
  };

  const handleMarkReturned = async () => {
    if (!window.confirm('Mark this item as returned and complete recovery?')) return;
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const fd = new FormData();
      fd.append('status', 'returned');
      const response = await itemAPI.update(id, fd);
      setItem(response.data.item);
      setSuccess('Item marked as returned! Recovery timeline updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update item status.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading item details..." />;
  }

  if (error && !item) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Alert type="error" message={error} />
        <Link
          to="/lost"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-900 hover:underline"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to Lost Items
        </Link>
      </div>
    );
  }

  const isLost = item.type === 'lost';
  const statusClass = STATUS_BADGE_CLASSES[item.status] || STATUS_BADGE_CLASSES.open;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to={isLost ? '/lost' : '/found'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-900"
        >
          <FiArrowLeft className="w-4 h-4" />
          Back to {isLost ? 'Lost' : 'Found'} Items
        </Link>

        {item.canEdit && !isEditing && (
          <div className="flex flex-wrap items-center gap-2">
            {item.status === 'claimed' && (
              <button
                type="button"
                onClick={handleMarkReturned}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-green-700 text-white hover:bg-green-800 disabled:opacity-60 cursor-pointer"
              >
                <FiCheckCircle className="w-4 h-4" />
                Mark Returned
              </button>
            )}
            <Link
              to={`/matches/${item._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800"
            >
              <FiSearch className="w-4 h-4" />
              Possible Matches
            </Link>
            <button
              type="button"
              onClick={() => {
                setSuccess('');
                setIsEditing(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FiEdit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              <FiTrash2 className="w-4 h-4" />
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      {success && <Alert type="success" message={success} />}
      {error && <Alert type="error" message={error} />}

      {isEditing ? (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Edit Item Report</h1>
          <p className="text-sm text-slate-600 mb-6">
            Update the details or photograph for your {item.type} item report.
          </p>
          <ItemForm
            type={item.type}
            initialData={item}
            onSubmit={handleUpdate}
            submitting={saving}
            submitLabel="Save Changes"
            onCancel={() => setIsEditing(false)}
          />
        </div>
      ) : (
        <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="grid md:grid-cols-2">
            <div className="bg-slate-100 min-h-72 max-h-[420px] flex items-center justify-center overflow-hidden">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 gap-2 p-8">
                  <FiImage className="w-12 h-12" />
                  <span className="text-sm">No photograph uploaded</span>
                </div>
              )}
            </div>

            <div className="p-6 sm:p-8 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`text-xs font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                    isLost ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                  }`}
                >
                  {isLost ? 'Lost Item' : 'Found Item'}
                </span>
                <span
                  className={`text-xs font-medium capitalize px-2.5 py-1 rounded-full border ${statusClass}`}
                >
                  Status: {item.status}
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-4">{item.title}</h1>

              <dl className="space-y-2.5 text-sm text-slate-700 mb-6">
                <div className="flex items-center gap-2">
                  <FiTag className="w-4 h-4 text-blue-900 shrink-0" />
                  <dt className="font-medium text-slate-500">Category:</dt>
                  <dd>{item.category}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <FiMapPin className="w-4 h-4 text-blue-900 shrink-0" />
                  <dt className="font-medium text-slate-500">Location:</dt>
                  <dd>{item.location}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <FiCalendar className="w-4 h-4 text-blue-900 shrink-0" />
                  <dt className="font-medium text-slate-500">{isLost ? 'Lost Date:' : 'Found Date:'}</dt>
                  <dd>{formatDate(item.date)}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <FiUser className="w-4 h-4 text-blue-900 shrink-0" />
                  <dt className="font-medium text-slate-500">Reported by:</dt>
                  <dd>{item.userId?.name || 'FindBack User'}</dd>
                </div>
              </dl>

              <div className="border-t border-slate-200 pt-4">
                <h2 className="text-sm font-semibold text-slate-900 mb-1.5">Description</h2>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              </div>
            </div>
          </div>

          {item.canEdit && (
            <div className="border-t border-blue-200 bg-blue-50/70 p-6">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-blue-950 mb-1">
                <FiLock className="w-4 h-4 text-blue-900" />
                Private Identifying Details (Visible only to you &amp; admins)
              </h2>
              <p className="text-sm text-blue-900 whitespace-pre-line">
                {item.identifyingDetails || 'No private identifying details were added for this report.'}
              </p>
            </div>
          )}

          {!item.canEdit && (
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs text-slate-600">
              Private identifying details are hidden for security and visible only to the reporter and authorized administrators.
            </div>
          )}
        </article>
      )}

      {!isEditing && (
        <>
          <ClaimSection item={item} onItemUpdated={fetchItem} />
          <RecoveryTimeline events={item.timeline || []} />
        </>
      )}
    </div>
  );
};

export default ItemDetailsPage;
