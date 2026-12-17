import StatusBadge from './StatusBadge';

function formatTimestamp(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

export default function EntryDetail({ entry, onEdit, onRequestDelete, onBackToList }) {
  if (!entry) {
    return (
      <div className="pane-state">
        <h3>Select an entry</h3>
        <p>Choose an item from the list on the left to inspect its error, root cause, and fix.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mobile-back-bar">
        <button type="button" className="btn btn-sm" onClick={onBackToList}>
          Back to entries
        </button>
      </div>

      <div className="detail-header">
        <div className="detail-title-group">
          <h2 className="detail-title">{entry.title}</h2>
          <div className="detail-meta">
            <StatusBadge status={entry.status} />
            <span>Created {formatTimestamp(entry.createdAt)}</span>
            <span>Updated {formatTimestamp(entry.updatedAt)}</span>
          </div>
        </div>

        <div className="detail-actions">
          <button type="button" className="btn btn-sm" onClick={onEdit}>
            Edit entry
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={onRequestDelete}>
            Delete entry
          </button>
        </div>
      </div>

      <div className="detail-sections">
        <section>
          <h3 className="detail-section-label">Error message</h3>
          <pre className="mono-block error-block">{entry.errorMessage}</pre>
        </section>

        <section>
          <h3 className="detail-section-label">Root cause</h3>
          {entry.rootCause ? (
            <p className="detail-prose">{entry.rootCause}</p>
          ) : (
            <p className="detail-empty-note">Not documented yet.</p>
          )}
        </section>

        <section>
          <h3 className="detail-section-label">Fix</h3>
          {entry.fix ? (
            <p className="detail-prose">{entry.fix}</p>
          ) : (
            <p className="detail-empty-note">Not documented yet.</p>
          )}
        </section>

        {entry.codeSnippet && (
          <section>
            <h3 className="detail-section-label">Code snippet</h3>
            <pre className="mono-block">
              <code>{entry.codeSnippet}</code>
            </pre>
          </section>
        )}

        <section>
          <h3 className="detail-section-label">Tags</h3>
          {entry.tags && entry.tags.length > 0 ? (
            <div className="tag-list">
              {entry.tags.map((tag) => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
            </div>
          ) : (
            <p className="detail-empty-note">No tags.</p>
          )}
        </section>
      </div>
    </div>
  );
}
