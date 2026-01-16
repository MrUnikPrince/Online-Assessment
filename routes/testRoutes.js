const router = require('express').Router();
// Test Routes
const testController = require('../controllers/testController');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/requireAdmin');
const requireUser = require('../middleware/requireUser');
router.get('/', testController.getTests);
router.put('/:id/questions', authenticate, requireAdmin, testController.addQuestionsToTest);
router.post('/:id/publish', authenticate, requireAdmin, testController.publishTest);
router.post('/:id/attempts', authenticate, requireUser, testController.startAttempt);

module.exports = router;