// routes/contentRoutes.js
const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const ContentController = require('../controllers/contentController');
const { verifyRole, auditLog } = require('../middleware/authMiddleware');

const createContentValidators = [
  body('title').trim().notEmpty(),
  body('body').trim().notEmpty(),
  body('category').trim().notEmpty()
];

router.get('/', ContentController.getAllContents);
router.get('/:id', ContentController.getContentById);
router.post('/', verifyRole('admin', 'manager'), createContentValidators, auditLog('CREATE', 'CONTENT'), ContentController.createContent);
router.put('/:id', verifyRole('admin', 'manager'), createContentValidators, auditLog('UPDATE', 'CONTENT'), ContentController.updateContent);
router.delete('/:id', verifyRole('admin'), auditLog('DELETE', 'CONTENT'), ContentController.deleteContent);
router.post('/:id/publish', verifyRole('admin', 'manager'), (req, res) => {
  res.json({ message: 'Contenido publicado' });
});

module.exports = router;
