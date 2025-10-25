# Guía de Inicio Rápido
## OffMarketXchange + Agent On Call

**Tiempo estimado:** 30 minutos  
**Nivel:** Principiante

---

## 🚀 Objetivo

Al final de esta guía, tendrás:
- ✅ Entorno de desarrollo local funcionando
- ✅ Todos los microservicios corriendo
- ✅ Base de datos inicializada con PostGIS
- ✅ Capacidad de hacer requests a la API

---

## 📋 Prerrequisitos

Antes de empezar, asegúrate de tener instalado:

```bash
# Node.js 18+
node --version
# Esperado: v18.0.0 o superior

# Docker y Docker Compose
docker --version
# Esperado: Docker version 24.0.0+

docker-compose --version
# Esperado: Docker Compose version 2.20.0+

# Git
git --version
```

Si no tienes alguno instalado:
- **Node.js:** https://nodejs.org/
- **Docker Desktop:** https://www.docker.com/products/docker-desktop/
- **Git:** https://git-scm.com/

---

## 🔧 Paso 1: Clonar el Repositorio

```bash
# Clonar el repositorio
git clone https://github.com/omx/off-market-exchange.git

# Entrar al directorio
cd off-market-exchange

# Ver estructura
ls -la
```

**Deberías ver:**
```
├── docs/                # Esta documentación
├── services/            # Microservicios
├── scripts/             # Scripts de utilidad
├── docker-compose.yml   # Configuración de Docker
├── .env.example         # Variables de entorno de ejemplo
└── README.md
```

---

## ⚙️ Paso 2: Configurar Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Abrir en editor (VS Code, Nano, etc.)
code .env  # o nano .env
```

**Configuración Mínima para Desarrollo Local:**

```bash
# .env
NODE_ENV=development
LOG_LEVEL=debug

# JWT Secret (generar uno único)
JWT_SECRET=tu-super-secret-unico-aqui-cambiar-esto

# Base de datos (dejar como está para Docker)
DATABASE_URL=postgresql://postgres:password@localhost:5432/omx_platform

# Redis
REDIS_URL=redis://localhost:6379

# MongoDB
MONGODB_URL=mongodb://admin:password@localhost:27017/omx_audit

# API Keys (opcional para desarrollo inicial)
# SENDGRID_API_KEY=tu-clave-aqui
# TWILIO_ACCOUNT_SID=tu-sid-aqui
# STRIPE_SECRET_KEY=sk_test_tu-clave-aqui
```

**💡 Tip:** Para desarrollo inicial, puedes dejar comentadas las API keys de terceros. El sistema funcionará sin ellas (las notificaciones solo se loggearán).

---

## 🐳 Paso 3: Iniciar los Servicios

```bash
# Opción 1: Iniciar todos los servicios (recomendado para primera vez)
docker-compose up --build

# Opción 2: Iniciar en background (más limpio)
docker-compose up -d --build

# Ver los logs
docker-compose logs -f
```

**Esto iniciará:**
- ✅ PostgreSQL 15 con PostGIS (puerto 5432)
- ✅ Redis 7 (puerto 6379)
- ✅ MongoDB 6 (puerto 27017)
- ✅ API Gateway (puerto 3000)
- ✅ Auth Service (puerto 3001)
- ✅ User Service (puerto 3002)
- ✅ Property Service (puerto 3003)
- ✅ Compliance Service (puerto 3004)
- ✅ Dispatch-GPS Service (puerto 3005)
- ✅ Notification Service (puerto 3006)
- ✅ AI Service (puerto 3007)
- ✅ CRM Integration Service (puerto 3008)
- ✅ Payment Service (puerto 3009)

**Tiempo de inicio:** ~2-3 minutos

---

## ✅ Paso 4: Verificar que Todo Funciona

Abre tu navegador o usa `curl` para verificar los health checks:

```bash
# Health check de cada servicio
curl http://localhost:3001/health  # Auth Service
curl http://localhost:3002/health  # User Service
curl http://localhost:3003/health  # Property Service
curl http://localhost:3004/health  # Compliance Service
curl http://localhost:3005/health  # Dispatch-GPS Service
curl http://localhost:3006/health  # Notification Service
curl http://localhost:3007/health  # AI Service
curl http://localhost:3008/health  # CRM Integration Service
curl http://localhost:3009/health  # Payment Service
```

**Respuesta esperada (para cada uno):**
```json
{
  "service": "property-service",
  "status": "healthy",
  "timestamp": "2025-10-23T14:00:00.000Z",
  "uptime": 45.2,
  "version": "1.0.0",
  "checks": {
    "database": "healthy",
    "redis": "healthy"
  }
}
```

✅ Si ves `"status": "healthy"` en todos, ¡todo está funcionando!

---

## 🧪 Paso 5: Probar la API

### 5.1 Registrar un Usuario

```bash
# Registrar agente
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+1234567890",
    "role": "agent"
  }'
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": "uuid-123",
      "email": "john.doe@example.com",
      "role": "agent"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**💾 Guarda el token**, lo necesitarás para las siguientes requests.

---

