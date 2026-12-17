import StatusBadge from './StatusBadge';

function formatShortDate(isoDate) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(isoDate));
}

export default function EntryList({
  entries,
  selectedId,
  isLoading,
  error,
  hasActiveFilters,
  onSelect,
  onRetry,
  onClearFilters,
  onNewEntry,
}) {
  if (isLoading) {
    return (
      <div className="pane-state" role="status">
        <p>Loading entries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="pane-state" role="alert">
        <h3>Could not load entries</h3>
        <p>{error}</p>
        <button type="button" className="btn btn-sm" onClick={onRetry}>
          Retry
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="pane-state">
        <h3>{hasActiveFilters ? 'No matching entries' : 'No bug entries yet'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search keywords or clearing active filters.'
            : 'Record your first error, root cause, and fix so you never solve the same bug twice.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-sm" onClick={onClearFilters}>
            Clear filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={onNewEntry}>
            Create first entry
          </button>
        )}
      </div>
    );
  }

  return (
    <ul className="entry-list">
      {entries.map((entry) => {
        const isActive = entry._id === selectedId;
        return (
          <li key={entry._id} className="entry-list-item">
            <button
              type="button"
              className={`entry-list-btn ${isActive ? 'entry-list-btn-active' : ''}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => onSelect(entry)}
            >
              <div className="entry-list-top">
                <span className="entry-list-title">{entry.title}</span>
                <StatusBadge status={entry.status} />
              </div>
              <div className="entry-list-snippet">{entry.errorMessage}</div>
              <div className="entry-list-footer">
                <span>
                  {entry.tags && entry.tags.length > 0 ? entry.tags.slice(0, 3).join(', ') : 'No tags'}
                </span>
                <span>Updated {formatShortDate(entry.updatedAt)}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
