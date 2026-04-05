# Portal de Gestión de Energías Renovables

Este proyecto es una plataforma integral para la gestión de proyectos de energía renovable, que incluye módulos de ERP, Balanced Scorecard (BSC), gestión de contenidos y control de acceso basado en roles (RBAC).

## Estructura del Proyecto

- `frontend/`: Aplicación React (Vite/Tailwind CSS).
- `backend/`: Servidor Node.js (Express + PostgreSQL).
- `database/`: Scripts SQL para el esquema y los datos iniciales (seeds).

---

## Requisitos Previos

- **Node.js** (v16 o superior)
- **PostgreSQL** (v12 o superior)
- **npm** (gestor de paquetes)

---

## Configuración y Puesta en Marcha

### 1. Configuración de la Base de Datos

El proyecto utiliza PostgreSQL. Para inicializar la base de datos y cargar los datos de prueba (roles, permisos, usuarios iniciales), sigue estos pasos:

1. Asegúrate de que PostgreSQL esté corriendo en tu máquina.
2. Ve a la carpeta del backend:
   ```bash
   cd backend
   ```
3. Instala las dependencias:
   ```bash
   npm install
   ```
4. Ejecuta el script de inicialización automática:
   ```bash
   node init_db.js
   ```
   *Este script creará la base de datos `renewable_energy_portal_dev`, cargará el esquema y los datos iniciales (seeds).*

---

### 2. Ejecución del Backend

Desde la carpeta `backend/`:

1. Asegúrate de tener el archivo `.env` configurado (puedes copiar el `.env.example`).
2. Inicia el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
   *El servidor correrá en: `http://localhost:3001`*

---

### 3. Ejecución del Frontend

Abre una nueva terminal y ve a la carpeta `frontend/`:

1. Instala las dependencias:
   ```bash
   cd frontend
   ```
2. Inicia la aplicación:
   ```bash
   npm start
   ```
   *La aplicación web se abrirá en: `http://localhost:3000`*

---

## Credenciales de Prueba

Para entrar al sistema por primera vez, utiliza las siguientes credenciales:

- **Email**: `admin@admin.com`
- **Password**: `admin123`

---

## Funcionalidades Principales

- **Gestión de Usuarios (RBAC)**: Administración completa de usuarios y roles (Admin, Manager, Empleado).
- **Módulo de Contenidos**: Creación, edición y borrado de artículos informativos.
- **Módulo ERP**: Gestión de clientes y proyectos solares/eólicos.
- **Balanced Scorecard (BSC)**: Visualización de indicadores clave (KPIs) por perspectivas.
- **Accesibilidad**: Soporte para modo daltónico, escalado de fuentes y navegación por teclado.