### 5.2 Login

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "password": "SecurePass123!"
  }'
```

---

### 5.3 Crear una Propiedad

```bash
# Reemplaza YOUR_TOKEN con el token del registro
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3003/properties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Beautiful 3BR Home in Beverly Hills",
    "description": "Stunning property with mountain views and modern amenities",
    "propertyType": "single_family",
    "price": 1250000,
    "location": {
      "address": "123 Sunset Blvd",
      "city": "Beverly Hills",
      "state": "CA",
      "zipCode": "90210",
      "coordinates": {
        "latitude": 34.0736,
        "longitude": -118.4004
      }
    },
    "bedrooms": 3,
    "bathrooms": 2.5,
    "sqft": 2100,
    "features": ["pool", "garage", "renovated"]
  }'
```

---

### 5.4 Buscar Propiedades Cerca

```bash
curl "http://localhost:3003/search?lat=34.0522&lon=-118.2437&radius=10&limit=10"
```

**Respuesta esperada:**
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "id": 1,
        "title": "Beautiful 3BR Home in Beverly Hills",
        "price": 1250000,
        "distanceMiles": 2.5,
        ...
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1
    }
  }
}
```

---

## 🎨 Paso 6: Explorar con Herramientas Gráficas

### Postman Collection

Importa la colección de Postman para probar todas las APIs fácilmente:

```bash
# Descargar colección
curl -o OMX-API.postman_collection.json \
  https://raw.githubusercontent.com/omx/off-market-exchange/main/docs/postman/OMX-API.postman_collection.json

# Importar en Postman: File → Import → OMX-API.postman_collection.json
```

### pgAdmin (para ver la base de datos)

```bash
# Iniciar pgAdmin con Docker
docker run -p 5050:80 \
  -e "PGADMIN_DEFAULT_EMAIL=admin@omx.com" \
  -e "PGADMIN_DEFAULT_PASSWORD=admin" \
  dpage/pgadmin4

# Abrir en navegador: http://localhost:5050
# Conectar a PostgreSQL:
#   Host: host.docker.internal (Mac/Windows) o 172.17.0.1 (Linux)
#   Port: 5432
#   Username: postgres
#   Password: password
```

### Redis Commander (para ver cache)

```bash
docker run -p 8081:8081 \
  -e REDIS_HOSTS=local:host.docker.internal:6379 \
  rediscommander/redis-commander

# Abrir: http://localhost:8081
```

---

## 🐛 Troubleshooting

### Problema: "Cannot connect to Docker daemon"

**Solución:**
```bash
# Asegúrate de que Docker Desktop está corriendo
# Windows/Mac: Abrir Docker Desktop
# Linux: sudo systemctl start docker
```

---

### Problema: Puerto ya en uso

**Error:** `Error: bind: address already in use`

**Solución:**
```bash
# Ver qué está usando el puerto
# Mac/Linux:
lsof -i :3001

# Windows:
netstat -ano | findstr :3001

# Matar el proceso o cambiar puerto en docker-compose.yml
```

---

### Problema: Servicios no pasan health check

**Diagnóstico:**
```bash
# Ver logs del servicio
docker-compose logs property-service

# Ver logs en tiempo real
docker-compose logs -f property-service
```

**Causas comunes:**
- Base de datos no está lista (espera 10-20 segundos más)
- Variables de entorno incorrectas (.env)
- Puerto en uso

---

### Problema: No puedo conectar a PostgreSQL

**Solución:**
```bash
# Verificar que PostgreSQL está corriendo
docker-compose ps postgres

# Ver logs
docker-compose logs postgres

# Conectar manualmente para probar
docker exec -it off-market-exchange_postgres_1 psql -U postgres -d omx_platform

# Dentro de psql:
\l  # listar bases de datos
\c omx_properties  # conectar a base de datos
\dt  # listar tablas
SELECT PostGIS_version();  # verificar PostGIS
```

---

## 🎉 ¡Éxito!

Si llegaste aquí, tienes el ecosistema OMX corriendo localmente. 

### Próximos pasos:

1. **Explorar el código:**
   ```bash
   code .  # Abrir en VS Code
   ```

2. **Leer la documentación técnica:**
   - [02-Technical-Architecture](./02-Technical-Architecture-Document.md)
   - [03-Database-Schema](./03-Database-Schema-Documentation.md)

3. **Ver user stories:**
   - [05-User-Stories](./05-User-Stories-and-Use-Cases.md)

4. **Empezar a desarrollar:**
   - Elige un microservicio
   - Lee su documentación
   - Implementa features siguiendo user stories

---

## 📚 Recursos Adicionales

- **Documentación de PostGIS:** https://postgis.net/documentation/
- **React Native Docs:** https://reactnative.dev/
- **Stripe API Docs:** https://stripe.com/docs/api
- **Socket.io Docs:** https://socket.io/docs/v4/

---

## 💬 Soporte

**¿Tienes preguntas?**
- Abre un issue en GitHub
- Pregunta en el canal de Slack #omx-dev
- Revisa los FAQs en la wiki

---

**¡Happy Coding! 🎉**

