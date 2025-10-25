# Guía de Testing - Off-Market Exchange

## Tabla de Contenidos

- [Introducción](#introducción)
- [Configuración del Entorno de Testing](#configuración-del-entorno-de-testing)
- [Tests E2E](#tests-e2e)
- [Tests Unitarios](#tests-unitarios)
- [Testing Manual](#testing-manual)
- [Scripts Útiles](#scripts-útiles)

---

## Introducción

Este proyecto incluye varios tipos de tests:
- **Tests E2E (End-to-End)**: Validan flujos completos del sistema
- **Tests Unitarios**: Validan componentes y funciones individuales
- **Tests de Integración**: Validan interacciones entre servicios

---

## Configuración del Entorno de Testing

### 1. Variables de Entorno

Crear archivo `.env.test` en la raíz del proyecto:

```bash
# URLs de Servicios (usar puertos de test)
AUTH_SERVICE_URL=http://localhost:3101
USER_SERVICE_URL=http://localhost:3102
PROPERTY_SERVICE_URL=http://localhost:3105
DISPATCH_GPS_SERVICE_URL=http://localhost:3104

# Base de Datos de Test
DATABASE_URL=postgresql://postgres:password@localhost:5432/omx_test
REDIS_URL=redis://localhost:6379/1

# JWT
JWT_SECRET=test-jwt-secret-key-change-in-production
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_EXPIRES_IN=7d

# Logs
LOG_LEVEL=debug
```

### 2. Base de Datos de Test

Crear base de datos separada para tests:

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear base de datos de test
CREATE DATABASE omx_test;

# Salir
\q

# Ejecutar migraciones
npm run migrate:test
```

### 3. Instalar Dependencias

```bash
npm install
```

---

## Tests E2E

### Ejecutar Todos los Tests E2E

```bash
npm run test:e2e
```

### Ejecutar Tests Específicos

```bash
# Solo tests de autenticación
npm run test:e2e -- auth-flow.test.js

# Solo tests de agent stats
npm run test:e2e -- agent-stats.test.js

# Solo tests de tours
npm run test:e2e -- tours-flow.test.js
```

### Tests E2E Disponibles

1. **auth-flow.test.js** - Flujo de autenticación completo
   - Registro de usuario
   - Login
   - Verificación de token
   - Refresh token
   - Logout

2. **agent-stats.test.js** - Estadísticas de agentes
   - Obtener stats iniciales
   - Validar estructura de datos
   - Cache de stats
   - Performance

3. **tours-flow.test.js** - Flujo completo de tours
   - Crear tour request
   - Aceptar tour
   - Rechazar tour
   - Completar tour
   - Validar stats actualizadas

4. **agent-registration-flow.test.js** - Registro completo de agente
   - Registro
   - Verificación de email
   - Subir documentos
   - Aprobación por admin
   - Suscripción de pago

### Debugging Tests E2E

```bash
# Modo verbose
npm run test:e2e -- --verbose

# Con logs detallados
LOG_LEVEL=debug npm run test:e2e

# Solo un test específico
npm run test:e2e -- tours-flow.test.js -t "debería crear un tour request"
```

---

## Tests Unitarios

### Ejecutar Tests Unitarios

```bash
# Todos los servicios
npm test

# Servicio específico
cd packages/auth-service && npm test
cd packages/user-service && npm test
cd packages/compliance-service && npm test
```

### Coverage

```bash
npm run test:coverage
```

---

## Testing Manual

### 1. Crear Usuario de Prueba

Script SQL para crear un agente de prueba:

```bash
psql -U postgres -d omx_test -f scripts/create-test-agent.sql
```

Credenciales:
- **Email:** `test-agent@omx.com`
- **Password:** `Test123!`

### 2. Testing de API con cURL

#### Registro

```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "agent@test.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "Agent",
    "phone": "+1234567890",
    "role": "agent"
  }'
```

#### Login

```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "agent@test.com",
    "password": "Test123!"
  }'
```

Guarda el token retornado para los siguientes requests.

#### Obtener Stats del Agente

```bash
TOKEN="tu-token-aqui"
AGENT_ID=1

curl -X GET http://localhost:3002/agents/${AGENT_ID}/stats \
  -H "Authorization: Bearer ${TOKEN}"
```

#### Obtener Tours Activos

```bash
curl -X GET http://localhost:3004/tours/active \
  -H "Authorization: Bearer ${TOKEN}"
```

#### Aceptar Tour

```bash
TOUR_ID=1

curl -X POST http://localhost:3004/tours/${TOUR_ID}/accept \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "estimatedArrivalMinutes": 15
  }'
```

### 3. Testing de App Móvil

#### Iniciar App en Emulador

```bash
cd packages/agent-app

# Android
npm run android

# iOS
npm run ios
```

#### Logs de Debugging

```bash
# Android
adb logcat | grep ReactNativeJS

# iOS
npx react-native log-ios
```

#### Reload de App

- **Android:** Presiona `R` dos veces en el terminal
- **iOS:** `Cmd + R` en el simulador

### 4. Escenarios de Prueba Manual

#### Escenario 1: Registro y Login Completo

1. Abrir app móvil
2. Tap en "Registrarse"
3. Llenar formulario con datos válidos
4. Verificar que redirige a Dashboard
5. Cerrar sesión
6. Login con mismas credenciales
7. Verificar que sesión persiste después de reload

#### Escenario 2: Toggle de Disponibilidad

1. Login como agente
2. En Dashboard, tap en toggle "Disponible"
3. Verificar que cambia a ON
4. Verificar que se inicia tracking de ubicación
5. Cerrar app
6. Volver a abrir app
7. Verificar que disponibilidad se mantiene

#### Escenario 3: Aceptar Tour

1. Login como agente
2. Activar disponibilidad
3. Simular tour request (desde backend o script)
4. Verificar que aparece modal de notificación
5. Tap en "Aceptar"
6. Verificar que tour aparece en lista de "Activos"
7. Verificar que stats se actualizan

---

## Scripts Útiles

### Limpiar Base de Datos de Test

```bash
psql -U postgres -d omx_test -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
npm run migrate:test
```

### Poblar Base de Datos con Datos de Prueba

```bash
# Insertar propiedades de prueba
psql -U postgres -d omx_test -f scripts/insert-sample-properties.sql

# Crear agente de prueba
psql -U postgres -d omx_test -f scripts/create-test-agent.sql
```

### Ver Logs de Servicios

```bash
# Logs de todos los servicios (con docker-compose)
docker-compose logs -f

# Logs de servicio específico
docker-compose logs -f auth-service
docker-compose logs -f user-service
docker-compose logs -f dispatch-gps-service
```

### Reiniciar Servicios

```bash
# Reiniciar todos
docker-compose restart

# Reiniciar servicio específico
docker-compose restart auth-service
```

---

## Troubleshooting

### Tests E2E Fallan por Timeout

**Problema:** Tests fallan con error de timeout.

**Solución:**
1. Verificar que todos los servicios estén corriendo
2. Aumentar timeout en jest.config:
   ```javascript
   testTimeout: 15000 // 15 segundos
   ```

### Base de Datos de Test con Datos Sucios

**Problema:** Tests fallan por datos de tests anteriores.

**Solución:**
```bash
npm run test:db:clean
npm run migrate:test
```

### Puerto Ya en Uso

**Problema:** `Error: listen EADDRINUSE: address already in use :::3001`

**Solución:**
```bash
# Linux/Mac
lsof -ti:3001 | xargs kill -9

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### App Móvil No Conecta a Backend

**Problema:** App muestra "Error de red" en emulador.

**Solución:**
1. Verificar que services estén corriendo
2. En Android emulator, usar `10.0.2.2` en lugar de `localhost`
3. Actualizar `.env`:
   ```
   AUTH_SERVICE_URL=http://10.0.2.2:3001
   ```

---

## Mejores Prácticas

### 1. Aislar Tests

Cada test debería ser independiente y no depender de otros tests.

```javascript
describe('Test Suite', () => {
  beforeEach(async () => {
    // Setup: crear datos necesarios
    await createTestData();
  });

  afterEach(async () => {
    // Cleanup: limpiar datos creados
    await cleanupTestData();
  });

  it('should do something', async () => {
    // Test
  });
});
```

### 2. Usar Timeouts Apropiados

```javascript
it('should complete slow operation', async () => {
  // Operación lenta
}, 30000); // 30 segundos
```

### 3. Validar Respuestas Completas

```javascript
it('should return correct structure', async () => {
  const response = await axios.get('/api/endpoint');
  
  expect(response.status).toBe(200);
  expect(response.data).toHaveProperty('success');
  expect(response.data).toHaveProperty('data');
  expect(response.data.data).toHaveProperty('expectedField');
});
```

### 4. Usar Datos Dinámicos

```javascript
const testUser = {
  email: `test-${Date.now()}@example.com`, // Email único
  password: 'TestPassword123!',
  // ...
};
```

---

## Recursos Adicionales

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Supertest](https://github.com/visionmedia/supertest)
- [React Native Testing](https://reactnative.dev/docs/testing-overview)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)

---

**Última actualización:** 24 de Octubre de 2025

