# Usamos Node 18 ligero
FROM node:18-alpine

# Creamos la carpeta de trabajo dentro del contenedor
WORKDIR /app

# 1. Copiamos los package.json primero (esto optimiza la creación de la imagen)
COPY package*.json ./

# 2. Instalamos las dependencias dentro del contenedor
RUN npm install

# 3. AHORA SÍ: Copiamos absolutamente TODO lo de tu carpeta backend actual 
# (Esto incluirá src/, database/, uploads/, init_db.js, .env.example, etc.)
COPY . .

# Exponemos el puerto de tu API
EXPOSE 3001

# Comando para arrancar el servidor
CMD ["npm", "start"]