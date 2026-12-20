import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheckCircle } from 'react-icons/fi';
import { itemAPI } from '../services/api';
import ItemForm from '../components/items/ItemForm';

const ReportFoundPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (formData) => {
    setSubmitting(true);
    try {
      const response = await itemAPI.create(formData);
      navigate(`/items/${response.data.item._id}`, {
        state: { successMessage: 'Found item report submitted successfully.' },
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-lg bg-green-50 text-green-700 flex items-center justify-center">
            <FiCheckCircle className="w-5 h-5" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Report Found Item</h1>
        </div>
        <p className="text-sm text-slate-600 mb-6">
          Help return a found belonging to its rightful owner. Avoid revealing secret marks in the public description.
        </p>

        <ItemForm
          type="found"
          onSubmit={handleCreate}
          submitting={submitting}
          onCancel={() => navigate('/found')}
        />
      </div>
    </div>
  );
};

export default ReportFoundPage;
