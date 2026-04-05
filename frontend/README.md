# Frontend - Portal Empresarial

## Descripción
Interfaz de usuario moderna desarrollada con React para el portal empresarial.

## Tecnologías
- **Framework:** React 18
- **Enrutamiento:** React Router v6
- **Estado global:** Zustand
- **Estilos:** Tailwind CSS
- **HTTP:** Axios
- **Iconos:** React Icons
- **Notificaciones:** React Hot Toast

## Instalación

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
```

Editar `.env`:
```
REACT_APP_API_URL=http://localhost:3001/api
```

## Scripts disponibles

```bash
# Desarrollo
npm start           # Inicia servidor de desarrollo en puerto 3000

# Build
npm run build       # Crea versión optimizada para producción

# Testing
npm test            # Ejecuta suite de pruebas
npm run test:watch  # Modo watch

# Linting
npm run lint        # Verifica código (requiere ESLint)
```

## Estructura de carpetas

```
frontend/
├── src/
│   ├── components/       # Componentes reutilizables
│   │   ├── Navbar.jsx
│   │   ├── Sidebar.jsx
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   └── ...
│   ├── pages/            # Páginas principales (rutas)
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── UsersPage.jsx
│   │   ├── DocumentsPage.jsx
│   │   └── ...
│   ├── services/         # Servicios HTTP
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── userService.js
│   │   └── ...
│   ├── hooks/            # Custom Hooks
│   │   ├── useAuth.js
│   │   ├── useDocument.js
│   │   └── ...
│   ├── context/          # Context API (si aplica)
│   ├── store/            # Estado global (Zustand)
│   │   └── authStore.js
│   ├── styles/           # Estilos globales
│   │   └── index.css
│   ├── config/           # Configuración
│   │   └── api.js
│   ├── assets/           # Imágenes, logos
│   ├── App.jsx           # Componente raíz
│   ├── index.jsx         # Punto de entrada
│   └── index.css
├── public/
│   └── index.html
├── package.json
├── .env
└── README.md
```

## Características principales

### Autenticación
- Login con email/password
- Registro de nuevos usuarios
- Gestión de sesiones con JWT
- Logout seguro
- Recuperación de contraseña (próxima)

### Dashboard
- Panel principal con estadísticas
- Acceso rápido a funcionalidades
- Información del usuario
- Estado del sistema

### Gestión de Usuarios (Admin/Manager)
- Listado de usuarios con búsqueda
- Crear nuevo usuario
- Editar información de usuario
- Cambiar contraseña
- Asignar roles
- Eliminar usuario

### Gestión de Contenidos (Admin/Manager)
- Crear noticias y comunicados
- Editar contenidos
- Publicar/Despublicar
- Buscar y filtrar
- Eliminar contenidos
- Vista previa

### Gestión de Documentos
- Subir documentos
- Organizar en carpetas
- Compartir con usuarios/roles
- Descargar archivos
- Ver historial de descargas
- Eliminar documentos

### Responsive Design
- Compatible con móvil, tablet y desktop
- Interfaz adaptable
- Menú móvil colapsable
- Optimizado para todos los tamaños

## Componentes principales

### Navbar
Navegación superior con:
- Logo de aplicación
- Menú de usuario
- Botón de logout

### Sidebar
Menú lateral con:
- Dashboard
- Gestión de usuarios
- Gestión de contenidos
- Documentos
- Reportes
- Configuración (admin)

### Protección de rutas
```jsx
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>
```

## Estado global (Zustand)

### authStore
```javascript
import useAuthStore from './store/authStore';

const { user, token, login, logout, isLoading } = useAuthStore();
```

## Integración con API

### Axios
```javascript
import apiClient from './config/api';

// Peticiones
apiClient.get('/users')
apiClient.post('/auth/login', data)
apiClient.put('/users/1', data)
```

### Autenticación automática
El token JWT se envía automáticamente en el header `Authorization`.

## Estilos

### Tailwind CSS
Clases de utilidad para estilos rápidos:
```jsx
<div className="bg-green-700 text-white p-4 rounded-lg">
```

### Temas personalizados
```javascript
// tailwind.config.js
theme: {
  extend: {
    colors: {
      green: { ... }
    }
  }
}
```

## Desarrollo

### Hot reload
Los cambios se reflejan automáticamente en el navegador.

### DevTools
Instalar extensión React DevTools para Chrome.

### Testing
```bash
# Tests unitarios
npm test

# Tests de componentes
npm test -- --testPathPattern=components
```

## Build para producción

```bash
npm run build
```

Genera carpeta `build/` optimizada para deploy:
- Minificado
- CSS inline
- Assets optimizados
- Tamaño reducido

## Performance

- Code splitting por rutas
- Lazy loading de componentes
- Caché de respuestas HTTP
- Compresión GZIP
- Optimización de imágenes

## Accesibilidad

- ARIA labels
- Navegación por teclado
- Contrast suficiente
- Estructura semántica
- Mobile-friendly

## Seguridad

- Token almacenado en localStorage (mejorable con httpOnly cookies)
- HTTPS en producción obligatorio
- Validación de entrada en frontend
- CORS configurado
- Headers de seguridad

## Troubleshooting

### Error: "Port 3000 already in use"
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

### Error: "API not reachable"
Verificar que backend está corriendo en puerto 3001 y CORS está configurado.

### Error: "Token expired"
Hacer logout y login nuevamente.

### Componentes no renderizando
Verificar consola del navegador (F12) para errores.

## Mejoras futuras

- [ ] Progressive Web App (PWA)
- [ ] Offline mode
- [ ] Notificaciones en tiempo real (WebSocket)
- [ ] Temas claro/oscuro
- [ ] Internacionalización (i18n)
- [ ] Testing e2e con Cypress
- [ ] Storybook para componentes
- [ ] Analítica

## Documentación adicional

- Ver [ARCHITECTURE.md](../docs/ARCHITECTURE.md) para arquitectura
- Ver [API.md](../docs/API.md) para endpoints disponibles
- Ver [DEPLOYMENT.md](../docs/DEPLOYMENT.md) para deploy
