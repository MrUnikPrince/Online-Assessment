const router = require('express').Router();

const attemptController = require('../controllers/attemptController.js');
const authenticate = require('../middleware/authenticate');
const requireUser = require('../middleware/requireUser');
router.patch('/:id/answers', authenticate, requireUser, attemptController.saveAnswer);
router.post('/:id/submit', authenticate, requireUser, attemptController.submitAttempt);
router.get('/:id/result', authenticate, requireUser, attemptController.getAttemptResult);

module.exports = router;
