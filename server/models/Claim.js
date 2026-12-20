import mongoose from 'mongoose';

export const CLAIM_STATUSES = ['pending', 'approved', 'rejected'];

const claimSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: [true, 'Item ID is required'],
    },
    claimantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Claimant ID is required'],
    },
    // Private proof provided by claimant — only visible to claimant, item reporter, or admin
    proofDescription: {
      type: String,
      required: [true, 'Ownership proof description is required'],
      trim: true,
      minlength: [10, 'Proof description must be at least 10 characters long'],
      maxlength: [1500, 'Proof description cannot exceed 1500 characters'],
    },
    supportingInfo: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Supporting information cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: {
        values: CLAIM_STATUSES,
        message: 'Claim status must be pending, approved, or rejected',
      },
      default: 'pending',
    },
    reviewNote: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Review note cannot exceed 500 characters'],
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent the same user from submitting duplicate claims for the same item
claimSchema.index({ itemId: 1, claimantId: 1 }, { unique: true });

// Database-level guarantee: only ONE approved claim per item
claimSchema.index(
  { itemId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'approved' },
  }
);

// Indexes for "My Claims" and Admin claim queue
claimSchema.index({ claimantId: 1, createdAt: -1 });
claimSchema.index({ status: 1, createdAt: -1 });

const Claim = mongoose.model('Claim', claimSchema);

export default Claim;
