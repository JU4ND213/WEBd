# Backend - Portal Empresarial

## Descripción
API REST desarrollada con Node.js y Express para la gestión integral del portal empresarial.

## Tecnologías
- **Runtime:** Node.js 18+
- **Framework:** Express.js 4
- **Base de datos:** PostgreSQL
- **Autenticación:** JWT + bcryptjs
- **Validación:** express-validator
- **Seguridad:** Helmet, CORS
- **Logging:** Morgan
- **Carga de archivos:** Multer

## Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
```

Editar `.env` con tus valores locales.

### 3. Crear base de datos
```bash
createdb renewable_energy_portal_dev
```

### 4. Ejecutar migraciones
```bash
npm run migrate
npm run seed
```

## Scripts disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor con nodemon

# Producción
npm start            # Inicia servidor

# Base de datos
npm run migrate      # Ejecuta migraciones
npm run seed         # Carga datos iniciales

# Testing
npm test            # Ejecuta pruebas
npm run test:cov    # Con cobertura
```

## Estructura de carpetas

```
backend/
├── src/
│   ├── controllers/     # Lógica de negocio
│   ├── routes/          # Definición de rutas API
│   ├── middleware/      # Custom middleware
│   ├── config/          # Configuraciones
│   ├── models/          # Modelos de datos (queries BD)
│   ├── utils/           # Funciones reutilizables
│   ├── validators/      # Validadores de datos
│   └── server.js        # Punto de entrada
├── database/
│   ├── migrations/      # Scripts de migración
│   └── seeds/           # Datos iniciales
├── uploads/             # Archivos subidos (gitignored)
├── package.json
├── .env
└── README.md
```

## Endpoints principales

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/me` - Obtener usuario actual

### Usuarios (requieren rol admin/manager)
- `GET /api/users` - Listar usuarios (paginado)
- `GET /api/users/:id` - Obtener usuario específico
- `POST /api/users` - Crear nuevo usuario (solo admin)
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario (solo admin)
- `POST /api/users/:id/change-password` - Cambiar contraseña

### Contenidos
- `GET /api/contents` - Listar contenidos
- `POST /api/contents` - Crear contenido (manager/admin)
- `PUT /api/contents/:id` - Actualizar contenido
- `DELETE /api/contents/:id` - Eliminar contenido (admin)
- `POST /api/contents/:id/publish` - Publicar contenido

### Documentos
- `GET /api/documents` - Listar documentos
- `POST /api/documents/upload` - Subir documento
- `GET /api/documents/:id/download` - Descargar documento
- `DELETE /api/documents/:id` - Eliminar documento
- `POST /api/documents/:id/share` - Compartir documento

## Autenticación y Autorización

### JWT
Los endpoints protegidos requieren un header:
```
Authorization: Bearer <token_jwt>
```

### Roles y Permisos
- **admin**: Acceso total a todos los recursos
- **manager**: Gestión de usuarios, contenidos y documentos
- **employee**: Lectura de contenidos y documentos

### Middleware de autorización
```javascript
// Verificar rol
router.get('/users', verifyRole('admin', 'manager'), controller);

// Verificar permiso
router.post('/users', verifyPermission('users:create'), controller);
```

## Seguridad

- **Contraseñas**: Hash con bcryptjs (10 rondas)
- **JWT**: Expiración configurable
- **CORS**: Configurado por dominio
- **Headers**: Helmet para seguridad HTTP
- **Validación**: express-validator en todas las rutas
- **Auditoría**: Log de todas las acciones sensibles
- **Rate Limiting**: Próximamente

## Base de datos

### Tablas principales
- `users` - Usuarios del sistema
- `roles` - Definición de roles
- `permissions` - Permisos disponibles
- `role_permissions` - Relación roles-permisos
- `contents` - Contenidos (noticias, comunicados)
- `documents` - Documentos gestionados
- `sessions` - Sesiones activas
- `audit_logs` - Registro de auditoría

### Conexión
PostgreSQL en localhost:5432 (por defecto)
Usando pool de conexiones (máx 20 conexiones)

## Desarrollo

### Hot reload
El servidor se reinicia automáticamente cuando cambian los archivos:
```bash
npm run dev
```

### Debugging
Usa el debugger de Node.js:
```bash
node --inspect-brk src/server.js
```

Luego abre `chrome://inspect` en Chrome.

### Testing
```bash
# Ejecutar tests
npm test

# Watch mode
npm test -- --watch

# Cobertura
npm run test:cov
```

## Performance

- Respuesta < 2 segundos para la mayoría de endpoints
- Caché con Redis (opcional)
- Índices en BD para queries frecuentes
- Compresión GZIP en respuestas
- Paginación en listados

## Troubleshooting

### Error: "listen EADDRINUSE"
Puerto 3001 ya en uso. Cambiar en `.env` o:
```bash
lsof -i :3001
kill -9 <PID>
```

### Error: "No database connection"
Verificar PostgreSQL está ejecutándose:
```bash
sudo systemctl status postgresql
```

### Error: "Invalid token"
Token JWT expirado o inválido. Hacer login nuevamente.

## Documentación adicional

- Ver [ARCHITECTURE.md](../docs/ARCHITECTURE.md) para detalles arquitectónicos
- Ver [API.md](../docs/API.md) para documentación completa de endpoints
- Ver [DEPLOYMENT.md](../docs/DEPLOYMENT.md) para despliegue en producción
