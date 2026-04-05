# API REST - Documentación Completa

## Base URL
```
http://localhost:3001/api
```

## Autenticación
Todos los endpoints protegidos requieren un header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 1. AUTENTICACIÓN

### 1.1 Registrar Usuario
```
POST /auth/register
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "securePassword123",
  "first_name": "Juan",
  "last_name": "Pérez"
}
```

**Response (201):**
```json
{
  "message": "Usuario registrado exitosamente",
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "first_name": "Juan",
    "last_name": "Pérez",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Error (400):**
```json
{
  "message": "El usuario ya existe"
}
```

---

### 1.2 Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "first_name": "Juan",
    "last_name": "Pérez",
    "roles": ["admin"]
  }
}
```

**Error (401):**
```json
{
  "message": "Credenciales inválidas"
}
```

---

### 1.3 Obtener Usuario Actual
```
GET /auth/me
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "email": "usuario@example.com",
  "first_name": "Juan",
  "last_name": "Pérez",
  "phone": "+34 912 345 678",
  "department": "IT",
  "position": "Developer",
  "profile_image_url": "/uploads/profiles/user1.jpg",
  "roles": ["admin"]
}
```

---

### 1.4 Logout
```
POST /auth/logout
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Logout exitoso"
}
```

---

## 2. GESTIÓN DE USUARIOS

### 2.1 Listar Usuarios (Admin/Manager)
```
GET /users?page=1&limit=10&search=juan
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "email": "juan@example.com",
      "first_name": "Juan",
      "last_name": "Pérez",
      "department": "IT",
      "position": "Developer",
      "is_active": true,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150
  }
}
```

---

### 2.2 Obtener Usuario por ID
```
GET /users/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "email": "juan@example.com",
  "first_name": "Juan",
  "last_name": "Pérez",
  "phone": "+34 912 345 678",
  "department": "IT",
  "position": "Developer",
  "profile_image_url": "/uploads/profiles/user1.jpg",
  "is_active": true,
  "created_at": "2024-01-15T10:30:00Z",
  "roles": [
    {
      "id": 1,
      "name": "admin"
    }
  ]
}
```

---

### 2.3 Crear Usuario (Admin)
```
POST /users
Content-Type: application/json
Authorization: Bearer <token>

{
  "email": "nuevo@example.com",
  "password": "securePassword123",
  "first_name": "Pedro",
  "last_name": "López",
  "department": "Sales",
  "position": "Manager",
  "role_id": 2
}
```

**Response (201):**
```json
{
  "message": "Usuario creado exitosamente",
  "user": {
    "id": 5,
    "email": "nuevo@example.com",
    "first_name": "Pedro",
    "last_name": "López",
    "department": "Sales",
    "position": "Manager",
    "created_at": "2024-01-20T14:25:00Z"
  }
}
```

---

### 2.4 Actualizar Usuario
```
PUT /users/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "first_name": "Pedro",
  "last_name": "López García",
  "phone": "+34 912 987 654",
  "department": "Sales",
  "position": "Senior Manager"
}
```

**Response (200):**
```json
{
  "message": "Usuario actualizado exitosamente",
  "user": {
    "id": 5,
    "email": "nuevo@example.com",
    "first_name": "Pedro",
    "last_name": "López García",
    "phone": "+34 912 987 654",
    "department": "Sales",
    "position": "Senior Manager",
    "updated_at": "2024-01-20T15:30:00Z"
  }
}
```

---

### 2.5 Eliminar Usuario (Admin)
```
DELETE /users/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Usuario eliminado exitosamente"
}
```

---

### 2.6 Cambiar Contraseña
```
POST /users/:id/change-password
Content-Type: application/json
Authorization: Bearer <token>

{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```

**Response (200):**
```json
{
  "message": "Contraseña actualizada exitosamente"
}
```

---

## 3. GESTIÓN DE CONTENIDOS

### 3.1 Listar Contenidos
```
GET /contents?page=1&limit=10&category=noticias
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Nuevo Proyecto Solar Iniciado",
      "slug": "nuevo-proyecto-solar-iniciado",
      "description": "Descripción corta...",
      "category": "noticias",
      "author": "Juan Pérez",
      "is_published": true,
      "published_at": "2024-01-18T10:00:00Z",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45
  }
}
```

---

### 3.2 Obtener Contenido por ID
```
GET /contents/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "title": "Nuevo Proyecto Solar Iniciado",
  "slug": "nuevo-proyecto-solar-iniciado",
  "description": "Descripción corta...",
  "body": "Contenido completo del artículo...",
  "featured_image_url": "/uploads/contents/image1.jpg",
  "category": "noticias",
  "author_id": 1,
  "is_published": true,
  "published_at": "2024-01-18T10:00:00Z",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-18T09:00:00Z"
}
```

---

