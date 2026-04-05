# Arquitectura del Sistema

## Diagrama de Arquitectura General

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENTE (Frontend)                          │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │ React SPA - Responsive UI                                     │  │
│  │ - Login / Dashboard / Gestión Usuarios / Documentos           │  │
│  │ - Zustand para estado global                                  │  │
│  │ - Axios para HTTP requests                                    │  │
│  └───────────────────────────────────────────────────────────────┘  │
└──────────────────────────┬──────────────────────────────────────────┘
                           │ HTTPS
                           │ JWT Token
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    API Gateway / Reverse Proxy                       │
│                    (NGINX / Otros)                                   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    SERVIDOR (Backend)                               │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │ Express.js API Server                                         │  │
│  │ - Helmet (seguridad headers)                                  │  │
│  │ - CORS configurado                                            │  │
│  │ - Morgan (logging)                                            │  │
│  │ - Express Validator (validación)                              │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                           │                                          │
│  ┌────────────────────────┴────────────────────────────────────┐  │
│  │                    Rutas y Middlewares                      │  │
│  │                                                              │  │
│  │ ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │  │
│  │ │Auth Routes   │  │User Routes   │  │Docs Routes   │      │  │
│  │ └──────────────┘  └──────────────┘  └──────────────┘      │  │
│  │                                                              │  │
│  │ ┌────────────────────────────────────────────────────┐     │  │
│  │ │   Middleware: Auth, Validation, Audit             │     │  │
│  │ └────────────────────────────────────────────────────┘     │  │
│  └────────────────────────────────────────────────────────┘  │
│                           │                                   │
│  ┌────────────────────────┴────────────────────────────────┐  │
│  │            Controllers y Lógica de Negocio              │  │
│  │                                                         │  │
│  │ - AuthController                                       │  │
│  │ - UserController                                       │  │
│  │ - ContentController                                    │  │
│  │ - DocumentController                                   │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────┬──────────────────────┬──────────────┬───────────────┘
           │                      │              │
           ▼                      ▼              ▼
    ┌────────────────┐   ┌───────────────┐  ┌─────────────┐
    │  PostgreSQL    │   │  Redis Cache  │  │ File System │
    │  (Principal)   │   │  (Optional)   │  │ (Uploads)   │
    │                │   │               │  │             │
    │- Users         │   │- Sessions     │  │- Documents  │
    │- Roles/Perms   │   │- Cache tokens │  │- Images     │
    │- Contents      │   │               │  │             │
    │- Documents     │   │               │  │             │
    │- Audit logs    │   │               │  │             │
    └────────────────┘   └───────────────┘  └─────────────┘
```

## Arquitectura MVC Backend

```
REQUEST
   │
   ▼
┌─────────────────────┐
│   Express Router    │ ← Definir rutas y métodos HTTP
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Middleware        │ ← Validación, autenticación, autorización
├─────────────────────┤
│ - Auth Middleware   │
│ - Validator         │
│ - Audit Log         │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Controller        │ ← Procesar lógica de negocio
├─────────────────────┤
│ - Recibe request    │
│ - Valida datos      │
│ - Llama modelos     │
│ - Retorna respuesta │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   Service/Model     │ ← Interacción con BD y datos
├─────────────────────┤
│ - BD queries        │
│ - Encriptación      │
│ - Lógica compleja   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Base de Datos      │
└─────────────────────┘
```

## Flujo de Autenticación

```
1. Usuario ingresa credenciales
                │
                ▼
   2. POST /api/auth/login
                │
                ▼
   3. Controller verifica email
                │
        ┌───────┴───────┐
        │               │
      ✓ NO            ✓ SÍ
        │               │
    ERROR          4. Verificar contraseña
    401                 │
                   ┌────┴────┐
                   │          │
              ERROR       ✓ Válida
              401         │
                      5. Generar JWT
                          │
                      6. Registrar sesión
                          │
                      7. Retornar token + user
                          │
                      8. Client guarda token (localStorage)
                          │
                    9. Requests posteriores incluyen:
                       Authorization: Bearer <token>
```

## Control de Acceso Basado en Roles (RBAC)

```
USUARIOS
   │
   ├── ROLES (1..N)
   │   ├── Administrador
   │   ├── Manager/Directivo
   │   └── Empleado
   │
   └── PERMISOS (a través de Roles)
       ├── users:view, users:create, users:edit, users:delete
       ├── content:view, content:create, content:publish
       ├── documents:view, documents:upload, documents:share
       ├── reports:view, reports:create
       └── system:config, system:audit


