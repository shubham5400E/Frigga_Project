const mongoose = require('mongoose');

const bugEntrySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title must be at most 160 characters'],
    },
    errorMessage: {
      type: String,
      required: [true, 'Error message is required'],
      trim: true,
      maxlength: [4000, 'Error message must be at most 4000 characters'],
    },
    rootCause: {
      type: String,
      default: '',
      trim: true,
      maxlength: [4000, 'Root cause must be at most 4000 characters'],
    },
    fix: {
      type: String,
      default: '',
      trim: true,
      maxlength: [4000, 'Fix must be at most 4000 characters'],
    },
    codeSnippet: {
      type: String,
      default: '',
      maxlength: [8000, 'Code snippet must be at most 8000 characters'],
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['open', 'fixed'],
      default: 'open',
    },
  },
  {
    timestamps: true,
  }
);

// Enforce fixed-entry invariants at the schema level as well as request validation.
bugEntrySchema.pre('validate', function validateFixedFields(next) {
  if (this.status === 'fixed') {
    if (!this.rootCause || !this.rootCause.trim()) {
      this.invalidate('rootCause', 'Root cause is required when status is fixed');
    }
    if (!this.fix || !this.fix.trim()) {
      this.invalidate('fix', 'Fix is required when status is fixed');
    }
  }
  next();
});

bugEntrySchema.index(
  {
    title: 'text',
    errorMessage: 'text',
    rootCause: 'text',
    fix: 'text',
    tags: 'text',
  },
  {
    weights: {
      title: 10,
      tags: 5,
      errorMessage: 4,
      rootCause: 3,
      fix: 3,
    },
    name: 'bug_entry_text_idx',
  }
);

bugEntrySchema.index({ user: 1, status: 1, updatedAt: -1 });

module.exports = mongoose.model('BugEntry', bugEntrySchema);