### 3.3 Crear Contenido (Manager/Admin)
```
POST /contents
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Nuevo Comunicado Corporativo",
  "slug": "nuevo-comunicado-corporativo",
  "description": "Descripción breve",
  "body": "Contenido completo del comunicado...",
  "category": "comunicados",
  "featured_image_url": "/uploads/contents/image2.jpg"
}
```

**Response (201):**
```json
{
  "message": "Contenido creado exitosamente",
  "content": {
    "id": 12,
    "title": "Nuevo Comunicado Corporativo",
    "is_published": false,
    "created_at": "2024-01-20T16:00:00Z"
  }
}
```

---

### 3.4 Actualizar Contenido (Manager/Admin)
```
PUT /contents/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Actualización del Comunicado",
  "body": "Contenido actualizado..."
}
```

**Response (200):**
```json
{
  "message": "Contenido actualizado exitosamente"
}
```

---

### 3.5 Publicar Contenido (Manager/Admin)
```
POST /contents/:id/publish
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Contenido publicado exitosamente",
  "published_at": "2024-01-20T16:10:00Z"
}
```

---

### 3.6 Eliminar Contenido (Admin)
```
DELETE /contents/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Contenido eliminado exitosamente"
}
```

---

## 4. GESTIÓN DE DOCUMENTOS

### 4.1 Listar Documentos
```
GET /documents?page=1&limit=10&folder_id=null
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Informe Trimestral Q1 2024",
      "file_name": "informe_q1_2024.pdf",
      "file_size": 2048576,
      "file_type": "pdf",
      "uploader": "Juan Pérez",
      "is_public": false,
      "download_count": 15,
      "created_at": "2024-01-18T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 156
  }
}
```

---

### 4.2 Obtener Documento por ID
```
GET /documents/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "id": 1,
  "title": "Informe Trimestral Q1 2024",
  "description": "Informe detallado de resultados...",
  "file_name": "informe_q1_2024.pdf",
  "file_size": 2048576,
  "file_path": "/uploads/documents/informe_q1_2024.pdf",
  "file_type": "pdf",
  "uploader_id": 1,
  "is_public": false,
  "download_count": 15,
  "created_at": "2024-01-18T10:30:00Z"
}
```

---

### 4.3 Subir Documento
```
POST /documents/upload
Content-Type: multipart/form-data
Authorization: Bearer <token>

FormData:
- file: <archivo binario>
- title: "Informe Mensual Enero"
- description: "Informe del mes de enero"
- is_public: false
```

**Response (201):**
```json
{
  "message": "Documento subido exitosamente",
  "document": {
    "id": 25,
    "title": "Informe Mensual Enero",
    "file_name": "informe_enero_1705691400.pdf",
    "file_size": 1048576,
    "created_at": "2024-01-20T17:00:00Z"
  }
}
```

**Error (413):**
```json
{
  "message": "Archivo muy grande (máx 50MB)"
}
```

---

### 4.4 Descargar Documento
```
GET /documents/:id/download
Authorization: Bearer <token>
```

**Response (200):**
Archivo binario con headers:
```
Content-Type: application/pdf
Content-Disposition: attachment; filename="informe_q1_2024.pdf"
```

---

### 4.5 Compartir Documento
```
POST /documents/:id/share
Content-Type: application/json
Authorization: Bearer <token>

{
  "shared_with_user_id": 5,
  "permission_type": "view",
  "expires_at": "2024-02-20T17:00:00Z"
}

// O compartir con un rol
{
  "shared_with_role_id": 2,
  "permission_type": "download"
}
```

**Response (201):**
```json
{
  "message": "Documento compartido exitosamente",
  "share": {
    "id": 1,
    "document_id": 1,
    "shared_with_user_id": 5,
    "permission_type": "view",
    "shared_at": "2024-01-20T17:15:00Z",
    "expires_at": "2024-02-20T17:00:00Z"
  }
}
```

---

### 4.6 Eliminar Documento (Admin/Owner)
```
DELETE /documents/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Documento eliminado exitosamente"
}
```

---

## Códigos de Estado HTTP

| Código | Significado |
|--------|-------------|
| 200 | OK - Éxito |
| 201 | Created - Recurso creado |
| 400 | Bad Request - Error en la solicitud |
| 401 | Unauthorized - No autenticado |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - No encontrado |
| 409 | Conflict - Conflicto (ej: email duplicado) |
| 413 | Payload Too Large - Archivo muy grande |
| 415 | Unsupported Media Type - Tipo no permitido |
| 500 | Internal Server Error - Error del servidor |

---

## Formatos de Error

```json
{
  "message": "Descripción del error",
  "errors": [
    {
      "field": "email",
      "message": "Email debe ser válido"
    }
  ]
}
```

---

## Rate Limiting

Próximamente se implementará:
- 100 requests por minuto por IP
- 50 requests por minuto por usuario autenticado
- Límites específicos para endpoints sensibles

---

## Webhooks (Futura implementación)

Se implementarán eventos para:
- Creación de usuarios
- Publicación de contenidos
- Carga de documentos
- Cambios de roles
