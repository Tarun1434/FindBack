import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheckCircle, FiLock, FiShield, FiXCircle } from 'react-icons/fi';
import { claimAPI } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import Alert from '../common/Alert';
import LoadingState from '../common/LoadingState';

const CLAIM_BADGE = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-green-50 text-green-800 border-green-200',
  rejected: 'bg-red-50 text-red-800 border-red-200',
};

const ClaimSection = ({ item, onItemUpdated }) => {
  const { isAuthenticated } = useAuth();
  const [proofDescription, setProofDescription] = useState('');
  const [supportingInfo, setSupportingInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Owner / Admin review state
  const [claims, setClaims] = useState([]);
  const [loadingClaims, setLoadingClaims] = useState(false);
  const [reviewNotes, setReviewNotes] = useState({});
  const [reviewingId, setReviewingId] = useState(null);

  const isFound = item.type === 'found';
  const canReview = Boolean(item.canEdit);

  const loadClaimsForOwner = useCallback(async () => {
    if (!canReview) return;
    setLoadingClaims(true);
    try {
      const response = await claimAPI.getForItem(item._id);
      setClaims(response.data.claims || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to load claims for this item.',
      });
    } finally {
      setLoadingClaims(false);
    }
  }, [canReview, item._id]);

  useEffect(() => {
    if (canReview && isFound) {
      loadClaimsForOwner();
    }
  }, [canReview, isFound, loadClaimsForOwner]);

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });

    if (proofDescription.trim().length < 10) {
      setFeedback({
        type: 'error',
        message: 'Please provide at least 10 characters of identifying proof.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await claimAPI.create({
        itemId: item._id,
        proofDescription: proofDescription.trim(),
        supportingInfo: supportingInfo.trim(),
      });
      setProofDescription('');
      setSupportingInfo('');
      setFeedback({
        type: 'success',
        message: 'Claim submitted! It is now pending verification by the reporter or admin.',
      });
      if (onItemUpdated) onItemUpdated();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Could not submit ownership claim.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (claimId, nextStatus) => {
    const label = nextStatus === 'approved' ? 'approve' : 'reject';
    const warning =
      nextStatus === 'approved'
        ? 'Approve this ownership claim? Other pending claims for this item will be automatically rejected.'
        : 'Reject this ownership claim?';

    if (!window.confirm(warning)) return;

    setReviewingId(claimId);
    setFeedback({ type: '', message: '' });
    try {
      await claimAPI.updateStatus(claimId, {
        status: nextStatus,
        reviewNote: (reviewNotes[claimId] || '').trim(),
      });
      setFeedback({
        type: 'success',
        message: `Claim ${nextStatus} successfully.`,
      });
      await loadClaimsForOwner();
      if (onItemUpdated) onItemUpdated();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || `Failed to ${label} claim.`,
      });
    } finally {
      setReviewingId(null);
    }
  };

  // Lost items don't accept ownership claims directly
  if (!isFound) {
    return null;
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2">
        <FiShield className="w-5 h-5 text-blue-900" />
        <h2 className="text-lg font-bold text-slate-900">
          {canReview ? 'Ownership Claims Review' : 'Claim This Found Item'}
        </h2>
      </div>

      {feedback.message && <Alert type={feedback.type} message={feedback.message} />}

      {/* OWNER / ADMIN VIEW */}
      {canReview ? (
        loadingClaims ? (
          <LoadingState label="Loading submitted claims..." />
        ) : claims.length === 0 ? (
          <p className="text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-4">
            No ownership claims have been submitted for this found item yet.
          </p>
        ) : (
          <div className="space-y-4">
            {claims.map((claim) => (
              <div
                key={claim._id}
                className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Claimant: {claim.claimantId?.name || 'FindBack User'}
                      {claim.claimantId?.email && (
                        <span className="text-xs font-normal text-slate-500 ml-2">
                          ({claim.claimantId.email})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500">
                      Submitted {new Date(claim.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                      CLAIM_BADGE[claim.status] || CLAIM_BADGE.pending
                    }`}
                  >
                    {claim.status}
                  </span>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2 text-sm">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1">
                    <FiLock className="w-3.5 h-3.5 text-blue-900" />
                    Private Ownership Proof
                  </p>
                  <p className="text-slate-800 whitespace-pre-line">{claim.proofDescription}</p>
                  {claim.supportingInfo && (
                    <p className="text-xs text-slate-600 border-t border-slate-100 pt-2">
                      <strong>Supporting info:</strong> {claim.supportingInfo}
                    </p>
                  )}
                </div>

                {claim.status === 'pending' ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={reviewNotes[claim._id] || ''}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [claim._id]: e.target.value }))
                      }
                      placeholder="Optional note for claimant (e.g., pickup desk details or reason)"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleReview(claim._id, 'approved')}
                        disabled={reviewingId === claim._id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-green-700 text-white hover:bg-green-800 disabled:opacity-60 cursor-pointer"
                      >
                        <FiCheckCircle className="w-3.5 h-3.5" />
                        Approve Claim
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReview(claim._id, 'rejected')}
                        disabled={reviewingId === claim._id}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                      >
                        <FiXCircle className="w-3.5 h-3.5" />
                        Reject Claim
                      </button>
                    </div>
                  </div>
                ) : (
                  claim.reviewNote && (
                    <p className="text-xs text-slate-600">
                      <strong>Review note:</strong> {claim.reviewNote}
                    </p>
                  )
                )}
              </div>
            ))}
          </div>
        )
      ) : !isAuthenticated ? (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700">
            Think this item belongs to you? Sign in to submit private ownership proof.
          </p>
          <Link
            to="/login"
            className="inline-flex justify-center px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 shrink-0"
          >
            Sign In to Claim
          </Link>
        </div>
      ) : item.myClaim ? (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">Your Submitted Claim</p>
            <span
              className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                CLAIM_BADGE[item.myClaim.status] || CLAIM_BADGE.pending
              }`}
            >
              {item.myClaim.status}
            </span>
          </div>
          <p className="text-xs text-slate-600 whitespace-pre-line">
            <strong>Proof submitted:</strong> {item.myClaim.proofDescription}
          </p>
          {item.myClaim.reviewNote && (
            <p className="text-xs text-slate-700 bg-white border border-slate-200 rounded p-2.5">
              <strong>Reviewer note:</strong> {item.myClaim.reviewNote}
            </p>
          )}
          <Link to="/my-claims" className="inline-block text-xs font-medium text-blue-900 hover:underline pt-1">
            Track all my claims →
          </Link>
        </div>
      ) : ['claimed', 'returned', 'closed'].includes(item.status) ? (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-600">
          This item is currently <strong>{item.status}</strong> and is no longer accepting new ownership claims.
        </div>
      ) : (
        <form onSubmit={handleSubmitClaim} className="space-y-4">
          <p className="text-xs text-slate-600">
            Provide specific identifying information that only the real owner would know (e.g., hidden marks, contents, serial number, stickers). Your proof stays private and is visible only to the reporter and administrators.
          </p>

          <div>
            <label htmlFor="proofDescription" className="block text-sm font-medium text-slate-700 mb-1">
              Ownership Proof Description <span className="text-red-600">*</span>
            </label>
            <textarea
              id="proofDescription"
              rows={4}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="Describe brand/model, unique scratches, stickers, contents, or distinguishing marks..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 resize-y"
            />
          </div>

          <div>
            <label htmlFor="supportingInfo" className="block text-sm font-medium text-slate-700 mb-1">
              Supporting Information <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="supportingInfo"
              type="text"
              value={supportingInfo}
              onChange={(e) => setSupportingInfo(e.target.value)}
              placeholder="e.g. Receipt reference, approximate purchase date, contact preference..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting claim...' : 'Submit Ownership Claim'}
          </button>
        </form>
      )}
    </section>
  );
};

export default ClaimSection;
