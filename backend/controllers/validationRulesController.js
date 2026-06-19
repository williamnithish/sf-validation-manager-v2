/**
 * Validation Rules Controller
 * Handles all CRUD operations for Salesforce Account Validation Rules.
 */

import {
  fetchValidationRules,
  updateValidationRuleActive,
  deployValidationRules,
} from '../services/salesforceService.js';

/**
 * GET /validation-rules
 * Returns all Account validation rules from Salesforce Tooling API.
 */
export const getRules = async (req, res) => {
  const { accessToken, instanceUrl } = req.session.salesforce;

  try {
    const rules = await fetchValidationRules(accessToken, instanceUrl);
    res.json({ success: true, data: rules, count: rules.length });
  } catch (err) {
    console.error('Failed to fetch validation rules:', err.response?.data || err.message);
    const status = err.response?.status || 500;
    res.status(status).json({
      success: false,
      error: 'Failed to fetch validation rules',
      details: err.response?.data || err.message,
    });
  }
};

/**
 * POST /validation-rules/toggle
 * Toggles a single rule's active state.
 * Body: { ruleId, ruleName, active }
 */
export const toggleRule = async (req, res) => {
  const { ruleId, ruleName, active } = req.body;
  const { accessToken, instanceUrl } = req.session.salesforce;

  if (!ruleId || active === undefined) {
    return res.status(400).json({ success: false, error: 'ruleId and active are required' });
  }

  try {
    const result = await updateValidationRuleActive(accessToken, instanceUrl, ruleId, active);
    res.json({
      success: true,
      message: `Rule "${ruleName}" ${active ? 'enabled' : 'disabled'} successfully`,
      data: result,
    });
  } catch (err) {
    console.error(`Failed to toggle rule ${ruleName}:`, err.response?.data || err.message);
    res.status(500).json({
      success: false,
      error: `Failed to update rule "${ruleName}"`,
      details: err.response?.data || err.message,
    });
  }
};

/**
 * POST /validation-rules/enable-all
 * Enables all Account validation rules.
 * Body: { rules: [{ id, name }] }
 */
export const enableAll = async (req, res) => {
  const { rules } = req.body;
  const { accessToken, instanceUrl } = req.session.salesforce;

  if (!Array.isArray(rules) || rules.length === 0) {
    return res.status(400).json({ success: false, error: 'rules array is required' });
  }

  const rulesToUpdate = rules.map((r) => ({ ...r, active: true }));

  try {
    const result = await deployValidationRules(accessToken, instanceUrl, rulesToUpdate);
    res.json({ success: true, message: 'All rules enabled', data: result });
  } catch (err) {
    console.error('Enable all failed:', err.message);
    res.status(500).json({ success: false, error: 'Failed to enable all rules', details: err.message });
  }
};

/**
 * POST /validation-rules/disable-all
 * Disables all Account validation rules.
 * Body: { rules: [{ id, name }] }
 */
export const disableAll = async (req, res) => {
  const { rules } = req.body;
  const { accessToken, instanceUrl } = req.session.salesforce;

  if (!Array.isArray(rules) || rules.length === 0) {
    return res.status(400).json({ success: false, error: 'rules array is required' });
  }

  const rulesToUpdate = rules.map((r) => ({ ...r, active: false }));

  try {
    const result = await deployValidationRules(accessToken, instanceUrl, rulesToUpdate);
    res.json({ success: true, message: 'All rules disabled', data: result });
  } catch (err) {
    console.error('Disable all failed:', err.message);
    res.status(500).json({ success: false, error: 'Failed to disable all rules', details: err.message });
  }
};

/**
 * POST /validation-rules/deploy
 * Deploys a specific set of rule changes to Salesforce.
 * Body: { rules: [{ id, name, active }] }
 */
export const deployRules = async (req, res) => {
  const { rules } = req.body;
  const { accessToken, instanceUrl } = req.session.salesforce;

  if (!Array.isArray(rules) || rules.length === 0) {
    return res.status(400).json({ success: false, error: 'rules array is required' });
  }

  try {
    const result = await deployValidationRules(accessToken, instanceUrl, rules);
    const allSuccess = result.errorCount === 0;

    res.status(allSuccess ? 200 : 207).json({
      success: allSuccess,
      message: allSuccess
        ? `${result.successCount} rule(s) deployed successfully`
        : `${result.successCount} succeeded, ${result.errorCount} failed`,
      data: result,
    });
  } catch (err) {
    console.error('Deploy failed:', err.message);
    res.status(500).json({ success: false, error: 'Deployment failed', details: err.message });
  }
};
