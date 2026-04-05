# 📊 Índice del Proyecto - Portal Empresarial de Energías Renovables

## 📋 Contenido del Workspace

### 1. 🗂️ Estructura General
```
web_portal/
├── backend/              # API REST con Node.js/Express
├── frontend/             # UI con React 18
├── database/             # Esquema y datos de PostgreSQL
├── docs/                 # Documentación completa
├── README.md             # Guía general del proyecto
└── .gitignore            # Configuración Git
```

---

## 📁 Backend (`/backend`)

**Tecnología:** Node.js + Express + PostgreSQL + JWT

### Archivos principales:
- `src/server.js` - Punto de entrada del servidor
- `src/controllers/` - Lógica de negocio
  - `authController.js` - Autenticación y login
  - `userController.js` - Gestión de usuarios
  - `contentController.js` - Gestión de contenidos
- `src/routes/` - Definición de rutas API
  - `authRoutes.js` - Rutas públicas (/register, /login)
  - `userRoutes.js` - Rutas de usuarios (protegidas)
  - `contentRoutes.js` - Rutas de contenidos
  - `documentRoutes.js` - Rutas de documentos
- `src/middleware/` - Middleware personalizado
  - `authMiddleware.js` - JWT, roles, auditoría
- `src/config/` - Configuraciones
  - `database.js` - Conexión a BD
  - `environment.js` - Variables de entorno
  - `roles.js` - Definición de roles y permisos
- `package.json` - Dependencias
- `.env` - Variables de entorno (NO commitear)
- `.env.example` - Template de .env

### Dependencias clave:
```json
{
  "express": "API REST framework",
  "pg": "Driver PostgreSQL",
  "jsonwebtoken": "Autenticación JWT",
  "bcryptjs": "Hash de contraseñas",
  "express-validator": "Validación de datos",
  "helmet": "Seguridad HTTP headers",
  "multer": "Carga de archivos"
}
```

### Scripts:
```bash
npm run dev      # Desarrollo con nodemon
npm start        # Producción
npm run migrate  # Migraciones BD
npm run seed     # Datos iniciales
npm test         # Tests
```

---

## 🎨 Frontend (`/frontend`)

**Tecnología:** React 18 + Tailwind CSS + Zustand

### Estructura:
```
src/
├── components/          # Componentes reutilizables
│   ├── Navbar.jsx       # Barra superior
│   └── Sidebar.jsx      # Menú lateral
├── pages/               # Páginas (rutas)
│   ├── LoginPage.jsx
│   └── DashboardPage.jsx
├── services/            # Servicios HTTP
├── hooks/               # Custom React Hooks
├── store/               # Estado global (Zustand)
│   └── authStore.js
├── styles/              # Estilos globales
│   └── index.css        # Tailwind + custom
├── config/
│   └── api.js           # Cliente axios configurado
├── App.jsx              # Router principal
└── index.jsx            # Entry point
```

### Características:
- ✅ Login/Logout
- ✅ Dashboard responsivo
- ✅ Protección de rutas
- ✅ Estado global con Zustand
- ✅ Diseño Tailwind CSS
- ✅ Notificaciones toast

### Scripts:
```bash
npm start        # Desarrollo (Puerto 3000)
npm run build    # Build producción
npm test         # Tests
```

---

## 💾 Base de Datos (`/database`)

**Motor:** PostgreSQL 12+

### Archivos:
- `schema.sql` - Estructura de tablas
  - users, roles, permissions
  - contents, documents
  - sessions, audit_logs
- `seeds.sql` - Datos iniciales
  - Roles (admin, manager, employee)
  - Permisos específicos

### Tablas principales:
```
users
├── id, email, password_hash
├── first_name, last_name, phone
├── department, position
├── is_active, last_login
└── created_at, updated_at, deleted_at

roles
├── id, name, description

permissions
├── id, name, description, module

contents
├── id, title, slug, body
├── author_id, category
├── is_published, published_at

documents
├── id, title, file_path, file_size
├── uploader_id, folder_id
├── download_count
```

