/**
 * useValidationRules Hook
 * Manages validation rules state: fetching, toggling, bulk ops, and deployment.
 */

import { useState, useCallback } from 'react';
import { rulesService } from '../services/api.js';
import toast from 'react-hot-toast';

export const useValidationRules = () => {
  const [rules, setRules] = useState([]);           // Raw rules from Salesforce
  const [pendingChanges, setPendingChanges] = useState({}); // { [ruleId]: boolean }
  const [loading, setLoading] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployResult, setDeployResult] = useState(null);
  const [error, setError] = useState(null);

  // Computed: rules with pending changes overlaid
  const displayRules = rules.map((rule) => ({
    ...rule,
    displayActive: pendingChanges.hasOwnProperty(rule.Id)
      ? pendingChanges[rule.Id]
      : rule.Active,
    hasPendingChange: pendingChanges.hasOwnProperty(rule.Id) && pendingChanges[rule.Id] !== rule.Active,
  }));

  const pendingCount = Object.keys(pendingChanges).filter(
    (id) => pendingChanges[id] !== rules.find((r) => r.Id === id)?.Active
  ).length;

  /** Fetches all Account validation rules from the backend */
  const fetchRules = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDeployResult(null);
    setPendingChanges({});
    try {
      const data = await rulesService.getAll();
      setRules(data.data || []);
      if (data.count === 0) {
        toast('No validation rules found on Account object.', { icon: 'ℹ️' });
      } else {
        toast.success(`Loaded ${data.count} validation rule${data.count !== 1 ? 's' : ''}`);
      }
    } catch (err) {
      setError(err.displayMessage);
      toast.error('Failed to load validation rules');
    } finally {
      setLoading(false);
    }
  }, []);

  /** Marks a local pending change for a single rule */
  const toggleRule = useCallback((ruleId, newActive) => {
    setPendingChanges((prev) => ({ ...prev, [ruleId]: newActive }));
  }, []);

  /** Marks all rules as enabled locally */
  const enableAll = useCallback(() => {
    const changes = {};
    rules.forEach((r) => { changes[r.Id] = true; });
    setPendingChanges(changes);
    toast.success('All rules marked as Active — deploy to save');
  }, [rules]);

  /** Marks all rules as disabled locally */
  const disableAll = useCallback(() => {
    const changes = {};
    rules.forEach((r) => { changes[r.Id] = false; });
    setPendingChanges(changes);
    toast.success('All rules marked as Inactive — deploy to save');
  }, [rules]);

  /** Deploys all pending changes to Salesforce */
  const deployChanges = useCallback(async () => {
    const rulesToDeploy = Object.entries(pendingChanges)
      .filter(([id, active]) => active !== rules.find((r) => r.Id === id)?.Active)
      .map(([id, active]) => ({
        id,
        name: rules.find((r) => r.Id === id)?.DeveloperName,
        active,
      }));

    if (rulesToDeploy.length === 0) {
      toast('No pending changes to deploy.', { icon: 'ℹ️' });
      return;
    }

    setDeploying(true);
    setDeployResult(null);
    const toastId = toast.loading(`Deploying ${rulesToDeploy.length} change(s)…`);

    try {
      const result = await rulesService.deploy(rulesToDeploy);
      setDeployResult(result);

      if (result.data.errorCount === 0) {
        toast.success(`${result.data.successCount} change(s) deployed successfully`, { id: toastId });
        // Refresh rules to reflect actual Salesforce state
        await fetchRules();
      } else {
        toast.error(
          `${result.data.successCount} succeeded, ${result.data.errorCount} failed`,
          { id: toastId }
        );
        await fetchRules();
      }
    } catch (err) {
      toast.error('Deployment failed: ' + err.displayMessage, { id: toastId });
      setDeployResult({ error: err.displayMessage });
    } finally {
      setDeploying(false);
    }
  }, [pendingChanges, rules, fetchRules]);

  const clearPendingChanges = useCallback(() => {
    setPendingChanges({});
  }, []);

  return {
    rules: displayRules,
    rawRules: rules,
    pendingChanges,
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
  };
};
