import mongoose from 'mongoose';

export const ITEM_CATEGORIES = [
  'Electronics',
  'Accessories',
  'Documents',
  'Clothing',
  'Bags',
  'Books',
  'Keys',
  'Other',
];

export const ITEM_TYPES = ['lost', 'found'];

export const ITEM_STATUSES = ['open', 'matched', 'claimed', 'returned', 'closed'];

export const TIMELINE_EVENTS = [
  'item_reported',
  'claim_submitted',
  'claim_approved',
  'claim_rejected',
  'item_returned',
  'report_closed',
];

const timelineEventSchema = new mongoose.Schema(
  {
    event: {
      type: String,
      enum: {
        values: TIMELINE_EVENTS,
        message: 'Invalid timeline event type',
      },
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Item title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters long'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters long'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ITEM_CATEGORIES,
        message: 'Invalid item category',
      },
    },
    type: {
      type: String,
      required: [true, 'Report type (lost or found) is required'],
      enum: {
        values: ITEM_TYPES,
        message: 'Report type must be either lost or found',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    date: {
      type: Date,
      required: [true, 'Lost or found date is required'],
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    // Private ownership evidence — excluded from default/public queries
    identifyingDetails: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Identifying details cannot exceed 1000 characters'],
      select: false,
    },
    status: {
      type: String,
      enum: {
        values: ITEM_STATUSES,
        message: 'Invalid item status',
      },
      default: 'open',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter userId is required'],
    },
    // Server-managed recovery timeline (cannot be fabricated by client requests)
    timeline: {
      type: [timelineEventSchema],
      default: [],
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

// Indexes for fast filtering, sorting, user reports, and keyword search
itemSchema.index({ type: 1, category: 1, status: 1, createdAt: -1 });
itemSchema.index({ userId: 1, createdAt: -1 });
itemSchema.index({ location: 1 });
itemSchema.index({ title: 'text', description: 'text', location: 'text' });

const Item = mongoose.model('Item', itemSchema);

export default Item;
