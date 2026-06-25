const express = require('express');
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');
const { loginSchema } = require('../validators');

const router = express.Router();

router.post('/login', validate(loginSchema), authController.login);

module.exports = router;
