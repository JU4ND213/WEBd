// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const environment = require('../config/environment');
const { ROLE_PERMISSIONS } = require('../config/roles');

/**
 * Middleware para verificar JWT
 */
const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Token no proporcionado' });
    }

    const decoded = jwt.verify(token, environment.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    return res.status(401).json({ message: 'Token inválido' });
  }
};

/**
 * Middleware para verificar si el usuario tiene rol específico
 */
const verifyRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }

    const userRoles = req.user.roles || [];
    const hasRole = userRoles.some(role => allowedRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({ message: 'Acceso denegado: permisos insuficientes' });
    }

    next();
  };
};

/**
 * Middleware para verificar si el usuario tiene permiso específico
 */
const verifyPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: 'No autenticado' });
      }

      const userRoles = req.user.roles || [];

      // Verificar si alguno de los roles del usuario tiene el permiso requerido
      for (const role of userRoles) {
        const rolePermissions = ROLE_PERMISSIONS[role] || [];
        if (rolePermissions.includes(requiredPermission)) {
          return next();
        }
      }

      return res.status(403).json({ message: 'Acceso denegado: permisos insuficientes' });
    } catch (error) {
      console.error('Error verificando permiso:', error);
      res.status(500).json({ message: 'Error en el servidor' });
    }
  };
};

/**
 * Middleware para registrar acciones en auditoría
 */
const auditLog = (action, entityType) => {
  return async (req, res, next) => {
    // Interceptar la respuesta original
    const originalSend = res.send;

    res.send = function(data) {
      res.send = originalSend;

      // Registrar en auditoría después de completar la acción
      if (req.user && [201, 200].includes(res.statusCode)) {
        const db = req.db;
        if (db) {
          db.query(
            `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address, user_agent)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              req.user.id,
              action,
              entityType,
              req.params.id || null,
              JSON.stringify(req.body),
              req.ip,
              req.get('user-agent')
            ]
          ).catch(err => console.error('Error en auditoría:', err));
        }
      }

      return originalSend.call(this, data);
    };

    next();
  };
};

module.exports = {
  verifyToken,
  verifyRole,
  verifyPermission,
  auditLog
};
