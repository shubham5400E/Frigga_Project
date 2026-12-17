const mongoose = require('mongoose');
const BugEntry = require('../models/BugEntry');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { VALID_STATUSES, validateEntryInput } = require('../validators/entryValidator');

function parsePositiveInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 1) {
    return fallback;
  }
  return parsed;
}

async function findOwnedEntry(id, userId) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid entry identifier', 400);
  }

  const entry = await BugEntry.findById(id);
  if (!entry) {
    throw new AppError('Entry not found', 404);
  }

  if (entry.user.toString() !== userId) {
    throw new AppError('You do not have access to this entry', 403);
  }

  return entry;
}

const listEntries = asyncHandler(async (req, res) => {
  const page = parsePositiveInt(req.query.page, 1);
  const limit = Math.min(parsePositiveInt(req.query.limit, 10), 50);
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const tag = typeof req.query.tag === 'string' ? req.query.tag.trim().toLowerCase() : '';

  if (status && !VALID_STATUSES.has(status)) {
    throw new AppError('Status filter must be open or fixed', 400);
  }

  const filter = { user: req.user.id };
  if (status) {
    filter.status = status;
  }
  if (tag) {
    filter.tags = tag;
  }
  if (q) {
    filter.$text = { $search: q };
  }

  const skip = (page - 1) * limit;
  const query = BugEntry.find(filter);

  if (q) {
    query.sort({ score: { $meta: 'textScore' }, updatedAt: -1 });
  } else {
    query.sort({ updatedAt: -1 });
  }

  const [entries, total, availableTags] = await Promise.all([
    query.skip(skip).limit(limit),
    BugEntry.countDocuments(filter),
    BugEntry.distinct('tags', { user: req.user.id }),
  ]);

  const sortedTags = availableTags.slice().sort();

  res.status(200).json({
    entries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    availableTags: sortedTags,
  });
});

const getEntry = asyncHandler(async (req, res) => {
  const entry = await findOwnedEntry(req.params.id, req.user.id);
  res.status(200).json({ entry });
});

const createEntry = asyncHandler(async (req, res) => {
  const { isValid, errors, data } = validateEntryInput(req.body);
  if (!isValid) {
    throw new AppError('Validation failed', 400, errors);
  }

  const entry = await BugEntry.create({
    ...data,
    user: req.user.id,
  });

  res.status(201).json({ entry });
});

const updateEntry = asyncHandler(async (req, res) => {
  const entry = await findOwnedEntry(req.params.id, req.user.id);

  const mergedPayload = {
    title: req.body.title !== undefined ? req.body.title : entry.title,
    errorMessage: req.body.errorMessage !== undefined ? req.body.errorMessage : entry.errorMessage,
    rootCause: req.body.rootCause !== undefined ? req.body.rootCause : entry.rootCause,
    fix: req.body.fix !== undefined ? req.body.fix : entry.fix,
    codeSnippet: req.body.codeSnippet !== undefined ? req.body.codeSnippet : entry.codeSnippet,
    tags: req.body.tags !== undefined ? req.body.tags : entry.tags,
    status: req.body.status !== undefined ? req.body.status : entry.status,
  };

  const { isValid, errors, data } = validateEntryInput(mergedPayload);
  if (!isValid) {
    throw new AppError('Validation failed', 400, errors);
  }

  Object.assign(entry, data);
  await entry.save();

  res.status(200).json({ entry });
});

const deleteEntry = asyncHandler(async (req, res) => {
  const entry = await findOwnedEntry(req.params.id, req.user.id);
  await entry.deleteOne();

  res.status(200).json({ message: 'Entry deleted' });
});

module.exports = {
  listEntries,
  getEntry,
  createEntry,
  updateEntry,
  deleteEntry,
};
