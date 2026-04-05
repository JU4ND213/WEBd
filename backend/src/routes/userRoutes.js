// routes/userRoutes.js
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const UserController = require('../controllers/userController');
const { verifyRole, verifyPermission, auditLog } = require('../middleware/authMiddleware');

// Validadores
const createUserValidators = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('first_name').trim().notEmpty(),
  body('last_name').trim().notEmpty()
];

const updateUserValidators = [
  body('first_name').optional().trim().notEmpty(),
  body('last_name').optional().trim().notEmpty(),
  body('phone').optional().isMobilePhone(),
  body('department').optional().trim(),
  body('position').optional().trim()
];

const changePasswordValidators = [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 6 })
];

// Rutas del perfil (usuario actual)
router.put('/profile', updateUserValidators, auditLog('UPDATE', 'PROFILE'), UserController.updateProfile);
router.put('/profile/password', changePasswordValidators, auditLog('UPDATE', 'PASSWORD'), UserController.updatePassword);

// Rutas de administración
router.get('/', verifyRole('admin', 'manager'), UserController.getAllUsers);
router.get('/:id', UserController.getUserById);
router.post('/', verifyRole('admin'), createUserValidators, auditLog('CREATE', 'USER'), UserController.createUser);
router.put('/:id', updateUserValidators, auditLog('UPDATE', 'USER'), UserController.updateUser);
router.delete('/:id', verifyRole('admin'), auditLog('DELETE', 'USER'), UserController.deleteUser);
router.post('/:id/change-password', changePasswordValidators, UserController.changePassword);

module.exports = router;
