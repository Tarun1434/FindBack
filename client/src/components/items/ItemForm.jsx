import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiExternalLink, FiLock } from 'react-icons/fi';
import { ITEM_CATEGORIES, formatDate, toDateInputValue } from '../../utils/itemConstants';
import { itemAPI } from '../../services/api';
import Alert from '../common/Alert';
import ImageUpload from './ImageUpload';

const ItemForm = ({
  type = 'lost',
  initialData = null,
  onSubmit,
  submitting = false,
  submitLabel,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    category: initialData?.category || '',
    description: initialData?.description || '',
    location: initialData?.location || '',
    date: toDateInputValue(initialData?.date) || '',
    identifyingDetails: initialData?.identifyingDetails || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(initialData?.image || '');
  const [removeImage, setRemoveImage] = useState(false);
  const [error, setError] = useState('');
  const [checkingDuplicates, setCheckingDuplicates] = useState(false);
  const [duplicates, setDuplicates] = useState([]);
  const [showDuplicateWarning, setShowDuplicateWarning] = useState(false);

  // Revoke object URLs created for local file previews to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Reset duplicate warning if user modifies any field checked for duplicates
    if (
      showDuplicateWarning &&
      ['title', 'category', 'location', 'date'].includes(name)
    ) {
      setShowDuplicateWarning(false);
      setDuplicates([]);
    }
  };

  const handleFileSelect = (file) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setRemoveImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl('');
    setRemoveImage(true);
  };

  const validate = () => {
    if (formData.title.trim().length < 3) {
      return 'Item title must be at least 3 characters long.';
    }
    if (!formData.category) {
      return 'Please select an item category.';
    }
    if (formData.description.trim().length < 10) {
      return 'Description must be at least 10 characters long.';
    }
    if (formData.location.trim().length < 2) {
      return 'Please provide the location.';
    }
    if (!formData.date) {
      return `Please select the ${type} date.`;
    }
    return '';
  };

  const buildFormData = () => {
    const payload = new FormData();
    payload.append('title', formData.title.trim());
    payload.append('category', formData.category);
    payload.append('type', type);
    payload.append('description', formData.description.trim());
    payload.append('location', formData.location.trim());
    payload.append('date', formData.date);
    payload.append('identifyingDetails', formData.identifyingDetails.trim());

    if (imageFile) {
      payload.append('image', imageFile);
    } else if (removeImage) {
      payload.append('removeImage', 'true');
    }

    return payload;
  };

  const submitReport = async () => {
    setError('');
    try {
      await onSubmit(buildFormData());
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not save report. Please review your details and try again.'
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Check for similar existing reports before creating a brand-new report
    if (!initialData && !showDuplicateWarning) {
      setCheckingDuplicates(true);
      try {
        const dupRes = await itemAPI.checkDuplicates({
          title: formData.title.trim(),
          category: formData.category,
          type,
          location: formData.location.trim(),
          date: formData.date,
        });

        if (dupRes.data?.hasDuplicates && dupRes.data.duplicates?.length > 0) {
          setDuplicates(dupRes.data.duplicates);
          setShowDuplicateWarning(true);
          setCheckingDuplicates(false);
          return;
        }
      } catch {
        // Do not block report creation if duplicate check fails transiently
      } finally {
        setCheckingDuplicates(false);
      }
    }

    await submitReport();
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isLost = type === 'lost';

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {error && <Alert type="error" message={error} />}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
            Item Name <span className="text-red-600">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder={isLost ? 'e.g. Black Leather Wallet' : 'e.g. Blue Boat Earphones'}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">
            Category <span className="text-red-600">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          >
            <option value="">Select category</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">
            {isLost ? 'Lost Date' : 'Found Date'} <span className="text-red-600">*</span>
          </label>
          <input
            id="date"
            name="date"
            type="date"
            max={todayStr}
            value={formData.date}
            onChange={handleChange}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">
            {isLost ? 'Lost Location' : 'Found Location'} <span className="text-red-600">*</span>
          </label>
          <input
            id="location"
            name="location"
            type="text"
            value={formData.location}
            onChange={handleChange}
            placeholder="e.g. GITAM University Central Library, 2nd Floor"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
            Public Description <span className="text-red-600">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe color, size, brand, and where you lost or found it. Avoid putting secret ownership proof here."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 resize-y"
          />
        </div>
      </div>

      <ImageUpload
        previewUrl={previewUrl}
        onFileSelect={handleFileSelect}
        onRemove={handleRemoveImage}
        onError={setError}
      />

      <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-4">
        <label
          htmlFor="identifyingDetails"
          className="flex items-center gap-1.5 text-sm font-medium text-blue-950 mb-1"
        >
          <FiLock className="w-4 h-4 text-blue-900" />
          Private Identifying Details <span className="text-slate-500 font-normal">(optional)</span>
        </label>
        <p className="text-xs text-blue-900/80 mb-2">
          Hidden from public listings. Only you and authorized administrators can view this to verify ownership claims.
        </p>
        <textarea
          id="identifyingDetails"
          name="identifyingDetails"
          rows={3}
          value={formData.identifyingDetails}
          onChange={handleChange}
          placeholder="e.g. Unique sticker on back, scratch near corner, cards/notes inside..."
          className="w-full px-3.5 py-2.5 bg-white border border-blue-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 resize-y"
        />
      </div>

      {showDuplicateWarning && duplicates.length > 0 && (
        <div
          className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-3"
          role="alert"
        >
          <div className="flex items-start gap-2.5">
            <FiAlertTriangle className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
            <div>
              <h3 className="text-sm font-semibold text-amber-950">
                Possible duplicate {type} report{duplicates.length === 1 ? '' : 's'} found
              </h3>
              <p className="text-xs text-amber-900 mt-0.5">
                Similar reports already exist. Please check them below before continuing. If your item is different, you can still submit this report.
              </p>
            </div>
          </div>

          <ul className="space-y-2">
            {duplicates.map((dup) => (
              <li
                key={dup._id}
                className="bg-white border border-amber-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {dup.title}{' '}
                    <span className="font-normal text-amber-800">
                      ({dup.similarityScore}% similar)
                    </span>
                  </p>
                  <p className="text-slate-600 mt-0.5">
                    {dup.category} • {dup.location} • {formatDate(dup.date)}
                  </p>
                </div>
                <Link
                  to={`/items/${dup._id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-blue-900 font-medium hover:underline shrink-0"
                >
                  View
                  <FiExternalLink className="w-3.5 h-3.5" />
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={submitReport}
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Continue & Submit Anyway'}
            </button>
            <button
              type="button"
              onClick={() => setShowDuplicateWarning(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 cursor-pointer"
            >
              Go Back &amp; Edit
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting || checkingDuplicates}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer ${
            isLost ? 'bg-red-600 hover:bg-red-700' : 'bg-green-700 hover:bg-green-800'
          }`}
        >
          {checkingDuplicates
            ? 'Checking similar reports...'
            : submitting
            ? 'Saving...'
            : showDuplicateWarning
            ? 'Submit Anyway'
            : submitLabel || (isLost ? 'Submit Lost Report' : 'Submit Found Report')}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ItemForm;
