import { authService } from '../services/api.js';
import toast from 'react-hot-toast';

const SFIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M10 20.5C10 20.5 3 17 3 10.5C3 7.46 5.46 5 8.5 5C9.67 5 10.75 5.37 11.64 6C12.53 5.37 13.61 5 14.78 5C17.82 5 20.28 7.46 20.28 10.5C20.28 17 13.28 20.5 13.28 20.5H10Z" fill="currentColor" opacity="0.6"/>
  </svg>
);

export const Sidebar = ({ session, onLogout }) => {
  const handleLogout = async () => {
    try {
      await authService.logout();
      toast.success('Logged out');
      onLogout();
    } catch {
      onLogout();
    }
  };

  const orgDomain = session?.instanceUrl
    ? new URL(session.instanceUrl).hostname.split('.')[0]
    : null;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>VRule Manager</h1>
        <p>Salesforce Tools</p>
        {orgDomain && (
          <div className="sf-badge">
            <SFIcon />
            {orgDomain}
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>

        <a className="sidebar-link active" href="/dashboard">
          <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="9" rx="1"/>
            <rect x="14" y="3" width="7" height="5" rx="1"/>
            <rect x="14" y="12" width="7" height="9" rx="1"/>
            <rect x="3" y="16" width="7" height="5" rx="1"/>
          </svg>
          Dashboard
        </a>

        <div className="sidebar-section-label" style={{ marginTop: 8 }}>Resources</div>

        <a
          className="sidebar-link"
          href={session?.instanceUrl ? `${session.instanceUrl}/lightning/setup/ValidationFormulas/home` : '#'}
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15,3 21,3 21,9"/>
            <line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
          Open in Salesforce
        </a>

        <a
          className="sidebar-link"
          href="https://developer.salesforce.com/docs/atlas.en-us.api_tooling.meta/api_tooling/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
          Tooling API Docs
        </a>
      </nav>

      <div className="sidebar-footer">
        {session?.instanceUrl && (
          <p className="text-sm text-muted" style={{ marginBottom: 12, wordBreak: 'break-all' }}>
            {session.instanceUrl.replace('https://', '')}
          </p>
        )}
        <button className="sidebar-link" onClick={handleLogout} style={{ width: '100%', borderRadius: 6 }}>
          <svg className="link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16,17 21,12 16,7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Log out
        </button>
      </div>
    </aside>
  );
};
