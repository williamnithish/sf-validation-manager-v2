import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  getRules,
  toggleRule,
  enableAll,
  disableAll,
  deployRules,
} from '../controllers/validationRulesController.js';

const router = Router();

// All validation rule endpoints require an active Salesforce session
router.use(requireAuth);

// GET /validation-rules — fetch all Account validation rules
router.get('/', getRules);

// POST /validation-rules/toggle — toggle a single rule
router.post('/toggle', toggleRule);

// POST /validation-rules/enable-all — enable all rules
router.post('/enable-all', enableAll);

// POST /validation-rules/disable-all — disable all rules
router.post('/disable-all', disableAll);

// POST /validation-rules/deploy — deploy a batch of rule changes
router.post('/deploy', deployRules);

export default router;
