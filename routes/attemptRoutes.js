const router = require('express').Router();

const attemptController = require('../controllers/attemptController.js');
router.post('/:id/answers', attemptController.saveAnswer);
router.post('/:id/submit', attemptController.submitAttempt);
router.get('/:id/result', attemptController.getAttemptResult);

module.exports = router;
