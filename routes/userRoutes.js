const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Public Routes
router.post('/register', userController.register);
router.post('/login', userController.login);

// Protected Routes (Example)
router.get('/', userController.getUsers);

module.exports = router;
