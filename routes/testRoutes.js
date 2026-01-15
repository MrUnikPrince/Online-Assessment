const router = require('express').Router();
// Test Routes
const testController = require('../controllers/testController');
router.post('/', testController.getTests);
router.put('/:id/questions', testController.addQuestionsToTest);
router.post('/:id/publish', testController.publishTest);
router.post('/:id/attempts', testController.startAttempt);

module.exports = router;