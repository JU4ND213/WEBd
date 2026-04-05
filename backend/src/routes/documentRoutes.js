// routes/documentRoutes.js
const express = require('express');
const multer = require('multer');
const router = express.Router();

const DocumentController = require('../controllers/documentController');
const { verifyToken, verifyRole, auditLog } = require('../middleware/authMiddleware');

// Configuración de multer para carga de archivos
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 52428800 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'image/jpeg',
      'image/png'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de archivo no permitido'));
    }
  }
});

router.get('/', verifyToken, DocumentController.getAllDocuments);

router.get('/:id', verifyToken, DocumentController.getDocumentById);

// Ruta de upload: verifyToken → multer → verifyRole → controller
router.post('/', verifyToken, upload.single('file'), verifyRole('employee', 'manager', 'admin'), DocumentController.uploadDocument);

// Middleware de error para multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    console.error('Multer error:', err);
    return res.status(400).json({ message: `Error en upload: ${err.message}` });
  } else if (err) {
    console.error('Upload error:', err);
    return res.status(400).json({ message: err.message || 'Error en upload' });
  }
  next();
});

router.get('/:id/download', verifyToken, DocumentController.downloadDocument);

router.delete('/:id', verifyToken, verifyRole('admin', 'manager'), DocumentController.deleteDocument);

router.post('/:id/share', verifyToken, verifyRole('employee', 'manager', 'admin'), DocumentController.shareDocument);

module.exports = router;
