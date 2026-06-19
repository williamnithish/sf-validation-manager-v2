/**
 * DeployResultPanel — shows the outcome of a Salesforce deployment.
 */
export const DeployResultPanel = ({ result, onDismiss }) => {
  if (!result) return null;

  const { data, error } = result;

  if (error) {
    return (
      <div className="alert alert-error" style={{ marginBottom: 20 }}>
        <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <div style={{ flex: 1 }}>
          <strong>Deployment failed</strong>
          <p className="mt-1 text-sm">{error}</p>
        </div>
        <button className="btn btn-ghost btn-sm btn-icon" onClick={onDismiss} title="Dismiss">✕</button>
      </div>
    );
  }

  const allSuccess = data?.errorCount === 0;

  return (
    <div className={`alert ${allSuccess ? 'alert-success' : 'alert-warning'}`} style={{ marginBottom: 20 }}>
      <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        {allSuccess
          ? <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22,4 12,14.01 9,11.01"/></>
          : <><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>
        }
      </svg>
      <div style={{ flex: 1 }}>
        <strong>
          {allSuccess
            ? `${data.successCount} change(s) deployed successfully`
            : `${data.successCount} succeeded · ${data.errorCount} failed`}
        </strong>
        {data?.results && (
          <div className="deploy-results">
            {data.results.map((r) => (
              <div key={r.id} className={`deploy-result-item ${r.status}`}>
                {r.status === 'success'
                  ? <span>✓</span>
                  : <span>✗</span>}
                <span className="font-mono">{r.name}</span>
                {r.error && <span className="text-sm"> — {r.error}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      <button className="btn btn-ghost btn-sm btn-icon" onClick={onDismiss} title="Dismiss">✕</button>
    </div>
  );
};
