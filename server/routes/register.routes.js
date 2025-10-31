const express = require('express');
const router = express.Router();
const { registerUser } = require('../controllers/registerController');

// Route d'inscription étendue
router.post('/register-user', registerUser);

module.exports = router;