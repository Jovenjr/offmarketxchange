# Seguridad y Cumplimiento Legal
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Clasificación:** CONFIDENCIAL

---

## 1. Marco de Seguridad

### 1.1 Principios de Seguridad

1. **Defense in Depth:** Múltiples capas de seguridad
2. **Least Privilege:** Usuarios y servicios tienen mínimos permisos necesarios
3. **Zero Trust:** Nunca confiar, siempre verificar
4. **Secure by Default:** Configuración segura por defecto
5. **Privacy by Design:** Privacidad incorporada desde el diseño

### 1.2 Clasificación de Datos

| Nivel | Tipo de Datos | Ejemplos | Protección Requerida |
|-------|---------------|----------|---------------------|
| **Crítico** | Datos financieros, credenciales | Tarjetas de crédito, passwords | Encriptación AES-256, Tokenización, PCI-DSS |
| **Confidencial** | PII (Información Personal) | SSN, licencias, documentos ID | Encriptación AES-256, Control de acceso estricto |
| **Restringido** | Datos de usuarios, propiedades | Emails, teléfonos, direcciones | Encriptación en tránsito (TLS), HTTPS |
| **Público** | Listados de propiedades activas | Fotos, descripciones | Protección básica, rate limiting |

---

## 2. Autenticación y Autorización

### 2.1 Autenticación (AuthN)

**Método:** JSON Web Tokens (JWT)

**Configuración:**
```javascript
{
  algorithm: 'HS256',
  secret: process.env.JWT_SECRET, // 256-bit key
  expiresIn: '24h',
  issuer: 'offmarketxchange.com',
  audience: 'omx-api'
}
```

**Tokens:**
- **Access Token:** 24 horas de vida, usado para requests API
- **Refresh Token:** 30 días, almacenado en base de datos, revocable

**Rotación de Secrets:**
- JWT secret rotado cada 90 días
- Proceso blue-green para evitar interrupciones
- Notificación 7 días antes de rotación

---

### 2.2 Gestión de Contraseñas

**Requisitos:**
- Mínimo 8 caracteres
- Al menos 1 mayúscula
- Al menos 1 número
- Al menos 1 símbolo especial
- NO en lista de contraseñas comunes (top 10,000)

**Hashing:**
```javascript
const bcrypt = require('bcryptjs');
const saltRounds = 12;

const hashedPassword = await bcrypt.hash(password, saltRounds);
```

**Políticas:**
- Máximo 5 intentos de login fallidos → bloqueo temporal (15 minutos)
- Forzar cambio de contraseña cada 90 días (solo para admins)
- NO almacenar contraseñas en logs
- Reset de contraseña vía token de un solo uso (expiración 1 hora)

---

### 2.3 Autorización (AuthZ)

**Modelo:** Role-Based Access Control (RBAC)

**Roles:**
- `buyer` - Comprador
- `agent` - Agente de bienes raíces
- `broker` - Broker of Record
- `admin` - Administrador del sistema
- `system` - Servicios internos (AI, CRM)

**Matriz de Permisos:**

| Recurso | Buyer | Agent | Broker | Admin | System |
|---------|-------|-------|--------|-------|--------|
| Crear propiedad | ✗ | ✓ | ✓ | ✓ | ✗ |
| Solicitar tour | ✓ | ✗ | ✗ | ✓ | ✗ |
| Aceptar tour | ✗ | ✓ | ✗ | ✗ | ✗ |
| Verificar agente | ✗ | ✗ | ✓ | ✓ | ✗ |
| Ver logs de auditoría | ✗ | ✗ | ✓ | ✓ | ✗ |
| Gestionar licencias | ✗ | ✗ | ✓ | ✓ | ✗ |
| Generar reportes IA | ✗ | ✗ | ✗ | ✗ | ✓ |

**Implementación:**
```javascript
function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}

// Uso
app.post('/admin/agents/:id/approve', 
  authenticateToken, 
  authorizeRole('admin', 'broker'), 
  approveAgentHandler
);
```

---

## 3. Encriptación

### 3.1 Datos en Tránsito

**Protocolo:** TLS 1.3

**Configuración:**
- Certificados SSL/TLS de Let's Encrypt (renovación automática)
- HSTS (HTTP Strict Transport Security) habilitado
- Redirect automático HTTP → HTTPS
- Perfect Forward Secrecy (PFS)

**Cipher Suites Permitidos:**
```
TLS_AES_256_GCM_SHA384
TLS_CHACHA20_POLY1305_SHA256
TLS_AES_128_GCM_SHA256
```

