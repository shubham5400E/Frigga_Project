import { useEffect, useState } from 'react';
import AlertBanner from './AlertBanner';

function parseTagsInput(rawValue) {
  const seen = new Set();
  const tags = [];
  for (const part of rawValue.split(',')) {
    const clean = part.trim().toLowerCase();
    if (!clean) continue;
    if (clean.length > 30) {
      return { error: 'Each tag must be at most 30 characters.' };
    }
    if (!seen.has(clean)) {
      seen.add(clean);
      tags.push(clean);
    }
  }
  if (tags.length > 10) {
    return { error: 'You can add at most 10 tags.' };
  }
  return { tags };
}

function buildInitialState(entry) {
  return {
    title: entry?.title || '',
    errorMessage: entry?.errorMessage || '',
    rootCause: entry?.rootCause || '',
    fix: entry?.fix || '',
    codeSnippet: entry?.codeSnippet || '',
    tagsInput: entry?.tags ? entry.tags.join(', ') : '',
    status: entry?.status || 'open',
  };
}

export default function EntryForm({
  initialEntry,
  isSubmitting,
  serverError,
  serverFieldErrors,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialEntry);
  const [form, setForm] = useState(() => buildInitialState(initialEntry));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setForm(buildInitialState(initialEntry));
    setFieldErrors({});
  }, [initialEntry]);

  useEffect(() => {
    if (serverFieldErrors) {
      setFieldErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  function updateField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const errors = {};

    const title = form.title.trim();
    const errorMessage = form.errorMessage.trim();
    const rootCause = form.rootCause.trim();
    const fix = form.fix.trim();

    if (!title) {
      errors.title = 'Title is required';
    } else if (title.length > 160) {
      errors.title = 'Title must be at most 160 characters';
    }

    if (!errorMessage) {
      errors.errorMessage = 'Error message is required';
    }

    if (form.status === 'fixed') {
      if (!rootCause) {
        errors.rootCause = 'Root cause is required when status is fixed';
      }
      if (!fix) {
        errors.fix = 'Fix is required when status is fixed';
      }
    }

    const parsedTags = parseTagsInput(form.tagsInput);
    if (parsedTags.error) {
      errors.tags = parsedTags.error;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    onSubmit({
      title,
      errorMessage,
      rootCause,
      fix,
      codeSnippet: form.codeSnippet,
      tags: parsedTags.tags,
      status: form.status,
    });
  }

  const isFixed = form.status === 'fixed';

  return (
    <form className="entry-form" onSubmit={handleSubmit} noValidate>
      <div className="entry-form-header">
        <h2>{isEditing ? 'Edit entry' : 'New bug entry'}</h2>
      </div>

      {serverError && <AlertBanner variant="error" message={serverError} />}

      <div className="form-field">
        <label htmlFor="entry-title" className="form-label">
          Title *
        </label>
        <input
          id="entry-title"
          type="text"
          className={`form-input ${fieldErrors.title ? 'form-input-error' : ''}`}
          placeholder="Short summary of the bug"
          value={form.title}
          onChange={(e) => updateField('title', e.target.value)}
        />
        {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
      </div>

      <div className="entry-form-row">
        <div className="form-field">
          <label htmlFor="entry-status" className="form-label">
            Status
          </label>
          <select
            id="entry-status"
            className="form-select"
            value={form.status}
            onChange={(e) => updateField('status', e.target.value)}
          >
            <option value="open">Open</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="entry-tags" className="form-label">
            Tags
          </label>
          <input
            id="entry-tags"
            type="text"
            className={`form-input ${fieldErrors.tags ? 'form-input-error' : ''}`}
            placeholder="e.g. react, express, cors"
            value={form.tagsInput}
            onChange={(e) => updateField('tagsInput', e.target.value)}
          />
          <span className="form-hint">Comma-separated, lowercase normalized</span>
          {fieldErrors.tags && <span className="field-error">{fieldErrors.tags}</span>}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="entry-error-message" className="form-label">
          Error message *
        </label>
        <textarea
          id="entry-error-message"
          className={`form-textarea form-input-mono ${
            fieldErrors.errorMessage ? 'form-input-error' : ''
          }`}
          rows={3}
          placeholder="Paste the exact error message or stack trace line"
          value={form.errorMessage}
          onChange={(e) => updateField('errorMessage', e.target.value)}
        />
        {fieldErrors.errorMessage && (
          <span className="field-error">{fieldErrors.errorMessage}</span>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="entry-root-cause" className="form-label">
          Root cause {isFixed ? '*' : ''}
        </label>
        <textarea
          id="entry-root-cause"
          className={`form-textarea ${fieldErrors.rootCause ? 'form-input-error' : ''}`}
          rows={3}
          placeholder="Why did this happen?"
          value={form.rootCause}
          onChange={(e) => updateField('rootCause', e.target.value)}
        />
        {isFixed && <span className="form-hint">Required when status is fixed</span>}
        {fieldErrors.rootCause && <span className="field-error">{fieldErrors.rootCause}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="entry-fix" className="form-label">
          Fix {isFixed ? '*' : ''}
        </label>
        <textarea
          id="entry-fix"
          className={`form-textarea ${fieldErrors.fix ? 'form-input-error' : ''}`}
          rows={3}
          placeholder="What resolved the issue?"
          value={form.fix}
          onChange={(e) => updateField('fix', e.target.value)}
        />
        {isFixed && <span className="form-hint">Required when status is fixed</span>}
        {fieldErrors.fix && <span className="field-error">{fieldErrors.fix}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="entry-code-snippet" className="form-label">
          Code snippet (optional)
        </label>
        <textarea
          id="entry-code-snippet"
          className={`form-textarea form-input-mono ${
            fieldErrors.codeSnippet ? 'form-input-error' : ''
          }`}
          rows={4}
          placeholder="Optional snippet or command showing the fix"
          value={form.codeSnippet}
          onChange={(e) => updateField('codeSnippet', e.target.value)}
        />
        {fieldErrors.codeSnippet && (
          <span className="field-error">{fieldErrors.codeSnippet}</span>
        )}
      </div>

      <div className="entry-form-actions">
        <button type="button" className="btn" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Save entry'}
        </button>
      </div>
    </form>
  );
}
