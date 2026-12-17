export default function EntryFilters({
  searchInput,
  onSearchChange,
  statusFilter,
  onStatusChange,
  tagFilter,
  onTagChange,
  availableTags,
  totalCount,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="filters-bar">
      <div className="form-field">
        <label htmlFor="entry-search" className="sr-only">
          Search bug entries
        </label>
        <input
          id="entry-search"
          type="search"
          className="form-input"
          placeholder="Search title, error, cause, fix, or tag..."
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="filters-row">
        <div className="form-field">
          <label htmlFor="status-filter" className="sr-only">
            Filter by status
          </label>
          <select
            id="status-filter"
            className="form-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="tag-filter" className="sr-only">
            Filter by tag
          </label>
          <select
            id="tag-filter"
            className="form-select"
            value={tagFilter}
            onChange={(e) => onTagChange(e.target.value)}
          >
            <option value="">All tags</option>
            {availableTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filters-meta">
        <span>
          {totalCount} {totalCount === 1 ? 'entry' : 'entries'}
        </span>
        {hasActiveFilters && (
          <button type="button" className="text-link-btn" onClick={onClearFilters}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