---

### 3.2 Datos en Reposo

**Método:** AES-256-CBC

**Datos Encriptados:**
- Contraseñas (bcrypt)
- Números de licencia de agentes
- Credenciales de CRM
- Documentos subidos (licencias, IDs)
- Datos de tarjetas (tokenizados por Stripe, NO almacenados)

**Implementación:**
```javascript
const crypto = require('crypto');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // 32 bytes
const IV_LENGTH = 16;

function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', 
    Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  const parts = text.split(':');
  const iv = Buffer.from(parts.shift(), 'hex');
  const encrypted = Buffer.from(parts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', 
    Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

**Gestión de Claves:**
- Claves almacenadas en AWS Secrets Manager
- Rotación automática cada 90 días
- Claves nunca en código fuente ni logs
- Acceso auditado

---

### 3.3 Tokenización de Pagos (PCI-DSS)

**Proveedor:** Stripe

**Flujo:**
1. Frontend captura datos de tarjeta
2. Frontend envía directamente a Stripe (NUNCA toca backend de OMX)
3. Stripe retorna `payment_method_id` (token)
4. Backend OMX solo almacena token, NO datos de tarjeta
5. Transacciones se procesan con token

**Datos Almacenados:**
```javascript
{
  userId: "uuid-123",
  stripeCustomerId: "cus_abc123",
  stripePaymentMethodId: "pm_xyz789",
  cardBrand: "visa",
  cardLast4: "4242", // solo últimos 4 dígitos
  cardExpMonth: 12,
  cardExpYear: 2026
}
```

**Cumplimiento PCI-DSS:**
- Nivel: SAQ A (alcance mínimo)
- Stripe es PCI Level 1 compliant
- OMX NO procesa, almacena ni transmite datos de tarjetas

---

## 4. Protección contra Amenazas

### 4.1 Rate Limiting

**Configuración:**
```javascript
const rateLimit = require('express-rate-limit');

// API pública
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests
  message: 'Too many requests from this IP'
});

// API autenticada
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // 1000 requests
  keyGenerator: (req) => req.user.userId
});

// Login (protección contra brute force)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // máximo 5 intentos
  skipSuccessfulRequests: true
});
```

---

### 4.2 Prevención de SQL Injection

**Método:** Prepared Statements / Parametrized Queries

**❌ NUNCA hacer:**
```javascript
// VULNERABLE
const query = `SELECT * FROM users WHERE email = '${email}'`;
```

**✅ SIEMPRE hacer:**
```javascript
// SEGURO
const query = 'SELECT * FROM users WHERE email = $1';
const result = await db.query(query, [email]);
```

**ORM/Query Builder:**
- Usar `pg` con placeholders (`$1`, `$2`)
- Evitar construcción dinámica de queries
- Validar inputs con Joi ANTES de queries

---

### 4.3 Prevención de XSS (Cross-Site Scripting)

**Medidas:**
1. **Content Security Policy (CSP):**
```javascript
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'self'"],
    imgSrc: ["'self'", "https://cdn.omx.com"],
    connectSrc: ["'self'", "https://api.omx.com"]
  }
}));
```

2. **Sanitización de Inputs:**
```javascript
const xss = require('xss');

function sanitizeInput(input) {
  return xss(input, {
    whiteList: {}, // no HTML permitido
    stripIgnoreTag: true
  });
}
```

3. **Escape de Outputs:**
- React/Vue escapa automáticamente
- Para HTML templates: usar librerías de escape
- NUNCA usar `dangerouslySetInnerHTML` sin sanitizar

---

### 4.4 Prevención de CSRF (Cross-Site Request Forgery)

**Método:** CSRF Tokens (para web), SameSite Cookies

**Configuración:**
```javascript
const csrf = require('csurf');
const csrfProtection = csrf({ cookie: true });

app.use(cookieParser());

app.get('/form', csrfProtection, (req, res) => {
  res.render('form', { csrfToken: req.csrfToken() });
});

