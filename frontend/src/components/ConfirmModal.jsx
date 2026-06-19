/**
 * ConfirmModal — reusable confirmation dialog before destructive actions.
 */
export const ConfirmModal = ({ isOpen, title, message, details, onConfirm, onCancel, confirmLabel = 'Confirm', confirmVariant = 'primary', loading = false }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{message}</p>
          {details && (
            <div style={{
              marginTop: 14,
              background: 'var(--color-surface-2)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '12px 14px',
              fontSize: '0.82rem',
              color: 'var(--color-text-secondary)',
              lineHeight: 1.5,
            }}>
              {details}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn btn-${confirmVariant}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <span className="spinner" style={{ color: 'white' }} />}
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
