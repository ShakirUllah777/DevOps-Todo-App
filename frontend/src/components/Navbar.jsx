export default function Navbar({ counts, healthStatus }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
              <rect x="3" y="4" width="18" height="16" rx="4" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">TaskFlow</span>
            <span className="brand-subtitle">Organized To-Do Workspace</span>
          </div>
        </div>

        <nav className="navbar-meta" aria-label="Workspace summary">
          <div className="nav-stat">
            <span className="nav-stat-value">{counts.active}</span>
            <span className="nav-stat-label">Active</span>
          </div>
          <div className="nav-stat">
            <span className="nav-stat-value">{counts.completed}</span>
            <span className="nav-stat-label">Done</span>
          </div>
          <span
            className={`health-badge health-badge--${healthStatus}`}
            aria-label={`API status: ${healthStatus}`}
          >
            <span className="health-dot" aria-hidden="true" />
            {healthStatus === 'ok'
              ? 'API Online'
              : healthStatus === 'error'
                ? 'API Offline'
                : 'Connecting'}
          </span>
        </nav>
      </div>
    </header>
  )
}