app.post('/submit', csrfProtection, (req, res) => {
  // procesar
});
```

**SameSite Cookies:**
```javascript
res.cookie('session', token, {
  httpOnly: true,
  secure: true, // solo HTTPS
  sameSite: 'strict'
});
```

---

### 4.5 Prevención de DDoS

**Estrategias:**

1. **Cloudflare DDoS Protection:**
   - Layer 3/4 protection
   - Rate limiting por IP
   - Challenge para bots sospechosos

2. **AWS WAF (Web Application Firewall):**
   - Reglas personalizadas
   - Bloqueo de IPs maliciosas
   - Protección contra OWASP Top 10

3. **Application-Level:**
   - Rate limiting (ver sección 4.1)
   - Connection limits en load balancer
   - Request size limits (max 10MB)

---

## 5. Seguridad de Infraestructura

### 5.1 Segmentación de Red

**VPC (Virtual Private Cloud):**

```
Public Subnet (Internet-facing):
├── API Gateway
├── Load Balancer
└── Bastion Host

Private Subnet 1 (App Layer):
├── Microservicios (Node.js, Python)
└── No acceso directo desde internet

Private Subnet 2 (Data Layer):
├── PostgreSQL
├── Redis
├── MongoDB
└── Solo accesible desde app layer
```

**Security Groups:**
- API Gateway: permite 443 (HTTPS) desde 0.0.0.0/0
- Microservicios: permite 3000-3009 solo desde API Gateway
- PostgreSQL: permite 5432 solo desde microservicios
- No SSH directo a servidores (solo via bastion host)

---

### 5.2 Gestión de Secrets

**Método:** AWS Secrets Manager

**Secrets Almacenados:**
- JWT secret
- Database passwords
- Encryption keys
- API keys (SendGrid, Twilio, Stripe)
- OAuth credentials

**Rotación Automática:**
```javascript
// Ejemplo: rotar DB password cada 30 días
const secretsManager = new AWS.SecretsManager();

async function rotateSecret(secretName) {
  const newPassword = generateSecurePassword(32);
  
  // 1. Actualizar password en base de datos
  await updateDatabasePassword(newPassword);
  
  // 2. Actualizar secret en Secrets Manager
  await secretsManager.updateSecret({
    SecretId: secretName,
    SecretString: JSON.stringify({ password: newPassword })
  }).promise();
  
  // 3. Reiniciar servicios para recargar secret
  await restartServices();
}
```

**Acceso a Secrets:**
- IAM roles con least privilege
- Auditoría de acceso (CloudTrail)
- Alertas en caso de acceso inusual

---

### 5.3 Logging y Monitoreo de Seguridad

**Logs de Seguridad:**

```javascript
// Ejemplo de log de evento de seguridad
logger.security('Login attempt', {
  userId: userId || 'unknown',
  ip: req.ip,
  userAgent: req.headers['user-agent'],
  success: false,
  reason: 'invalid_password',
  timestamp: new Date().toISOString()
});
```

**Eventos Monitoreados:**
- Intentos de login fallidos (> 3 en 5 minutos → alerta)
- Cambios en roles de usuarios
- Acceso a datos sensibles
- Llamadas API con errores 403 (Forbidden)
- Cambios en configuración de seguridad
- Subida/modificación de documentos de licencias

**Alertas:**
- Slack: eventos de severidad media
- PagerDuty: eventos críticos (ej. brecha de seguridad detectada)
- Email: reportes semanales de seguridad

---

## 6. Cumplimiento Legal

### 6.1 GDPR (General Data Protection Regulation)

**Aplicabilidad:** Si tenemos usuarios en la Unión Europea

**Derechos de los Usuarios:**
1. **Derecho de Acceso:** Exportar todos sus datos
2. **Derecho de Rectificación:** Corregir datos inexactos
3. **Derecho al Olvido:** Eliminar todos sus datos
4. **Derecho a la Portabilidad:** Exportar en formato estructurado (JSON)

**Implementación:**

```javascript
// GET /users/export-data
async function exportUserData(userId) {
  const data = {
    profile: await getUserProfile(userId),
    properties: await getUserProperties(userId),
    tours: await getUserTours(userId),
    messages: await getUserMessages(userId),
    payments: await getUserPayments(userId)
  };
  
  return {
    format: 'application/json',
    filename: `omx-user-data-${userId}.json`,
    data: JSON.stringify(data, null, 2)
  };
}

