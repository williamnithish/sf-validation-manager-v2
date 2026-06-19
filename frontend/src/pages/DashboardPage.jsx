/**
 * DashboardPage
 * Main application screen after login. Shows validation rules, stats, and action controls.
 */

import { useState } from 'react';
import { useValidationRules } from '../hooks/useValidationRules.js';
import { ValidationRulesTable } from '../components/ValidationRulesTable.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { DeployResultPanel } from '../components/DeployResultPanel.jsx';

export const DashboardPage = ({ session }) => {
  const {
    rules,
    rawRules,
    pendingCount,
    loading,
    deploying,
    deployResult,
    error,
    fetchRules,
    toggleRule,
    enableAll,
    disableAll,
    deployChanges,
    clearPendingChanges,
  } = useValidationRules();

  const [confirmModal, setConfirmModal] = useState(null); // { type, title, message, details }

  // ─── Stats ───────────────────────────────────────────────────
  const totalRules = rules.length;
  const activeCount = rules.filter((r) => r.displayActive).length;
  const inactiveCount = totalRules - activeCount;

  // ─── Action handlers with confirmation ───────────────────────
  const handleEnableAll = () => {
    setConfirmModal({
      type: 'enableAll',
      title: 'Enable All Rules',
      message: `This will mark all ${totalRules} validation rules as Active in your local view. You'll need to click "Deploy Changes" to save to Salesforce.`,
      confirmLabel: 'Mark All Active',
      confirmVariant: 'success',
    });
  };

  const handleDisableAll = () => {
    setConfirmModal({
      type: 'disableAll',
      title: 'Disable All Rules',
      message: `This will mark all ${totalRules} validation rules as Inactive. You'll need to click "Deploy Changes" to save to Salesforce.`,
      confirmLabel: 'Mark All Inactive',
      confirmVariant: 'danger',
    });
  };

  const handleDeploy = () => {
    if (pendingCount === 0) return;
    const changesList = rules
      .filter((r) => r.hasPendingChange)
      .map((r) => `• ${r.DeveloperName.replace(/_/g, ' ')} → ${r.displayActive ? 'Active' : 'Inactive'}`)
      .join('\n');

    setConfirmModal({
      type: 'deploy',
      title: 'Deploy Changes to Salesforce',
      message: `You are about to deploy ${pendingCount} change(s) to your Salesforce org via the Metadata API. This action cannot be easily undone.`,
      details: changesList,
      confirmLabel: `Deploy ${pendingCount} Change${pendingCount !== 1 ? 's' : ''}`,
      confirmVariant: 'primary',
    });
  };

  const handleConfirm = async () => {
    const type = confirmModal?.type;
    setConfirmModal(null);
    if (type === 'enableAll') enableAll();
    else if (type === 'disableAll') disableAll();
    else if (type === 'deploy') await deployChanges();
  };

  const isBusy = loading || deploying;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1>Validation Rules</h1>
            <p>Manage Account validation rules in your Salesforce org</p>
          </div>
          {pendingCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <span className="pending-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {pendingCount} unsaved change{pendingCount !== 1 ? 's' : ''}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={clearPendingChanges} disabled={isBusy}>
                Revert
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="alert alert-error">
          <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <strong>Error loading rules</strong>
            <p className="mt-1 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Deploy result panel */}
      <DeployResultPanel result={deployResult} onDismiss={clearPendingChanges} />

      {/* Stats */}
      {totalRules > 0 && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Total Rules</span>
            <span className="stat-value">{totalRules}</span>
          </div>
          <div className="stat-card stat-active">
            <span className="stat-label">Active</span>
            <span className="stat-value">{activeCount}</span>
          </div>
          <div className="stat-card stat-inactive">
            <span className="stat-label">Inactive</span>
            <span className="stat-value">{inactiveCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Pending Changes</span>
            <span className="stat-value" style={{ color: pendingCount > 0 ? 'var(--color-warning)' : undefined }}>
              {pendingCount}
            </span>
          </div>
        </div>
      )}

      {/* Action Bar */}
      <div className="action-bar">
        <button className="btn btn-primary" onClick={fetchRules} disabled={isBusy}>
          {loading ? (
            <><span className="spinner" style={{ color: 'white' }} /> Fetching…</>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="23,4 23,10 17,10"/>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
              </svg>
              Fetch Rules
            </>
          )}
        </button>

        {rawRules.length > 0 && (
          <>
            <div className="separator" />

            <button className="btn btn-success" onClick={handleEnableAll} disabled={isBusy}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20,6 9,17 4,12"/>
              </svg>
              Enable All
            </button>

            <button className="btn btn-danger" onClick={handleDisableAll} disabled={isBusy}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
              Disable All
            </button>

            <div className="separator" />

            <button
              className="btn btn-outline"
              onClick={handleDeploy}
              disabled={isBusy || pendingCount === 0}
            >
              {deploying ? (
                <><span className="spinner" style={{ color: 'var(--color-primary)' }} /> Deploying…</>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="16,16 12,12 8,16"/>
                    <line x1="12" y1="12" x2="12" y2="21"/>
                    <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
                  </svg>
                  Deploy Changes
                  {pendingCount > 0 && (
                    <span style={{
                      background: 'var(--color-primary)',
                      color: 'white',
                      borderRadius: '10px',
                      padding: '1px 7px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      marginLeft: 2,
                    }}>
                      {pendingCount}
                    </span>
                  )}
                </>
              )}
            </button>
          </>
        )}
      </div>

      {/* Rules Table */}
      <div className="card">
        {loading ? (
          <div className="loading-overlay">
            <span className="spinner spinner-lg" style={{ color: 'var(--color-primary)' }} />
            <span>Fetching validation rules from Salesforce…</span>
          </div>
        ) : (
          <ValidationRulesTable
            rules={rules}
            onToggle={toggleRule}
            disabled={isBusy}
          />
        )}
      </div>

      {/* Info panel for first-time users */}
      {rawRules.length === 0 && !loading && !error && (
        <div className="alert alert-info" style={{ marginTop: 20 }}>
          <svg className="alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="8"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
          </svg>
          <div>
            <strong>Getting started</strong>
            <p className="mt-1 text-sm">
              Click <strong>Fetch Rules</strong> to load Account validation rules from your Salesforce org.
              Make sure your org has validation rules on the Account object. See the README for sample rules you can create.
            </p>
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      <ConfirmModal
        isOpen={!!confirmModal}
        title={confirmModal?.title}
        message={confirmModal?.message}
        details={confirmModal?.details}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmModal(null)}
        confirmLabel={confirmModal?.confirmLabel}
        confirmVariant={confirmModal?.confirmVariant}
        loading={deploying}
      />
    </div>
  );
};
