import { useRef } from 'react';
import { FiUploadCloud, FiTrash2 } from 'react-icons/fi';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

const ImageUpload = ({ previewUrl, onFileSelect, onRemove, onError }) => {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      if (onError) onError('Invalid file type. Please choose a JPG, JPEG, PNG, or WebP image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      if (onError) onError('Image is too large. Maximum allowed size is 5 MB.');
      e.target.value = '';
      return;
    }

    if (onError) onError('');
    onFileSelect(file);
  };

  const handleRemove = () => {
    if (inputRef.current) inputRef.current.value = '';
    onRemove();
  };

  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        Item Photograph <span className="text-slate-400 font-normal">(optional, max 5 MB)</span>
      </label>

      {previewUrl ? (
        <div className="relative rounded-lg border border-slate-200 overflow-hidden bg-slate-100">
          <img
            src={previewUrl}
            alt="Selected item preview"
            className="w-full h-56 object-cover"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 shadow-sm cursor-pointer"
          >
            <FiTrash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full border-2 border-dashed border-slate-300 hover:border-blue-900 rounded-lg p-6 text-center transition-colors bg-slate-50 hover:bg-blue-50/40 cursor-pointer"
        >
          <FiUploadCloud className="w-8 h-8 text-blue-900 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Click to upload an image</p>
          <p className="text-xs text-slate-500 mt-1">JPG, JPEG, PNG, or WebP up to 5 MB</p>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />
    </div>
  );
};

export default ImageUpload;
