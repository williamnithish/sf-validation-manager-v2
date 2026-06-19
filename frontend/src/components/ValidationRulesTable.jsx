/**
 * ValidationRulesTable
 * Renders the list of validation rules with toggle controls.
 */

import { useState } from 'react';

const StatusBadge = ({ active }) => (
  <span className={`badge ${active ? 'badge-active' : 'badge-inactive'}`}>
    <span className="badge-dot" />
    {active ? 'Active' : 'Inactive'}
  </span>
);

const ToggleSwitch = ({ checked, onChange, disabled, id }) => (
  <label className="toggle-switch" title={checked ? 'Click to deactivate' : 'Click to activate'}>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
      id={id}
    />
    <span className="toggle-slider" />
  </label>
);

export const ValidationRulesTable = ({ rules, onToggle, disabled }) => {
  const [search, setSearch] = useState('');

  const filtered = rules.filter((r) =>
    r.DeveloperName.toLowerCase().includes(search.toLowerCase()) ||
    r.Id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Search bar */}
      <div className="card-header">
        <span className="card-title">
          Validation Rules
          <span style={{
            marginLeft: 10,
            fontSize: '0.8rem',
            fontWeight: 500,
            color: 'var(--color-text-muted)',
            fontFamily: 'var(--font-body)',
          }}>
            {rules.length} rule{rules.length !== 1 ? 's' : ''}
          </span>
        </span>
        <div className="search-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search rules…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrapper">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <h3>No rules found</h3>
            <p>
              {search
                ? `No validation rules match "${search}"`
                : 'Click "Fetch Rules" to load your Account validation rules from Salesforce.'}
            </p>
          </div>
        ) : (
          <table className="rules-table">
            <thead>
              <tr>
                <th>Rule Name</th>
                <th>Salesforce ID</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Pending</th>
                <th style={{ textAlign: 'center' }}>Toggle</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rule) => (
                <tr key={rule.Id}>
                  <td>
                    <div className="rule-name">{rule.DeveloperName.replace(/_/g, ' ')}</div>
                    <div className="text-sm text-muted" style={{ marginTop: 2, fontFamily: 'monospace' }}>
                      {rule.DeveloperName}
                    </div>
                  </td>
                  <td>
                    <span className="rule-id">{rule.Id}</span>
                  </td>
                  <td>
                    <StatusBadge active={rule.displayActive} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {rule.hasPendingChange ? (
                      <span className="pending-badge">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="8" x2="12" y2="12"/>
                          <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                        Unsaved
                      </span>
                    ) : (
                      <span className="text-muted text-sm">—</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <ToggleSwitch
                      checked={rule.displayActive}
                      onChange={(newActive) => onToggle(rule.Id, rule.DeveloperName, newActive)}
                      disabled={disabled}
                      id={`toggle-${rule.Id}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
