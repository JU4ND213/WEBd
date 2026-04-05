// server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Pool } = require('pg');

const environment = require('./config/environment');
const authMiddleware = require('./middleware/authMiddleware');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const contentRoutes = require('./routes/contentRoutes');
const documentRoutes = require('./routes/documentRoutes');
const reportRoutes = require('./routes/reportRoutes');
const clientRoutes = require('./routes/clientRoutes');
const projectRoutes = require('./routes/projectRoutes');
const bscRoutes = require('./routes/bscRoutes');

const app = express();

// ==================== CONFIGURACIÓN DE SEGURIDAD ====================
app.use(helmet());
app.use(cors({
  origin: environment.CORS_ORIGIN,
  credentials: true
}));

// ==================== MIDDLEWARE DE PARSEO ====================
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ==================== LOGGING ====================
app.use(morgan('combined'));

// ==================== CONEXIÓN A BASE DE DATOS ====================
const pool = new Pool({
  host: environment.DB_HOST,
  port: environment.DB_PORT,
  user: environment.DB_USER,
  password: environment.DB_PASSWORD,
  database: environment.DB_NAME,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Verificar conexión a BD
pool.on('error', (err) => {
  console.error('Error inesperado en pool de BD:', err);
});

// Middleware para inyectar conexión a BD en req
app.use((req, res, next) => {
  req.db = pool;
  next();
});

// ==================== RUTAS ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// Rutas públicas
app.use('/api/auth', authRoutes);

// Rutas protegidas (requieren autenticación)
app.use('/api/users', authMiddleware.verifyToken, userRoutes);
app.use('/api/contents', authMiddleware.verifyToken, contentRoutes);
app.use('/api/documents', authMiddleware.verifyToken, documentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/clients', authMiddleware.verifyToken, clientRoutes);
app.use('/api/projects', authMiddleware.verifyToken, projectRoutes);
app.use('/api/bsc', authMiddleware.verifyToken, bscRoutes);

// ==================== MANEJO DE ERRORES ====================

// 404 - No encontrado
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Error general
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Error en el servidor',
    ...(environment.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ==================== INICIAR SERVIDOR ====================
const PORT = environment.SERVER_PORT;

app.listen(PORT, () => {
  console.log(`
    ╔════════════════════════════════════════════════════╗
    ║   Portal Empresarial - Servidor Iniciado           ║
    ║   Puerto: ${PORT}                                     ║
    ║   Ambiente: ${environment.NODE_ENV}                      ║
    ║   Base de datos: ${environment.DB_NAME}           ║
    ╚════════════════════════════════════════════════════╝
  `);
});

// Manejo de señales de terminación
process.on('SIGTERM', () => {
  console.log('SIGTERM recibido, cerrando gracefully...');
  pool.end(() => {
    console.log('Pool cerrado');
    process.exit(0);
  });
});

module.exports = app;
