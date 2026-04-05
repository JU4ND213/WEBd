# Guía de Despliegue en Producción

## Requisitos Previos

- Linux server (Ubuntu 20.04+ recomendado)
- Node.js 18+
- PostgreSQL 14+
- Nginx (para reverse proxy)
- Certbot (para SSL)
- PM2 (para gestión de procesos)

## 1. Preparar el Servidor

### 1.1 Actualizar sistema
```bash
sudo apt update
sudo apt upgrade -y
```

### 1.2 Instalar Node.js
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 1.3 Instalar PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 1.4 Instalar Nginx
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 1.5 Instalar PM2
```bash
sudo npm install -g pm2
```

## 2. Configurar Base de Datos

### 2.1 Crear usuario y BD
```bash
sudo -u postgres psql

postgres=# CREATE USER renewable_user WITH PASSWORD 'StrongPassword123!@#';
postgres=# CREATE DATABASE renewable_energy_prod OWNER renewable_user;
postgres=# ALTER ROLE renewable_user SUPERUSER;
postgres=# \q
```

### 2.2 Ejecutar migraciones
```bash
cd /opt/renewable-portal/backend
npm run migrate
npm run seed
```

## 3. Preparar Aplicación

### 3.1 Clonar repositorio
```bash
mkdir -p /opt/renewable-portal
cd /opt/renewable-portal
git clone <repo-url> .
```

### 3.2 Instalar dependencias Backend
```bash
cd backend
npm install --production
cp .env.production .env
```

Configurar archivo `.env`:
```
NODE_ENV=production
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_USER=renewable_user
DB_PASSWORD=StrongPassword123!@#
DB_NAME=renewable_energy_prod
JWT_SECRET=GenerateStrongRandomString123!@#
CORS_ORIGIN=https://yourdomain.com
```

### 3.3 Instalar dependencias Frontend
```bash
cd ../frontend
npm install --production
npm run build
```

Configurar `.env.production`:
```
REACT_APP_API_URL=https://yourdomain.com/api
```

## 4. Configurar Nginx

### 4.1 Crear archivo de configuración
```bash
sudo nano /etc/nginx/sites-available/renewable-portal
```

```nginx
upstream backend {
    server localhost:3001;
    server localhost:3002;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Certificates
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss 
               application/rss+xml font/truetype font/opentype 
               application/vnd.ms-fontobject image/svg+xml;

    # Frontend
    root /opt/renewable-portal/frontend/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Backend
    location /api/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Static Assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Deny access to hidden files
    location ~ /\. {
        deny all;
    }
}
```

### 4.2 Habilitar sitio
```bash
sudo ln -s /etc/nginx/sites-available/renewable-portal /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 5. Configurar SSL

### 5.1 Generar certificado con Certbot
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certify --nginx -d yourdomain.com -d www.yourdomain.com
sudo certbot renew --dry-run
```

## 6. Configurar PM2

### 6.1 Crear archivo ecosystem.config.js
```bash
cat > /opt/renewable-portal/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'renewable-backend',
      script: './backend/src/server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production'
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_file: './logs/combined.log',
      time_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'uploads'],
      max_memory_restart: '1G',
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
    }
  ],
  deploy: {
    production: {
      user: 'ubuntu',
      host: 'yourdomain.com',
      key: '~/.ssh/id_rsa',
      ref: 'origin/main',
      repo: 'git@github.com:yourrepo/renewable-portal.git',
      path: '/opt/renewable-portal',
      'post-deploy': 'npm install --production && npm run migrate && pm2 restart ecosystem.config.js --env production'
    }
  }
};
EOF
```

### 6.2 Iniciar con PM2
```bash
cd /opt/renewable-portal
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u ubuntu --hp /home/ubuntu
sudo systemctl start pm2-ubuntu
```

### 6.3 Monitoreo
```bash
pm2 monit
pm2 logs
pm2 status
```

## 7. Configuración de Respaldos

### 7.1 Script de backup
```bash
cat > /opt/renewable-portal/backup.sh << 'EOF'
#!/bin/bash

BACKUP_DIR="/opt/renewable-portal/backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Crear directorio si no existe
mkdir -p $BACKUP_DIR

# Backup BD
pg_dump -U renewable_user renewable_energy_prod | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup archivos
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /opt/renewable-portal/backend/uploads

# Limpiar backups antiguos (más de 30 días)
find $BACKUP_DIR -type f -mtime +30 -delete

echo "Backup completado: $DATE"
EOF

chmod +x /opt/renewable-portal/backup.sh
```

### 7.2 Cron job para backups diarios
```bash
sudo crontab -e

# Agregar línea:
0 2 * * * /opt/renewable-portal/backup.sh >> /opt/renewable-portal/backups/cron.log 2>&1
```

## 8. Monitoreo y Logs

### 8.1 Configurar rotación de logs
```bash
sudo cat > /etc/logrotate.d/renewable-portal << 'EOF'
/opt/renewable-portal/logs/* {
    daily
    rotate 14
    compress
    missingok
    notifempty
    create 0640 ubuntu ubuntu
}
EOF
```

### 8.2 Ver logs en tiempo real
```bash
pm2 logs renewable-backend --lines 100 --follow
```

## 9. Seguridad Adicional

### 9.1 Firewall
```bash
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw status
```

### 9.2 Fail2Ban
```bash
sudo apt install -y fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 9.3 Actualización automática de seguridad
```bash
sudo apt install -y unattended-upgrades
sudo systemctl enable unattended-upgrades
sudo systemctl start unattended-upgrades
```

## 10. Verificación Final

### 10.1 Checklist de despliegue
- [ ] Base de datos configurada y accesible
- [ ] Backend ejecutándose con PM2
- [ ] Frontend build completado
- [ ] Nginx configurado correctamente
- [ ] SSL/TLS funcionando
- [ ] Backups automáticos configurados
- [ ] Logs rotando correctamente
- [ ] Firewall habilitado
- [ ] Monitoreo activo

### 10.2 Tests de salud
```bash
# Backend
curl -k https://yourdomain.com/api/health

# Frontend (debería servir index.html)
curl -k https://yourdomain.com/ | head -20
```

## 11. Troubleshooting

### Error: "Connection refused"
```bash
pm2 logs renewable-backend
# Verificar BD está ejecutándose
sudo systemctl status postgresql
```

### Error: "Certificate not valid"
```bash
sudo certbot renew
sudo systemctl restart nginx
```

### Error: "Port already in use"
```bash
lsof -i :3001
kill -9 <PID>
```

### Base de datos no acepta conexiones
```bash
sudo systemctl restart postgresql
```

## 12. Escalado

Para aumentar capacidad:

```bash
# Agregar más instancias de backend
# Editar ecosystem.config.js, aumentar instances

# Usar PostgreSQL replicado
# Configurar replica para lecturas

# Agregar Redis para caché
# Implementar en código

# CDN para archivos estáticos
# Configurar CloudFront o similar
```
