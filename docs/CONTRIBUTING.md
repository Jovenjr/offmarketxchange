# Guía de Contribución
## OffMarketXchange + Agent On Call

Gracias por contribuir al ecosistema OMX. Este documento te guiará en el proceso.

---

## 🎯 Antes de Empezar

### Lectura Obligatoria

1. **[00-INDEX](./00-INDEX.md)** - Índice de toda la documentación
2. **[01-PRD](./01-PRD-Product-Requirements-Document.md)** - Entender el producto
3. **[02-Architecture](./02-Technical-Architecture-Document.md)** - Entender la arquitectura
4. **[09-Quick-Start](./09-Quick-Start-Guide.md)** - Setup de entorno local

---

## 🔀 Flujo de Trabajo Git

### Branching Strategy

```
main (production)
  └─ develop (staging)
      ├─ feature/US-A001-agent-registration
      ├─ feature/US-B004-tour-request
      ├─ bugfix/property-search-crash
      └─ hotfix/critical-security-patch
```

**Convención de Nombres:**
- `feature/US-XXX-descripcion` - Nueva funcionalidad
- `bugfix/descripcion-del-bug` - Bug fix
- `hotfix/descripcion-critica` - Fix crítico para producción
- `refactor/descripcion` - Refactoring sin cambio de funcionalidad
- `docs/descripcion` - Solo documentación

---

### Proceso de Desarrollo

```bash
# 1. Actualizar develop
git checkout develop
git pull origin develop

# 2. Crear feature branch
git checkout -b feature/US-A006-accept-tour

# 3. Hacer commits pequeños y frecuentes
git add .
git commit -m "feat(dispatch): implement tour acceptance logic"

# 4. Push a remoto
git push origin feature/US-A006-accept-tour

# 5. Abrir Pull Request en GitHub
# 6. Esperar code review y aprobación
# 7. Merge a develop (squash commits)
```

---

### Convenciones de Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: Nueva feature
- `fix`: Bug fix
- `docs`: Solo documentación
- `style`: Formatting, missing semicolons, etc.
- `refactor`: Refactoring de código
- `test`: Agregar tests
- `chore`: Mantenimiento (dependencies, build, etc.)

**Scope:**
- `auth` - Auth Service
- `user` - User Service
- `property` - Property Service
- `compliance` - Compliance Service
- `dispatch` - Dispatch-GPS Service
- `notification` - Notification Service
- `payment` - Payment Service
- `ai` - AI Service
- `crm` - CRM Integration Service
- `mobile` - Apps móviles
- `infra` - Infraestructura

**Ejemplos:**
```bash
feat(property): add geospatial search with PostGIS
fix(dispatch): resolve race condition in tour matching
docs(api): update endpoint documentation for /tours
refactor(auth): extract JWT logic to shared module
test(property): add integration tests for search endpoint
```

---

## 📝 Code Style

### JavaScript/TypeScript

**Linter:** ESLint (configuración Airbnb)

```javascript
// ✅ GOOD
async function createProperty(data) {
  const { title, price, location } = data;
  
  const result = await db.query(
    'INSERT INTO properties (title, price, location) VALUES ($1, $2, $3)',
    [title, price, location]
  );
  
  return result.rows[0];
}

// ❌ BAD
async function createProperty(data) {
  var title = data.title; // usar const/let, no var
  const result = await db.query("INSERT INTO properties (title, price, location) VALUES ('" + title + "', " + data.price + ")") // NO concatenar, usar placeholders
  return result.rows[0]
}
```

**Reglas:**
- Usar `const` y `let`, NUNCA `var`
- Usar arrow functions para callbacks
- Siempre usar async/await (no callbacks ni promises encadenadas)
- Usar destructuring cuando sea apropiado
- Funciones puras cuando sea posible
- Máximo 20 líneas por función (idealmente)

---

### Python

**Linter:** Black + Flake8

```python
# ✅ GOOD
async def generate_property_pulse(property_id: int) -> PropertyReport:
    """Generate Property Pulse Report with AI."""
    property_data = await fetch_property_data(property_id)
    comps = await find_comparables(property_data)
    
    report = PropertyReport(
        property_id=property_id,
        estimated_value=calculate_value(comps),
        comps_count=len(comps)
    )
    
    return report

# ❌ BAD
def generatePropertyPulse(propertyId): # usar snake_case, no camelCase
    propertyData = fetchPropertyData(propertyId) # no async/await
    return PropertyReport(property_id=propertyId, estimated_value=0) # no type hints
```

---

### SQL

```sql
-- ✅ GOOD
SELECT 
    p.id,
    p.title,
    p.price,
    ST_Distance(p.location, $1) as distance_meters
FROM properties p
WHERE p.status = 'active'
  AND p.is_active = true
ORDER BY distance_meters ASC
LIMIT $2;

-- ❌ BAD
SELECT * FROM properties WHERE status='active' ORDER BY id -- no SELECT *, usar WHERE específico
```

**Reglas:**
- NUNCA usar `SELECT *` en producción
- Siempre usar prepared statements (placeholders)
- Formatear queries multi-línea
- Usar aliases descriptivos
- Comentar queries complejas

---

## 🧪 Testing

### Requisitos

**Mínimo de Coverage:**
- Unit tests: 80%
- Integration tests: 60%
- E2E tests: Critical paths (flujos principales)

---

### Estructura de Tests

```
services/property-service/
├── src/
│   ├── routes/
│   │   └── properties.js
│   └── utils/
│       └── postgis.js
└── __tests__/
    ├── unit/
    │   ├── routes/
    │   │   └── properties.test.js
    │   └── utils/
    │       └── postgis.test.js
    └── integration/
        └── property-search.test.js
```