// DELETE /users/delete-account
async function deleteUserAccount(userId) {
  // 1. Anonimizar datos en tours (NO eliminar historial)
  await anonymizeTourData(userId);
  
  // 2. Eliminar datos personales
  await deleteUserProfile(userId);
  await deleteUserDocuments(userId);
  
  // 3. Cancelar suscripciones
  await cancelSubscriptions(userId);
  
  // 4. Marcar cuenta como eliminada (soft delete)
  await markUserAsDeleted(userId);
  
  // 5. Log de auditoría
  await auditLog('user_deleted', { userId, timestamp: new Date() });
}
```

**Consentimiento:**
- Checkbox explícito en registro
- Texto claro: "Acepto que OMX procese mis datos personales..."
- Link a Privacy Policy
- Opt-in para marketing (NO pre-checked)

---

### 6.2 CCPA (California Consumer Privacy Act)

**Aplicabilidad:** Usuarios en California, USA

**Derechos Adicionales:**
- Saber qué datos se recopilan
- Saber si se venden datos (OMX NO vende datos)
- Optar por NO vender datos (N/A para OMX)
- Igualdad de servicio (no discriminar a quienes ejercen derechos)

**Banner de Consentimiento:**
```html
<div class="ccpa-banner">
  <p>Recopilamos datos personales para mejorar tu experiencia. 
  <a href="/privacy">Privacy Policy</a> | 
  <a href="/data-request">Solicitar mis datos</a></p>
  <button>Aceptar</button>
