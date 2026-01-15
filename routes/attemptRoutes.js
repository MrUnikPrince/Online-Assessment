const router = require('express').Router();
const attemptController = require('../controllers/attemptController.js');
router.post('/:id/answers', attemptController.saveAnswer);
router.post('/:id/submit', attemptController.submitAttempt);
module.exports = router;