---

### Ejemplo de Test

```javascript
// __tests__/unit/utils/postgis.test.js
const { createRadiusSearchQuery, metersToMiles } = require('../../src/utils/postgis');

describe('PostGIS Utils', () => {
  describe('createRadiusSearchQuery', () => {
    it('should generate correct SQL query for radius search', () => {
      const { query, params } = createRadiusSearchQuery(34.0522, -118.2437, 10);
      
      expect(query).toContain('ST_Distance');
      expect(query).toContain('ST_DWithin');
      expect(params[0]).toBe(34.0522); // latitude
      expect(params[1]).toBe(-118.2437); // longitude
      expect(params[2]).toBe(16093.4); // 10 miles in meters
    });
  });
  
  describe('metersToMiles', () => {
    it('should convert meters to miles correctly', () => {
      expect(metersToMiles(1609.34)).toBeCloseTo(1, 2);
      expect(metersToMiles(16093.4)).toBeCloseTo(10, 2);
    });
  });
});
```

---

## 📋 Pull Request Checklist

Antes de abrir PR, asegúrate de:

- [ ] El código compila sin errores
- [ ] Todos los tests pasan (`npm test`)
- [ ] Linter no tiene errores (`npm run lint`)
- [ ] Agregaste tests para nuevo código
- [ ] Actualizaste documentación si cambió API
- [ ] PR description explica QUÉ y POR QUÉ
- [ ] PR está linkado a issue/user story
- [ ] Screenshots/videos si es cambio de UI

---

## 🔍 Code Review Guidelines

### Para el Autor

- Mantén PRs pequeños (<400 líneas)
- Escribe descripción clara del cambio
- Responde a comments en <24 horas
- No hagas push de código comentado
- No hagas commits de console.logs

### Para el Reviewer

- Review en <48 horas
- Da feedback constructivo
- Aprueba solo si harías deploy a producción
- Verifica que tests cubren edge cases
- Verifica seguridad (SQL injection, XSS, etc.)

**Aprobar PR requiere:** 2 aprobaciones (1 de senior obligatorio)

---

## 🔒 Seguridad

### Nunca commitear:

- ❌ Passwords, API keys, tokens
- ❌ Archivos `.env` (solo `.env.example`)
- ❌ Datos de usuarios reales
- ❌ Credenciales de AWS
- ❌ Certificados SSL privados

### Pre-commit Hook

```bash
# .git/hooks/pre-commit
#!/bin/sh

# Verificar que no hay secrets
if git diff --cached | grep -i "api_key\|password\|secret" > /dev/null; then
  echo "❌ Error: Posible secret detectado en commit"
  echo "Por favor remueve antes de commitear"
  exit 1
fi

# Ejecutar linter
npm run lint
if [ $? -ne 0 ]; then
  echo "❌ Linter falló. Fix errores antes de commitear"
  exit 1
fi

exit 0
```

---

## 🐛 Reportar Bugs

### Template de Issue

```markdown
**Describe el bug:**
Una descripción clara y concisa del problema.

**Para reproducir:**
1. Ir a '...'
2. Hacer clic en '...'
3. Ver error

**Comportamiento esperado:**
Lo que debería pasar.

**Screenshots:**
Si aplica, agregar screenshots.

**Entorno:**
- OS: [ej. macOS 13.0]
- Browser/App: [ej. Chrome 118, iOS 16]
- Versión: [ej. 1.0.0]

**Logs:**
```
Pegar logs relevantes aquí
```

**Severidad:**
- [ ] Critical (sistema caído, datos en riesgo)
- [ ] High (feature importante no funciona)
- [ ] Medium (bug molesto pero workaround existe)
- [ ] Low (typo, mejora menor)
```

---

## ✨ Sugerir Features

### Template de Feature Request

```markdown
**Problema a resolver:**
Describe el problema que esta feature resolvería.

**Solución propuesta:**
Describe cómo funcionaría la feature.

**Alternativas consideradas:**
Otras formas de resolver el problema.

**User Story:**
Como [tipo de usuario], quiero [acción], para [beneficio].

**Impacto:**
- [ ] Alto (mayoría de usuarios se benefician)
- [ ] Medio (segmento significativo se beneficia)
- [ ] Bajo (nice to have)

**Esfuerzo estimado:**
- [ ] Pequeño (1-3 días)
- [ ] Mediano (1-2 semanas)
- [ ] Grande (2-4 semanas)
```

---

## 📚 Recursos

### Documentación Técnica
- PostGIS: https://postgis.net/documentation/
- React Native: https://reactnative.dev/docs/getting-started
- Socket.io: https://socket.io/docs/v4/
- Stripe API: https://stripe.com/docs/api

### Estándares de Código
- Airbnb JavaScript Style Guide: https://github.com/airbnb/javascript
- Google TypeScript Style Guide: https://google.github.io/styleguide/tsguide.html

### Herramientas Recomendadas
- **IDE:** VS Code con extensiones ESLint, Prettier
- **API Testing:** Postman, Insomnia
- **DB Client:** pgAdmin, DBeaver
- **Git Client:** GitKraken, SourceTree

---

## 📞 Contacto

**¿Dudas sobre cómo contribuir?**
- Slack: #omx-dev
- Email: dev@offmarketxchange.com
- Office Hours: Martes y Jueves 10AM-11AM PST (Zoom)

---

**¡Gracias por contribuir a OMX! 🚀**