</div>
```

---

### 6.3 RESPA (Real Estate Settlement Procedures Act)

**Aplicabilidad:** Transacciones inmobiliarias en USA

**Requisitos:**
1. **Divulgación de Comisiones:**
   - Transparencia sobre comisiones de referencia (lenders, inspectores)
   - Disclosure en UI cuando se refiere a partner

2. **Prohibición de Kickbacks:**
   - NO pagos por referencia de clientes entre agentes y proveedores SIN valor agregado
   - Solo comisiones legítimas por servicios prestados

**Implementación:**
```javascript
// Al referir a lender
app.post('/tours/:id/request-preapproval', async (req, res) => {
  // Mostrar disclosure
  const disclosure = {
    message: "OMX recibe una comisión de referencia del prestamista. " +
             "Esto no afecta tu tasa de interés ni cierra tu acceso a otros prestamistas.",
    lenderName: "Partner Lending Corp",
    estimatedReferralFee: "1% del monto del préstamo"
  };
  
  // Guardar consentimiento del usuario
  await saveConsent(req.user.userId, 'lender_referral', disclosure);
  
  // Proceder con referencia
  await referToLender(req.params.id);
});
```

---

### 6.4 Licencias de Bienes Raíces (Real Estate Licenses)

**Sistema de Licencia Maestra:**

**Requisitos:**
1. OMX debe obtener licencia de correduría (Brokerage License) en cada estado donde opera
2. Cada licencia debe tener un "Broker of Record" designado
3. Licencias deben renovarse según cronograma de cada estado

**Estados Prioritarios (Fase 1):**
- California (BRE)
- Texas (TREC)
- Florida (DBPR)
- New York (DOS)
- Arizona (ADRE)

**Gestión en Sistema:**
```javascript
// Verificación antes de asignar tour
async function canAgentOperate(agentId, propertyState) {
  // 1. Verificar que agente esté verificado
  const agent = await getAgent(agentId);
  if (agent.verificationStatus !== 'verified') {
    return false;
  }
  
  // 2. Verificar que OMX tenga licencia activa en ese estado
  const license = await getBrokerLicense(propertyState);
  if (!license || license.status !== 'active') {
    return false;
  }
  
  // 3. Verificar que licencia no esté vencida
  if (new Date(license.expiryDate) < new Date()) {
    return false;
  }
  
  // 4. Verificar suscripción del agente
  const subscription = await getSubscription(agentId);
  if (subscription.status !== 'active') {
    return false;
  }
  
  return true;
}
```

---

### 6.5 Anti-Money Laundering (AML)

**Requisitos:**
- Identificación de clientes (KYC)
- Monitoreo de transacciones sospechosas
- Reportes a FinCEN si se detectan patrones inusuales

**Implementación:**
```javascript
// Ejemplo: detectar patrones sospechosos
async function monitorTransaction(transaction) {
  const flags = [];
  
  // Flag 1: Múltiples suscripciones desde misma tarjeta
  const sameCardCount = await countSubscriptionsWithCard(transaction.cardFingerprint);
  if (sameCardCount > 5) {
    flags.push('multiple_subscriptions_same_card');
  }
  
  // Flag 2: Cambios frecuentes de tarjeta
  const cardChanges = await countCardChanges(transaction.userId, 30); // últimos 30 días
  if (cardChanges > 3) {
    flags.push('frequent_card_changes');
  }
  
  // Flag 3: IP de país de alto riesgo
  const highRiskCountries = ['XX', 'YY', 'ZZ'];
  if (highRiskCountries.includes(transaction.countryCode)) {
    flags.push('high_risk_country');
  }
  
  if (flags.length > 0) {
    await createComplianceAlert({
      userId: transaction.userId,
      type: 'aml_review',
      flags: flags,
      severity: 'medium'
    });
  }
}
```

---

## 7. Auditoría y Compliance

### 7.1 Logs de Auditoría Inmutables

**Almacenamiento:** MongoDB (append-only collection)

**Eventos Registrados:**
```javascript
// Colección: audit_logs
{
  _id: ObjectId,
  eventType: 'agent_verified',
  entityType: 'agent',
  entityId: 'uuid-123',
  actorId: 'admin-uuid',
  actorRole: 'admin',
  action: 'APPROVE',
  metadata: {
    agentId: 'uuid-123',
    licenseNumber: 'BRE123456',
    state: 'CA',
    documentsReviewed: ['license.jpg', 'id.jpg']
  },
  ipAddress: '192.168.1.100',
  userAgent: 'Mozilla/5.0...',
  timestamp: ISODate('2025-10-23T14:00:00Z')
}
```

**Eventos Críticos:**
- `agent_verified` / `agent_rejected`
- `license_added` / `license_renewed` / `license_expired`
- `tour_completed`
- `property_approved` / `property_rejected`
- `subscription_created` / `subscription_cancelled`
- `user_deleted`
- `admin_role_granted`

**Retención:** 7 años (cumplimiento legal)

---

### 7.2 Auditorías de Seguridad

**Frecuencia:**
- **Auditoría Interna:** Trimestral
- **Penetration Testing:** Anual
- **Vulnerability Scanning:** Mensual (automatizado)

**Herramientas:**
- OWASP ZAP (vulnerability scanning)
- Burp Suite (penetration testing)
- npm audit / Snyk (dependency vulnerabilities)
- SonarQube (code quality y security)

**Proceso:**
1. Ejecutar herramientas de scanning
2. Generar reporte de vulnerabilidades
3. Priorizar por severidad (Critical, High, Medium, Low)
4. Crear tickets de remediación
5. Validar fixes
6. Re-scan para confirmar

---

### 7.3 Incident Response Plan

**Equipo de Respuesta:**
- Security Officer (lead)
- CTO
- DevOps Lead
- Legal Counsel

**Proceso:**

1. **Detección:**
   - Alerta automática (monitoring)
   - Reporte de usuario
   - Descubrimiento en auditoría

2. **Contención:**
   - Aislar sistema comprometido
   - Revocar credenciales expuestas
   - Bloquear IPs atacantes

3. **Erradicación:**
   - Eliminar malware/backdoors
   - Parchear vulnerabilidades
   - Cambiar todas las credenciales

4. **Recuperación:**
   - Restaurar desde backups (si es necesario)
   - Validar integridad de datos
   - Monitorear actividad post-incidente

5. **Post-Mortem:**
   - Documentar cronología
   - Identificar root cause
   - Implementar mejoras
   - Notificar a usuarios afectados (si aplica)

**SLA de Respuesta:**
- Critical: 1 hora
- High: 4 horas
- Medium: 24 horas
- Low: 1 semana

---

## 8. Privacidad de Datos

### 8.1 Minimización de Datos

**Principio:** Solo recopilar datos estrictamente necesarios

**Datos Recopilados:**

**Agentes:**
- Necesarios: nombre, email, teléfono, licencia, estado
- Opcionales: biografía, foto, especialidades

**Compradores:**
- Necesarios: nombre, email
- Opcionales: teléfono, presupuesto, preferencias

**NO Recopilamos:**
- SSN (Social Security Number)
- Pasaporte completo (solo foto para verificación)
- Información médica
- Orientación política o religiosa

---

### 8.2 Retención de Datos

| Tipo de Dato | Período de Retención | Justificación |
|--------------|---------------------|---------------|
| Datos de usuario activo | Mientras cuenta esté activa | Operación del servicio |
| Datos de cuenta eliminada | 30 días (anonimizado) | Permitir recuperación |
| Logs de auditoría | 7 años | Cumplimiento legal |
| Logs de aplicación | 90 días | Debugging y análisis |
| Backups de base de datos | 30 días | Disaster recovery |
| Documentos de licencias | 5 años post-verificación | Compliance inmobiliario |
| Mensajes de chat de tours | 1 año | Resolución de disputas |

**Proceso de Eliminación:**
```bash
# Job que corre diariamente
DELETE FROM users WHERE deleted_at < NOW() - INTERVAL '30 days';
DELETE FROM application_logs WHERE created_at < NOW() - INTERVAL '90 days';
DELETE FROM tour_messages WHERE created_at < NOW() - INTERVAL '1 year';
```

---

### 8.3 Compartir Datos con Terceros

**Terceros:**
1. **Stripe:** Datos de pago (nombre, email)
2. **SendGrid:** Email, nombre (para envío de emails)
3. **Twilio:** Teléfono, nombre (para SMS)
4. **AWS:** Todos los datos (infraestructura)

**Contratos:**
- Data Processing Agreements (DPA) con todos los terceros
- Cláusulas de confidencialidad
- Auditoría de seguridad de terceros anual

**NO Vendemos Datos:**
- Política estricta: NUNCA vender datos de usuarios
- Disclosure claro en Privacy Policy

---

## 9. Seguridad Móvil

### 9.1 App de React Native

**Protecciones:**

1. **Almacenamiento Seguro:**
```javascript
import * as SecureStore from 'expo-secure-store';

