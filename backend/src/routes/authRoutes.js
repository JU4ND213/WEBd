// routes/authRoutes.js
const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();

const AuthController = require('../controllers/authController');
const { verifyToken, auditLog } = require('../middleware/authMiddleware');

// Validadores
const registerValidators = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('first_name').trim().notEmpty().withMessage('El nombre es requerido'),
  body('last_name').trim().notEmpty().withMessage('El apellido es requerido')
];

const loginValidators = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

// Rutas públicas
router.post('/register', registerValidators, AuthController.register);
router.post('/login', loginValidators, AuthController.login);

// Rutas protegidas
router.post('/logout', verifyToken, AuthController.logout);
router.get('/me', verifyToken, AuthController.getCurrentUser);

module.exports = router;
