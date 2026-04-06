-- Datos iniciales para roles
INSERT INTO roles (name, description) VALUES
  ('admin', 'Administrador del sistema con acceso total'),
  ('manager', 'Gerente con acceso a gestión de usuarios y contenidos'),
  ('employee', 'Empleado regular con acceso limitado')
ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;

-- Datos iniciales para permisos
INSERT INTO permissions (name, description, module) VALUES
  ('users:view', 'Ver usuarios', 'users'),
  ('users:create', 'Crear usuarios', 'users'),
  ('users:edit', 'Editar usuarios', 'users'),
  ('users:delete', 'Eliminar usuarios', 'users'),
  ('roles:view', 'Ver roles', 'roles'),
  ('roles:create', 'Crear roles', 'roles'),
  ('roles:edit', 'Editar roles', 'roles'),
  ('roles:delete', 'Eliminar roles', 'roles'),
  ('content:view', 'Ver contenidos', 'content'),
  ('content:create', 'Crear contenidos', 'content'),
  ('content:edit', 'Editar contenidos', 'content'),
  ('content:delete', 'Eliminar contenidos', 'content'),
  ('content:publish', 'Publicar contenidos', 'content'),
  ('documents:view', 'Ver documentos', 'documents'),
  ('documents:upload', 'Subir documentos', 'documents'),
  ('documents:download', 'Descargar documentos', 'documents'),
  ('documents:delete', 'Eliminar documentos', 'documents'),
  ('documents:share', 'Compartir documentos', 'documents'),
  ('reports:view', 'Ver reportes', 'reports'),
  ('reports:create', 'Crear reportes', 'reports'),
  ('reports:export', 'Exportar reportes', 'reports'),
  ('system:config', 'Configuración del sistema', 'system'),
  ('system:audit', 'Ver auditoría', 'system')
ON CONFLICT (name) DO NOTHING;

-- Asignar permisos a rol Admin (todos los permisos)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions
ON CONFLICT DO NOTHING;

-- Asignar permisos a rol Manager
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions 
WHERE name IN (
  'users:view', 'users:create', 'users:edit',
  'roles:view',
  'content:view', 'content:create', 'content:edit', 'content:publish',
  'documents:view', 'documents:upload', 'documents:download', 'documents:share',
  'reports:view'
)
ON CONFLICT DO NOTHING;

-- Asignar permisos a rol Employee
INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions 
WHERE name IN (
  'content:view',
  'documents:view', 'documents:download',
  'reports:view'
)
ON CONFLICT DO NOTHING;

-- Datos iniciales de Perspectivas BSC
INSERT INTO perspectives (name, description, order_index) VALUES
  ('Financiera', 'Mide y evalúa los resultados financieros y económicos.', 1),
  ('Cliente', 'Enfoque en la satisfacción y retención de clientes.', 2),
  ('Procesos internos', 'Eficiencia y calidad de los procesos críticos.', 3),
  ('Aprendizaje', 'Capacitación, cultura y uso de tecnología.', 4)
ON CONFLICT (name) DO NOTHING;