// Guardar token de forma segura (Keychain en iOS, KeyStore en Android)
await SecureStore.setItemAsync('accessToken', token);

// NO usar AsyncStorage para datos sensibles
```

2. **Certificate Pinning:**
```javascript
// Prevenir ataques man-in-the-middle
const axios = require('axios');
const https = require('https');

const agent = new https.Agent({
  ca: fs.readFileSync('omx-cert.pem')
});

axios.get('https://api.omx.com', { httpsAgent: agent });
```

3. **Detección de Jailbreak/Root:**
```javascript
import JailMonkey from 'jail-monkey';

if (JailMonkey.isJailBroken()) {
  alert('Esta app no funciona en dispositivos jailbroken por seguridad');
  // Deshabilitar funcionalidades sensibles
}
```

4. **Ofuscación de Código:**
- ProGuard (Android)
- App Transport Security (iOS)
- Remover logs de debug en producción

---

### 9.2 Permisos de App

**Permisos Requeridos:**
- Ubicación (GPS): Necesario para matching de agentes
- Cámara: Subir fotos de propiedades
- Notificaciones Push: Alertas de tours
- Almacenamiento: Cache de imágenes

**Justificación Mostrada al Usuario:**
```javascript
<PermissionRequest 
  permission="location"
  reason="Necesitamos tu ubicación para encontrar agentes cerca de las propiedades que quieres ver"
/>
```

---

## 10. Checklist de Seguridad (Pre-Launch)

### Código
- [ ] No hay credenciales hardcoded en código
- [ ] Secrets en Secrets Manager, NO en variables de entorno
- [ ] Dependency scan sin vulnerabilidades críticas
- [ ] Code review de cambios de seguridad
- [ ] Linter de seguridad configurado (ESLint security plugins)

### Infraestructura
- [ ] TLS 1.3 habilitado en todos los endpoints
- [ ] SSH solo via bastion host
- [ ] Security groups con least privilege
- [ ] Backups automatizados y probados
- [ ] WAF configurado con reglas de OWASP Top 10

### API
- [ ] Rate limiting en todos los endpoints
- [ ] CORS configurado correctamente
- [ ] Input validation en todos los endpoints
- [ ] Authentication/Authorization en endpoints protegidos
- [ ] Error messages NO revelan información sensible

### Base de Datos
- [ ] Prepared statements (NO dynamic SQL)
- [ ] Principio de least privilege para usuarios de DB
- [ ] Encriptación en reposo habilitada
- [ ] Backups encriptados
- [ ] Logs de auditoría de queries sensibles

### Compliance
- [ ] Privacy Policy publicada y accesible
- [ ] Terms of Service aceptados en registro
- [ ] GDPR compliance (derecho al olvido implementado)
- [ ] CCPA compliance (exportar datos implementado)
- [ ] Licencias de correduría activas en estados de lanzamiento

### Monitoreo
- [ ] Alertas de seguridad configuradas
- [ ] Logs centralizados (CloudWatch / ELK)
- [ ] Incident response plan documentado
- [ ] Equipo de seguridad notificado y capacitado

---

**Documento aprobado por:**
- [ ] Chief Security Officer (CSO)
- [ ] Legal Counsel
- [ ] Compliance Officer
- [ ] CTO

**Fecha de última actualización:** 23 de Octubre de 2025  
**Próxima revisión:** 23 de Enero de 2026

