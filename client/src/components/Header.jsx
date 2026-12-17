export default function Header({ user, onNewEntry, onLogout }) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <div className="brand-group">
          <h1 className="brand-title">FixLog</h1>
          <span className="brand-subtitle">Bug and fix notebook</span>
        </div>
        <div className="header-actions">
          <span className="user-label">{user.name}</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={onNewEntry}>
            New entry
          </button>
          <button type="button" className="btn btn-sm" onClick={onLogout}>
            Log out
          </button>
        </div>
      </div>
    </header>
  );
}
