const VALID_STATUSES = new Set(['open', 'fixed']);

function normalizeTags(rawTags) {
  if (rawTags === undefined || rawTags === null) {
    return [];
  }

  const list = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === 'string'
      ? rawTags.split(',')
      : null;

  if (!list) {
    return null;
  }

  const seen = new Set();
  const normalized = [];

  for (const item of list) {
    if (typeof item !== 'string') {
      return null;
    }
    const clean = item.trim().toLowerCase();
    if (!clean) {
      continue;
    }
    if (clean.length > 30) {
      return { error: 'Each tag must be at most 30 characters' };
    }
    if (!seen.has(clean)) {
      seen.add(clean);
      normalized.push(clean);
    }
  }

  if (normalized.length > 10) {
    return { error: 'You can add at most 10 tags' };
  }

  return normalized;
}

function validateEntryInput(body = {}) {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const errorMessage = typeof body.errorMessage === 'string' ? body.errorMessage.trim() : '';
  const rootCause = typeof body.rootCause === 'string' ? body.rootCause.trim() : '';
  const fix = typeof body.fix === 'string' ? body.fix.trim() : '';
  const codeSnippet = typeof body.codeSnippet === 'string' ? body.codeSnippet : '';
  const status = body.status === undefined ? 'open' : body.status;

  if (!title) {
    errors.title = 'Title is required';
  } else if (title.length > 160) {
    errors.title = 'Title must be at most 160 characters';
  }

  if (!errorMessage) {
    errors.errorMessage = 'Error message is required';
  } else if (errorMessage.length > 4000) {
    errors.errorMessage = 'Error message must be at most 4000 characters';
  }

  if (typeof body.rootCause === 'string' && rootCause.length > 4000) {
    errors.rootCause = 'Root cause must be at most 4000 characters';
  }

  if (typeof body.fix === 'string' && fix.length > 4000) {
    errors.fix = 'Fix must be at most 4000 characters';
  }

  if (body.codeSnippet !== undefined && typeof body.codeSnippet !== 'string') {
    errors.codeSnippet = 'Code snippet must be text';
  } else if (codeSnippet.length > 8000) {
    errors.codeSnippet = 'Code snippet must be at most 8000 characters';
  }

  if (typeof status !== 'string' || !VALID_STATUSES.has(status)) {
    errors.status = 'Status must be open or fixed';
  }

  if (status === 'fixed') {
    if (!rootCause) {
      errors.rootCause = 'Root cause is required when status is fixed';
    }
    if (!fix) {
      errors.fix = 'Fix is required when status is fixed';
    }
  }

  const parsedTags = normalizeTags(body.tags);
  let tags = [];
  if (parsedTags === null) {
    errors.tags = 'Tags must be a list of strings';
  } else if (parsedTags.error) {
    errors.tags = parsedTags.error;
  } else {
    tags = parsedTags;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      title,
      errorMessage,
      rootCause,
      fix,
      codeSnippet,
      tags,
      status,
    },
  };
}

module.exports = {
  VALID_STATUSES,
  validateEntryInput,
};