Matriz de Permisos:
┌─────────────────────┬──────────┬─────────┬──────────┐
│ Permiso             │ Admin    │ Manager │ Employee │
├─────────────────────┼──────────┼─────────┼──────────┤
│ users:view          │    ✓     │    ✓    │          │
│ users:create        │    ✓     │    ✓    │          │
│ users:edit          │    ✓     │    ✓    │          │
│ users:delete        │    ✓     │         │          │
│ content:view        │    ✓     │    ✓    │    ✓     │
│ content:create      │    ✓     │    ✓    │          │
│ content:publish     │    ✓     │    ✓    │          │
│ documents:view      │    ✓     │    ✓    │    ✓     │
│ documents:download  │    ✓     │    ✓    │    ✓     │
│ documents:upload    │    ✓     │    ✓    │    ✓     │
│ documents:share     │    ✓     │    ✓    │          │
│ documents:delete    │    ✓     │    ✓    │          │
│ system:config       │    ✓     │         │          │
│ system:audit        │    ✓     │         │          │
└─────────────────────┴──────────┴─────────┴──────────┘
```

## Esquema de Base de Datos

```
USERS
├── id (PK)
├── email (UNIQUE)
├── password_hash
├── first_name
├── last_name
├── phone
├── department
├── position
├── is_active
├── last_login
├── created_at
└── deleted_at (soft delete)
        │
        └──→ USER_ROLES ←──────┐
                 │             │
                 ├─ role_id ───┤
                 │             │
                 └── user_id   │
                               │
ROLES                          │
├── id (PK) ────→─────────────┘
├── name (UNIQUE)
├── description
├── created_at
└── updated_at
        │
        └──→ ROLE_PERMISSIONS ←──────┐
                 │                  │
                 ├─ permission_id ─┤
                 │                  │
                 └── role_id        │
                                    │
PERMISSIONS                        │
├── id (PK) ──────────────────────┘
├── name (UNIQUE)
├── description
├── module
└── created_at

CONTENTS
├── id (PK)
├── title
├── slug (UNIQUE)
├── body
├── author_id → USERS.id
├── category
├── is_published
├── published_at
├── created_at
├── updated_at
└── deleted_at

DOCUMENTS
├── id (PK)
├── title
├── file_path
├── file_name
├── file_size
├── file_type
├── uploader_id → USERS.id
├── folder_id → DOCUMENTS.id (parent)
├── is_public
├── download_count
├── created_at
├── updated_at
└── deleted_at
        │
        └──→ DOCUMENT_SHARES
                 ├── document_id
                 ├── shared_with_user_id → USERS.id
                 ├── shared_with_role_id → ROLES.id
                 ├── permission_type
                 └── expires_at

SESSIONS
├── id (PK)
├── user_id → USERS.id
├── token
├── ip_address
├── user_agent
├── expires_at
└── created_at

AUDIT_LOGS
├── id (PK)
├── user_id → USERS.id
├── action
├── entity_type
├── entity_id
├── old_values (JSON)
├── new_values (JSON)
├── ip_address
├── user_agent
└── created_at
```

## Flujo de Subida de Documentos

```
Usuario selecciona archivo
         │
         ▼
POST /api/documents/upload
    (multipart/form-data)
         │
         ▼
Middleware Multer
(validar tipo, tamaño)
         │
    ┌────┴────┐
    │          │
 ✓ OK    ERROR
    │      │
    │    413/415
    │      │
    ▼    ERROR
Auth Middleware
    │
    ▼
DocumentController
    │
    ├─ Validar usuario tiene permiso
    │
    ├─ Guardar archivo en filesystem
    │
    ├─ Registrar en BD
    │
    ├─ Registrar en auditoría
    │
    └─ Retornar respuesta
         │
         ▼
    201 + documento creado
         │
         ▼
Client muestra confirmación
```

## Consideraciones de Escalabilidad

### Horizontal Scaling
- Base de datos: Replicación PostgreSQL
- Backend: Load Balancer (NGINX)
- Frontend: CDN para assets estáticos
- Cache: Redis distribuido

### Vertical Scaling
- Aumentar recursos del servidor
- Optimizar queries de BD
- Implementar índices adicionales

### Performance
- Pagination en listados
- Lazy loading en frontend
- Caché de sesiones con Redis
- Compresión GZIP

## Seguridad

- JWT con expiración
- HTTPS obligatorio
- CORS configurado
- Helmet headers
- Rate limiting (implementar)
- SQL injection prevention (Prepared statements)
- XSS protection
- CSRF tokens (si es necesario)