---

## 📚 Documentación (`/docs`)

### ARCHITECTURE.md
- Diagrama de arquitectura general
- Flujo MVC del backend
- Autenticación y autorización
- RBAC (Role-Based Access Control)
- Escalabilidad

### API.md
- Documentación completa de endpoints
- Ejemplos de requests/responses
- Códigos HTTP
- Rate limiting

### DEPLOYMENT.md
- Instalación en servidor Linux
- Configuración Nginx + SSL
- PM2 para procesos
- Backups automáticos
- Monitoreo y seguridad

---

## 🔐 Seguridad y Autenticación

### JWT
- Tokens con expiración 24h
- Refresh de tokens (próximamente)

### Roles y Permisos
```
Admin
  ├── Todos los permisos

Manager
  ├── Gestión de usuarios
  ├── Gestión de contenidos
  └── Gestión de documentos

Employee
  ├── Ver contenidos
  ├── Descargar documentos
  └── Ver reportes
```

### Middleware
- `verifyToken` - JWT válido
- `verifyRole` - Rol requerido
- `verifyPermission` - Permiso específico
- `auditLog` - Registro de acciones

---

## 🚀 Inicio Rápido

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Editar .env con valores locales
npm run migrate
npm run seed
npm run dev
# Servidor en http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm start
# Interfaz en http://localhost:3000
```

### Base de datos
```bash
createdb renewable_energy_portal_dev
psql renewable_energy_portal_dev < database/schema.sql
psql renewable_energy_portal_dev < database/seeds.sql
```

---

## 📊 Endpoints Principales

### Autenticación
```
POST   /api/auth/register      # Registrar
POST   /api/auth/login          # Iniciar sesión
POST   /api/auth/logout         # Cerrar sesión
GET    /api/auth/me             # Usuario actual
```

### Usuarios
```
GET    /api/users              # Listar (paginado)
GET    /api/users/:id          # Obtener uno
POST   /api/users              # Crear (admin)
PUT    /api/users/:id          # Actualizar
DELETE /api/users/:id          # Eliminar (admin)
```

### Contenidos
```
GET    /api/contents           # Listar
POST   /api/contents           # Crear (manager/admin)
PUT    /api/contents/:id       # Actualizar
DELETE /api/contents/:id       # Eliminar
POST   /api/contents/:id/publish
```

### Documentos
```
GET    /api/documents          # Listar
POST   /api/documents/upload   # Subir
GET    /api/documents/:id/download
DELETE /api/documents/:id      # Eliminar
POST   /api/documents/:id/share
```

---

## ✅ Checklist de Configuración

- [ ] Backend configurado y funcionando
- [ ] Frontend compilado sin errores
- [ ] BD creada e inicializada
- [ ] Variables de entorno configuradas
- [ ] CORS habilitado correctamente
- [ ] JWT funcionando
- [ ] Roles y permisos asignados
- [ ] Pruebas de endpoints completadas
- [ ] Documentación revisada
- [ ] Despliegue planificado

---

## 🔧 Variables de Entorno

### Backend (.env)
```
NODE_ENV=development
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=renewable_energy_portal_dev
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:3001/api
```

---

## 📞 Contacto y Soporte

Para preguntas o problemas:
1. Revisar documentación en `/docs`
2. Verificar logs del servidor
3. Revisar consola del navegador (F12)

---

## 📝 Notas Importantes

- ⚠️ Cambiar `JWT_SECRET` en producción
- ⚠️ HTTPS obligatorio en producción
- ⚠️ No commitear archivos `.env`
- ✅ Usar contraseñas fuertes en BD
- ✅ Configurar backups regulares
- ✅ Monitorear logs continuamente

---

**Última actualización:** Febrero 2, 2026
**Versión:** 1.0.0
