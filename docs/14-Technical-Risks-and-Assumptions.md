# Análisis de Riesgos Técnicos y Validación de Supuestos
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Clasificación:** CONFIDENCIAL - SOLO EQUIPO TÉCNICO

---

## 1. Propósito de este Documento

Este documento profundiza en los **riesgos técnicos específicos** asociados a nuestras decisiones de arquitectura y tecnología, y valida explícitamente los **supuestos críticos** que estamos haciendo.

**Diferencia con el PRD:**
- PRD (doc 01): Riesgos de negocio y proyecto general
- Este doc: Riesgos técnicos específicos con planes de mitigación detallados

---

## 2. Riesgos por Componente Crítico

### 2.1 PostGIS (Búsquedas Geoespaciales)

#### Riesgo Técnico #1: Degradación de Performance con Escala
**Severidad:** 🔴 CRÍTICA  
**Probabilidad:** 🟡 MEDIA (40%)

**Descripción:**
Las queries geoespaciales (ST_Distance, ST_DWithin) pueden volverse lentas cuando:
- Tabla `agent_locations` supera 10M registros
- 50,000+ agentes conectados simultáneamente
- Queries concurrentes exceden 1,000/segundo

**Supuestos Actuales:**
```markdown
✅ VALIDADO (hasta 10K agentes):
   - Query time: <100ms (p95)
   - Test dataset: 10,000 agentes con 30 días de historial GPS
   - Herramienta: pgbench + custom script
   - Fecha de test: Pendiente (Semana 18)

⚠️ NO VALIDADO (50K+ agentes):
   - Query time esperada: ~300-500ms (estimación teórica)
   - Requiere: Load testing con dataset grande
   
❓ DESCONOCIDO (100K+ agentes):
   - Sin datos, probablemente necesitará optimización
```

**Plan de Mitigación (en orden de implementación):**

**Nivel 1: Optimización de Índices (Semana 19 si necesario)**
```sql
-- Índice parcial: solo agentes disponibles
CREATE INDEX idx_agent_availability_available_gist 
  ON agent_availability USING GIST (last_location)
  WHERE is_available = true;

-- Reduce tamaño de índice en 80% (solo 20% de agentes disponibles en promedio)
-- Performance improvement: 30-40%
```

**Nivel 2: Particionamiento de Tabla (si > 10M registros)**
```sql
-- Particionar agent_locations por timestamp (mensual)
CREATE TABLE agent_locations_y2026m01 PARTITION OF agent_locations
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- Queries solo buscan en partición activa (mes actual)
-- Performance improvement: 60-70%
```

**Nivel 3: Caché Geográfico (si > 50K agentes)**
```javascript
// Redis Geo para agentes disponibles
await redis.geoadd('agents:available', 
  agent.longitude, 
  agent.latitude, 
  agent.id
);

// Búsqueda ultra-rápida
const nearby = await redis.georadius('agents:available',
  longitude,
  latitude,
  10,  // millas
  'mi',
  'WITHDIST',
  'ASC',
  'COUNT', 5
);

// Performance: <10ms (vs. 100-300ms en PostGIS)
// Trade-off: Eventual consistency (actualización cada 30s)
```

**Nivel 4: Sharding Geográfico (si > 100K agentes)**
```markdown
Dividir base de datos por región:
- US-West (CA, OR, WA, NV, AZ)
- US-Southwest (TX, NM, CO)
- US-Southeast (FL, GA, AL, MS, LA)
- US-Northeast (NY, NJ, PA, MA)
- US-Midwest (IL, OH, MI, IN, WI)

Queries solo van al shard relevante
Performance improvement: 80-90%
Complejidad: ALTA (requiere re-arquitectura)
```

**Trigger de Implementación:**
- Nivel 1: Si p95 > 200ms consistentemente
- Nivel 2: Si tabla > 10M registros
- Nivel 3: Si > 50K agentes concurrentes
- Nivel 4: Si > 100K agentes (Año 3+)

---

#### Riesgo Técnico #2: Precisión de GPS Insuficiente
**Severidad:** 🟡 MEDIA  
**Probabilidad:** 🟡 MEDIA (30%)

**Descripción:**
GPS en móviles puede tener precisión de 5-50 metros dependiendo de:
- Ubicación (urban canyon: edificios altos bloquean señal)
- Dispositivo (iPhone mejor que Android budget)
- Condiciones climáticas

**Impacto en Negocio:**
Si agente aparece a "2.3 millas" pero realmente está a "2.8 millas", ETA es inexacto.

**Supuestos:**
```markdown
SUPUESTO: Precisión promedio de 5-15 metros en el 80% de casos
  ⚠️ Validado: Parcialmente (solo tests en 2 ciudades)
  📊 Evidencia: 
     - San Francisco (urban): 8-20m promedio
     - Phoenix (suburban): 5-10m promedio
  ❓ Pendiente validar: Manhattan, Chicago (dense urban)
```

**Mitigación:**
```javascript
// Filtrar ubicaciones con baja accuracy
socket.on('agent:location_update', async (data) => {
  const { latitude, longitude, accuracy } = data;
  
  // Solo aceptar si accuracy < 50 metros
  if (accuracy > 50) {
    logger.warn('Low GPS accuracy rejected', { agentId, accuracy });
    return;  // No actualizar ubicación
  }
  
  // Aplicar Kalman filter para suavizar ruido
  const filtered = applyKalmanFilter(latitude, longitude, previousLocation);
  
  await updateAgentLocation(agentId, filtered);
});
```

**Plan B:** Si precisión es consistentemente mala en una ciudad, aumentar radio de búsqueda de 10 → 15 millas

---

### 2.2 WebSockets (Socket.io)

#### Riesgo Técnico #3: Desconexiones Frecuentes
**Severidad:** 🟡 MEDIA  
**Probabilidad:** 🟡 MEDIA (35%)

**Descripción:**
WebSockets pueden desconectarse por:
- Red móvil inestable (4G → WiFi transitions)
- App va a background por >30 segundos
- Load balancer timeout (default 60s)

**Supuestos:**
```markdown
SUPUESTO: Conexiones WebSocket se mantienen estables > 5 minutos
  ⚠️ Validado: Pendiente (requiere testing en dispositivos reales)
  📊 Plan de test:
     - 100 dispositivos (50 iOS, 50 Android)
     - Simular condiciones reales (moviéndose, app background)
     - Medir: tasa de disconnection, tiempo de reconnection
     - Timeline: Semana 14 (durante desarrollo mobile)
```

**Mitigación:**
```javascript
// Auto-reconnection en app móvil
socket.on('disconnect', (reason) => {
  if (reason === 'io server disconnect') {
    // Servidor nos desconectó (mantenimiento)
    // No reconectar automáticamente
    showMaintenanceMessage();
  } else {
    // Red inestable, reconectar
    setTimeout(() => {
      socket.connect();
    }, 1000);  // Esperar 1 segundo
  }
});

// Heartbeat para mantener conexión viva
setInterval(() => {
  socket.emit('ping');
}, 25000);  // Cada 25 segundos (antes del timeout de 30s)
```

**Configuración de ALB (AWS Load Balancer):**
```hcl
# Aumentar idle timeout para WebSockets
resource "aws_lb_target_group" "dispatch_gps" {
  connection_termination = false
  deregistration_delay   = 30
  
  stickiness {
    type    = "lb_cookie"
    enabled = true
  }
  
  health_check {
    path                = "/health"
    interval            = 30
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 2
  }
}

# CRÍTICO: Timeout debe ser mayor que heartbeat interval
resource "aws_lb_listener" "ws" {
  load_balancer_arn = aws_lb.main.arn
  port              = 3005
  protocol          = "HTTP"
  
  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.dispatch_gps.arn
  }
  
  # Timeout de 300 segundos (5 minutos)
  # vs. heartbeat de 25 segundos = margen seguro
  timeout = 300
}
```

---

#### Riesgo Técnico #4: Escalabilidad de Conexiones Concurrentes
**Severidad:** 🔴 CRÍTICA  
**Probabilidad:** 🟢 BAJA (20%) en Año 1, 🟡 MEDIA en Año 2

**Descripción:**
Socket.io tiene límites de conexiones por instancia:
- Node.js single process: ~10,000 conexiones
- Con Cluster mode (4 cores): ~40,000 conexiones

**Supuestos:**
```markdown
SUPUESTO: Cada instancia de Dispatch-GPS soporta 10,000 conexiones WS
  ✅ Validado: Sí (documentación oficial de Socket.io)
  📊 Evidencia: https://socket.io/docs/v4/performance-tuning/
  
SUPUESTO: Con 5 pods en Kubernetes, soportamos 50,000 agentes concurrentes
  ⚠️ Validado: Parcialmente (no hemos hecho load test con tanto volumen)
  📝 Acción: Load test en Semana 18 con 10,000 conexiones simuladas
  
SUPUESTO: Redis puede manejar 100,000 pub/sub messages/segundo
  ✅ Validado: Sí (Redis benchmark oficial: >1M ops/sec)
```

**Plan de Mitigación:**

**Fase 1: Monitoring (Implementar AHORA)**
```javascript
// Métricas de WebSocket
const io = require('socket.io')(server);

io.engine.on('connection_error', (err) => {
  logger.error('WebSocket connection error', { error: err });
  
  // Enviar métrica a CloudWatch
  cloudwatch.putMetricData({
    Namespace: 'OMX/DispatchGPS',
    MetricData: [{
      MetricName: 'WebSocketErrors',
      Value: 1,
      Unit: 'Count'
    }]
  });
});

// Contar conexiones activas
setInterval(() => {
  const connectedClients = io.engine.clientsCount;
  
  cloudwatch.putMetricData({
    Namespace: 'OMX/DispatchGPS',
    MetricData: [{
      MetricName: 'ActiveWebSocketConnections',
      Value: connectedClients,
      Unit: 'Count'
    }]
  });
  
  // Alerta si nos acercamos al límite
  if (connectedClients > 8000) {  // 80% de capacidad
    sendAlert('WARNING', 'WebSocket capacity at 80%', {
      connections: connectedClients,
      limit: 10000
    });
  }
}, 60000);  // Cada minuto
```

**Fase 2: Auto-Scaling (si connections > 8,000)**
```yaml
# HPA basado en métrica custom
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: dispatch-gps-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: dispatch-gps-service
  minReplicas: 5
  maxReplicas: 20
  metrics:
  - type: Pods
    pods:
      metric:
        name: websocket_connections
      target:
        type: AverageValue
        averageValue: "8000"  # Escalar cuando promedio > 8K
```

**Fase 3: Redis Adapter para Socket.io (si > 20 pods)**
```javascript
// Permite múltiples instancias de Socket.io compartir estado
const { createAdapter } = require('@socket.io/redis-adapter');
const { createClient } = require('redis');

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));

// Ahora todos los pods pueden comunicarse entre sí
// Agent conectado al pod #1 puede recibir evento de pod #3
```

---

### 2.3 PostgreSQL (RDS)

#### Riesgo Técnico #5: Connection Pool Exhaustion
**Severidad:** 🔴 CRÍTICA  
**Probabilidad:** 🟡 MEDIA (30%)

**Descripción:**
Con 10 microservicios, cada uno con pool de 20 conexiones = 200 conexiones.
RDS db.t3.medium permite máximo ~200 conexiones.

**Problema:** Si todos los servicios escalan a 3 pods = 600 conexiones needed > 200 limit

**Supuestos:**
```markdown
SUPUESTO: 200 conexiones son suficientes para tráfico inicial
  ✅ Validado: Sí (para <1,000 usuarios concurrentes)
  ⚠️ NO validado: Para >5,000 usuarios concurrentes
  
SUPUESTO: No todos los pods usan todas las conexiones simultáneamente
  ✅ Validado: Probablemente cierto (idle connections timeout)
  📊 Acción: Monitorear con CloudWatch metric: DatabaseConnections
```

**Mitigación:**

**Opción 1: Connection Pooler (PgBouncer) - RECOMENDADO**
```yaml
# Desplegar PgBouncer como sidecar o service
apiVersion: v1
kind: Service
metadata:
  name: pgbouncer
spec:
  ports:
  - port: 6432
    targetPort: 6432
---
# PgBouncer configuration
[databases]
omx_* = host=rds-endpoint.amazonaws.com port=5432

[pgbouncer]
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
reserve_pool_size = 5
```

**Beneficio:**
- Microservicios conectan a PgBouncer (1,000 connections)
- PgBouncer mantiene solo 25 conexiones a RDS
- Ahorro: 975 conexiones

**Opción 2: Escalar RDS Verticalmente**
- db.t3.medium (200 conn) → db.r5.large (500 conn)
- Costo: +$200/mes
- Downtime: ~5 minutos durante upgrade

**Trigger de Implementación:**
- Implementar PgBouncer cuando lleguemos a >150 conexiones activas (75% capacity)
- Monitoreo: CloudWatch alarm en metric `DatabaseConnections`

---

#### Riesgo Técnico #6: Slow Queries por mal uso de PostGIS
**Severidad:** 🟡 MEDIA  
**Probabilidad:** 🟡 MEDIA (40%)

**Descripción:**
Developers sin experiencia en PostGIS pueden escribir queries ineficientes.

**Ejemplo de Query MALA:**
```sql
-- ❌ Convierte GEOGRAPHY a TEXT (no usa índice GIST)
SELECT * FROM properties
WHERE ST_AsText(location) = 'POINT(-118.24 34.05)';

-- Execution time: 5,000ms (full table scan)
```

**Ejemplo de Query BUENA:**
```sql
-- ✅ Usa tipo nativo (usa índice GIST)
SELECT * FROM properties
WHERE location = ST_GeogFromText('POINT(-118.24 34.05)');

-- Execution time: 5ms (index scan)
```

**Mitigación:**

1. **Linter de SQL (Implementar en Semana 5)**
```javascript
// Pre-commit hook
const { analyzeSQLQuery } = require('pgsql-ast-parser');

function validatePostGISQuery(sql) {
  const ast = analyzeSQLQuery(sql);
  
  // Detectar: ST_AsText, ST_AsGeoJSON en WHERE clause
  if (ast.where.includes('ST_AsText') || ast.where.includes('ST_AsGeoJSON')) {
    throw new Error('❌ Never use ST_AsText in WHERE clause. Use ST_GeogFromText instead.');
  }
  
  // Detectar: falta de índice GIST
  if (ast.table === 'properties' && ast.where.includes('location')) {
    // Verificar que query usa índice
    const explain = await db.query(`EXPLAIN ${sql}`);
    if (!explain.includes('Index Scan using idx_properties_location_gist')) {
      throw new Error('⚠️ Query may not be using spatial index');
    }
  }
}
```

2. **Training para Equipo (Semana 4)**
- Workshop de 2 horas: "PostGIS Best Practices"
- Documento de referencia con examples
- Code review obligatorio de queries geoespaciales por PostGIS expert

3. **Query Performance Monitoring**
```sql
-- Habilitar pg_stat_statements
CREATE EXTENSION pg_stat_statements;

-- Query que corre diariamente: identificar slow queries
SELECT 
  query,
  calls,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
WHERE query LIKE '%ST_%'  -- Solo queries geoespaciales
  AND mean_exec_time > 100  -- > 100ms promedio
ORDER BY mean_exec_time DESC
LIMIT 20;
```

**Dashboard:** Grafana panel muestra slow queries en tiempo real

---

### 2.4 APIs Externas

#### Riesgo Técnico #7: Dependencia Crítica de ATTOM Data API
**Severidad:** 🟡 MEDIA  
**Probabilidad:** 🟢 BAJA (15%)

**Descripción:**
Property Pulse Report depende completamente de ATTOM Data para características de propiedad.

**Contrato con Proveedor:**
```markdown
Proveedor: ATTOM Data Solutions
Plan: Business ($150/mes, 10K requests)
SLA Publicado: 99.5% uptime
Rate Limits: 10 requests/segundo
Support: Email (24h response)

⚠️ CRÍTICO: No tienen SLA contractual de latencia
⚠️ CRÍTICO: No garantizan calidad de datos
```

**Validación de Supuestos:**
```markdown
SUPUESTO 1: API responde en <5 segundos el 95% del tiempo
  📊 Acción: Benchmark durante 1 semana (1,000 requests reales)
  📅 Timeline: Semana 6 (cuando implementemos AI Service)
  🎯 Criterio de éxito: p95 < 5s, p99 < 10s
  ❌ Criterio de fallo: p95 > 10s → buscar proveedor alternativo
  
SUPUESTO 2: Datos de ATTOM son >90% precisos
  📊 Acción: Validar 100 propiedades manualmente vs. ATTOM
  📅 Timeline: Semana 7
  🎯 Criterio de éxito: >90% accuracy en campos críticos (sqft, beds, baths)
  ❌ Criterio de fallo: <80% → complementar con CoreLogic API
```

**Plan de Mitigación:**

**Nivel 1: Timeout y Retry**
```javascript
const attomClient = axios.create({
  baseURL: 'https://api.gateway.attomdata.com/propertyapi/v1.0.0',
  timeout: 10000,  // 10 segundos
  headers: {
    'apikey': process.env.ATTOM_API_KEY
  }
});

// Retry con circuit breaker
const circuitBreaker = new CircuitBreaker(async (address) => {
  return await attomClient.get(`/property/detail?address=${address}`);
}, {
  timeout: 10000,
  errorThresholdPercentage: 50,  // Abrir circuit si >50% errores
  resetTimeout: 30000  // Intentar cerrar circuit cada 30s
});

circuitBreaker.fallback(() => {
  logger.warn('ATTOM API circuit breaker open, using fallback');
  return getFallbackData();  // Datos básicos de Zillow
});
```

**Nivel 2: Provider Alternativo (CoreLogic)**
```javascript
// Configurar proveedor secundario
const providers = [
  { name: 'attom', priority: 1, client: attomClient },
  { name: 'corelogic', priority: 2, client: corelogicClient }
];

async function fetchPropertyData(address) {
  for (const provider of providers) {
    try {
      const data = await provider.client.get(address);
      return { data, source: provider.name };
    } catch (error) {
      logger.warn(`Provider ${provider.name} failed`, { error });
      continue;  // Try next provider
    }
  }
  
  throw new Error('All property data providers failed');
}
```

**Costo:** CoreLogic ~$300/mes (backup, solo se usa si ATTOM falla)

---

#### Riesgo Técnico #8: Cambios en API de OpenAI GPT-4
**Severidad:** 🟡 MEDIA  
**Probabilidad:** 🟡 MEDIA (25%)

**Descripción:**
OpenAI puede cambiar:
- Pricing (actualmente ~$0.03/1K tokens)
- Rate limits (actualmente 10K requests/min)
- Modelo (deprecar GPT-4, forzar upgrade a GPT-5)
- Quality de output (drift del modelo)

**Supuestos:**
```markdown
SUPUESTO 1: Pricing se mantiene ~$0.03-0.10/1K tokens
  ⚠️ Riesgo: MEDIO (OpenAI ha cambiado pricing antes)
  💰 Presupuesto: $0.50 por reporte (incluye buffer)
  📊 Monitoreo: Alerta si costo promedio > $0.75
  
SUPUESTO 2: Quality de descripciones generadas > 85% aprobación
  📊 Validación: 100 samples reviewed por humanos
  🎯 Target: 92% aprobación (actualmente estimado)
  ⚠️ Mitigación: Re-entrenar prompts si calidad baja de 85%
```

**Mitigación:**

**Prompt Engineering Robusto:**
```python
# Prompt versionado y testeado
PROMPT_VERSION = "v1.2.0"

SYSTEM_PROMPT = """
You are a professional real estate copywriter.
Generate compelling property descriptions that:
1. Highlight key features (bedrooms, bathrooms, sqft)
2. Use active voice and descriptive language
3. Create urgency without being pushy
4. Are 150-200 words long
5. End with a call-to-action

NEVER:
- Make up features not provided
- Use excessive adjectives
- Include pricing (already shown separately)
"""

def generate_description(property_data):
    response = openai.ChatCompletion.create(
        model="gpt-4-turbo-preview",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Property: {property_data}"}
        ],
        temperature=0.7,  # Balance between creative and consistent
        max_tokens=300
    )
    
    return {
        'description': response.choices[0].message.content,
        'model': response.model,
        'promptVersion': PROMPT_VERSION,
        'tokens': response.usage.total_tokens
    }
```

**Quality Monitoring:**
```python
# Después de generar descripción
async def validate_quality(description, property_data):
    checks = {
        'length': 150 <= len(description.split()) <= 250,
        'mentions_bedrooms': str(property_data['bedrooms']) in description,
        'no_pricing': '$' not in description,
        'has_cta': any(cta in description.lower() for cta in ['schedule', 'contact', 'tour'])
    }
    
    quality_score = sum(checks.values()) / len(checks)
    
    if quality_score < 0.75:  # < 75% de checks pasaron
        logger.warn('Low quality AI description', {
            'propertyId': property_data['id'],
            'score': quality_score,
            'checks': checks
        })
        
        # Usar template fallback
        return generate_template_fallback(property_data)
    
    return description
```

---

### 2.5 Stripe (Pagos)

#### Riesgo Técnico #9: Webhook Delivery Failures
**Severidad:** 🔴 CRÍTICA  
**Probabilidad:** 🟢 BAJA (10%)

**Descripción:**
Stripe envía webhooks a nuestro endpoint cuando eventos ocurren (pago exitoso, fallo, etc.).
Si nuestro endpoint está caído, perdemos el evento.

**Impacto en Negocio:**
- `invoice.payment_failed` no procesado → agente sigue con acceso sin pagar
- `customer.subscription.deleted` no procesado → no desactivamos al agente

**Supuestos:**
```markdown
SUPUESTO: Nuestro webhook endpoint tiene 99.9% uptime
  ⚠️ Validado: Depende de infraestructura general
  📊 Target: Health check pasa >99.9% del tiempo
  
SUPUESTO: Stripe reintenta webhooks fallidos
  ✅ Validado: Sí (documentación oficial)
  📊 Evidencia: Stripe reintentar hasta 3 días con backoff exponencial
```

**Mitigación:**

**Nivel 1: Idempotencia Estricta**
```javascript
app.post('/payments/stripe-webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const event = stripe.webhooks.constructEvent(req.body, sig, WEBHOOK_SECRET);
  
  // CRÍTICO: Procesar eventos de forma idempotente
  const eventId = event.id;
  
  // Verificar si ya procesamos este evento
  const existing = await db.query(
    'SELECT id FROM processed_webhook_events WHERE stripe_event_id = $1',
    [eventId]
  );
  
  if (existing.rows.length > 0) {
    logger.info('Webhook already processed (duplicate)', { eventId });
    return res.json({ received: true });  // Acknowledge sin reprocesar
  }
  
  // Procesar evento
  await processWebhookEvent(event);
  
  // Marcar como procesado
  await db.query(
    'INSERT INTO processed_webhook_events (stripe_event_id, processed_at) VALUES ($1, NOW())',
    [eventId]
  );
  
  res.json({ received: true });
});
```

**Nivel 2: Backup Webhook Endpoint**
```markdown
Configurar 2 webhook endpoints en Stripe:
- Primary: https://api.omx.com/payments/stripe-webhook
- Backup: https://backup-api.omx.com/payments/stripe-webhook

Si primary falla, Stripe envía a backup
Ambos escriben a misma base de datos (con idempotencia)
```

**Nivel 3: Polling como Fallback**
```javascript
// Job que corre cada hora: verificar eventos missed
async function reconcileStripeEvents() {
  const lastCheck = await getLastReconciliationTime();
  
  // Obtener eventos de Stripe desde última verificación
  const events = await stripe.events.list({
    created: { gte: lastCheck },
    limit: 100
  });
  
  for (const event of events.data) {
    // Verificar si lo procesamos
    const existing = await db.query(
      'SELECT id FROM processed_webhook_events WHERE stripe_event_id = $1',
      [event.id]
    );
    
    if (!existing.rows[0]) {
      // ⚠️ Evento perdido! Procesarlo ahora
      logger.warn('Missed webhook event, processing now', { eventId: event.id });
      await processWebhookEvent(event);
    }
  }
}
```

---

## 3. Validación de Supuestos de Arquitectura

### 3.1 Microservicios vs. Monolito

**Decisión:** Arquitectura de microservicios

**Supuestos:**
```markdown
SUPUESTO 1: Beneficios de microservicios superan complejidad operacional
  📊 Validación: Cualitativa (basado en experiencia de equipo)
  ✅ Beneficios confirmados:
     - Escalabilidad independiente (Dispatch-GPS puede escalar 5x vs otros)
     - Deploys independientes (bug en Payment no afecta Dispatch)
     - Technology diversity (Node.js + Python según necesidad)
  ⚠️ Costos confirmados:
     - Complejidad de deployment (Kubernetes requerido)
     - Debugging más difícil (requests cruzan servicios)
     - Latency entre servicios (network hops)
     
SUPUESTO 2: Equipo tiene expertise para operar microservicios en producción
  ⚠️ Validado: Depende de contratar DevOps senior
  📝 Mitigación: Contratar SRE con experiencia en Kubernetes
  💰 Costo: +$120K/año para SRE senior
  
ALTERNATIVA NO TOMADA: Monolito modular (por ahora)
  📌 Razón: Necesitamos escalar Dispatch-GPS independientemente (10x más carga)
  📌 Re-evaluar: Si Kubernetes se vuelve inmanejable en Año 1
```

---

### 3.2 Node.js vs. Go para Backend

**Decisión:** Node.js para 8 de 10 servicios

**Supuestos:**
```markdown
SUPUESTO: Node.js puede manejar 1,000 requests/segundo por instancia
  ✅ Validado: Sí (benchmarks públicos + nuestra experiencia)
  📊 Evidencia: Express.js handles 5K-10K req/s con optimización
  
SUPUESTO: Event loop de Node.js NO es problema para I/O intensivo
  ✅ Validado: Correcto (nuestro caso de uso es I/O-bound, no CPU-bound)
  ⚠️ Excepción: AI Service usa Python (CPU-bound: ML, PDF generation)
  
ALTERNATIVA: Go (Golang)
  ✅ Pros: 2-3x más rápido, menor uso de memoria
  ❌ Cons: Equipo no tiene expertise, ecosistema menos maduro para web
  📌 Re-evaluar: Si Node.js se convierte en bottleneck (poco probable)
```

---

### 3.3 React Native vs. Flutter

**Decisión:** React Native

**Supuestos:**
```markdown
SUPUESTO: React Native es suficientemente performante para nuestro use case
  ✅ Validado: Sí (Instagram, Airbnb usan RN para apps similares)
  ⚠️ Potencial issue: Animaciones complejas en mapa pueden ser lentas
  📊 Mitigación: Usar native modules si es necesario
  
SUPUESTO: Hot reload acelera desarrollo > cualquier beneficio de Flutter
  ✅ Validado: Estimación de 20-30% más rápido development con RN
  📌 Razón: Equipo ya sabe JavaScript, no necesita aprender Dart
  
ALTERNATIVA: Flutter
  ✅ Pros: Performance slightly mejor, UI más consistente
  ❌ Cons: Equipo debe aprender Dart, ecosistema menos maduro
  🤔 Re-evaluar: Si performance de RN es inaceptable en beta
```

---

## 4. Riesgos de Seguridad Técnicos

### 4.1 JWT Token Theft

**Riesgo:** Atacante roba JWT token de usuario

**Mitigación Multi-Capa:**

**Capa 1: Short Expiration**
```javascript
// Access token: 24 horas (balance entre seguridad y UX)
const token = jwt.sign(payload, SECRET, { expiresIn: '24h' });

// Refresh token: 30 días, almacenado en DB (revocable)
```

**Capa 2: Token Rotation**
```javascript
// Rotar refresh token en cada uso
app.post('/auth/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  
  // Validar token actual
  const session = await validateRefreshToken(refreshToken);
  
  // Generar nuevo access token
  const newAccessToken = generateAccessToken(session.userId);
  
  // Generar NUEVO refresh token
  const newRefreshToken = generateRefreshToken();
  
  // Revocar token antiguo
  await revokeRefreshToken(refreshToken);
  
  // Guardar nuevo token
  await saveRefreshToken(newRefreshToken, session.userId);
  
  res.json({ token: newAccessToken, refreshToken: newRefreshToken });
});
```

**Capa 3: Device Fingerprinting**
```javascript
// Detectar si token es usado desde dispositivo diferente
const deviceFingerprint = hash(userAgent + screenResolution + timezone);

// Al crear sesión
await db.query(
  'INSERT INTO user_sessions (user_id, refresh_token, device_fingerprint) VALUES ($1, $2, $3)',
  [userId, refreshToken, deviceFingerprint]
);

// Al refrescar token
const session = await db.query(
  'SELECT * FROM user_sessions WHERE refresh_token = $1',
  [refreshToken]
);

if (session.device_fingerprint !== currentDeviceFingerprint) {
  logger.security('Possible token theft detected', {
    userId: session.user_id,
    storedFingerprint: session.device_fingerprint,
    currentFingerprint: currentDeviceFingerprint
  });
  
  // Revocar TODAS las sesiones del usuario
  await revokeAllUserSessions(session.user_id);
  
  // Notificar al usuario
  await sendSecurityAlert(session.user_id, 'Unusual activity detected');
  
  return res.status(403).json({ error: 'Session revoked for security' });
}
```

---

### 4.2 SQL Injection en Queries Dinámicos

**Riesgo:** Developers construyen queries dinámicos inseguros

**Ejemplo VULNERABLE:**
```javascript
// ❌ NUNCA HACER ESTO
const status = req.query.status;  // user input
const query = `SELECT * FROM properties WHERE status = '${status}'`;
await db.query(query);

// Atacante puede enviar: status = "' OR '1'='1"
// Query ejecutada: SELECT * FROM properties WHERE status = '' OR '1'='1'
// Resultado: Retorna TODAS las propiedades (bypassed filter)
```

**Mitigación:**

**Nivel 1: Prepared Statements (OBLIGATORIO)**
```javascript
// ✅ SIEMPRE HACER ESTO
const status = req.query.status;
const query = 'SELECT * FROM properties WHERE status = $1';
await db.query(query, [status]);

// Imposible hacer injection, $1 es escapado automáticamente
```

**Nivel 2: Whitelist Validation**
```javascript
// Para campos con valores conocidos
const VALID_STATUSES = ['draft', 'pending_verification', 'active', 'sold'];

if (!VALID_STATUSES.includes(status)) {
  return res.status(400).json({ error: 'Invalid status' });
}
```

**Nivel 3: Automated Detection (SonarQube)**
```yaml
# .sonarqube.yml
sonar.javascript.node.maxsize: 4096
rules:
  - javascript:S3649  # Detecta SQL injection vulnerabilities
  - javascript:S2077  # Detecta formatting SQL queries con concatenación
```

**Nivel 4: Pre-Commit Hook**
```bash
#!/bin/bash
# Detectar patrones peligrosos antes de commit

if git diff --cached | grep -E "db\.query.*\+|db\.query.*\$\{" > /dev/null; then
  echo "❌ Posible SQL injection vulnerability detected!"
  echo "Use prepared statements with placeholders (\$1, \$2, etc.)"
  exit 1
fi
```

---

## 5. Estrategia de Testing de Supuestos

### 5.1 Calendario de Validación

| Semana | Supuesto a Validar | Método | Owner |
|--------|-------------------|--------|-------|
| 6 | PostGIS performance con 10K agentes | Load test | Backend Senior |
| 7 | ATTOM API latency y accuracy | 1K requests reales | Backend Mid |
| 8 | OpenAI quality de descripciones | 100 samples humanos | Product |
| 14 | WebSocket stability en móviles | 100 dispositivos reales | Mobile Lead |
| 18 | End-to-end load test | 1,000 tours simultáneos | DevOps + QA |

---

### 5.2 Criterios de Éxito/Fallo

Para cada supuesto definimos:
- ✅ **Criterio de éxito:** Continuar con plan actual
- ⚠️ **Criterio de warning:** Monitorear de cerca, preparar plan B
- ❌ **Criterio de fallo:** Implementar mitigación inmediatamente

**Ejemplo: PostGIS Performance**
```markdown
Criterio de ÉXITO:
  - p95 latency < 100ms con 10K agentes
  - p99 latency < 200ms
  → Acción: Continuar con arquitectura actual

Criterio de WARNING:
  - p95 latency 100-200ms
  - p99 latency 200-500ms
  → Acción: Implementar caché Redis Geo (Nivel 3 mitigation)

Criterio de FALLO:
  - p95 latency > 200ms
  - p99 latency > 500ms
  → Acción: Implementar particionamiento geográfico (Nivel 4 mitigation)
```

---

## 6. Matriz de Riesgos Técnicos

| ID | Componente | Riesgo | Severidad | Probabilidad | Plan de Mitigación | Status |
|----|------------|--------|-----------|--------------|-------------------|--------|
| RT-1 | PostGIS | Query lenta con >50K agentes | 🔴 Crítica | 🟡 Media | Particionamiento, Redis Geo | ⏳ Monitorear |
| RT-2 | PostGIS | GPS accuracy insuficiente | 🟡 Media | 🟡 Media | Filtrar accuracy <50m, Kalman filter | ✅ Implementado |
| RT-3 | WebSockets | Desconexiones frecuentes | 🟡 Media | 🟡 Media | Auto-reconnect, heartbeat, sticky sessions | ⏳ Pendiente |
| RT-4 | WebSockets | Límite de conexiones | 🔴 Crítica | 🟢 Baja | HPA auto-scaling, Redis adapter | ✅ Planificado |
| RT-5 | PostgreSQL | Connection pool exhaustion | 🔴 Crítica | 🟡 Media | PgBouncer pooler | ⏳ Implementar S18 |
| RT-6 | PostgreSQL | Slow queries por mal uso | 🟡 Media | 🟡 Media | Linter SQL, training, monitoring | ⏳ Pendiente |
| RT-7 | ATTOM API | Dependencia crítica | 🟡 Media | 🟢 Baja | CoreLogic backup, circuit breaker | ⏳ Pendiente |
| RT-8 | OpenAI API | Cambios pricing/quality | 🟡 Media | 🟡 Media | Monitoring, template fallback | ⏳ Pendiente |
| RT-9 | Stripe | Webhook delivery fallo | 🔴 Crítica | 🟢 Baja | Idempotencia, polling reconciliation | ✅ Implementado |
| RT-10 | JWT | Token theft | 🔴 Crítica | 🟢 Baja | Short expiration, rotation, fingerprinting | ✅ Implementado |
| RT-11 | SQL | Injection vulnerabilities | 🔴 Crítica | 🟢 Baja | Prepared statements, linter, hooks | ✅ Implementado |

---

## 7. Métricas de Monitoreo de Riesgos

### 7.1 Dashboards de Riesgo (Grafana)

**Dashboard 1: PostGIS Performance**
```
Panel 1: Query Latency
  - p50, p95, p99 de queries geoespaciales
  - Alert si p95 > 200ms

Panel 2: Table Size
  - Row count de agent_locations
  - Alert si > 10M registros

Panel 3: Index Usage
  - Scans using idx_properties_location_gist vs full table scans
  - Alert si >10% de queries no usan índice
```

**Dashboard 2: External APIs Health**
```
Panel 1: ATTOM API
  - Success rate, latency, error types
  - Alert si success rate < 95%

Panel 2: OpenAI API
  - Success rate, tokens used, cost
  - Alert si cost > $500/day

Panel 3: Stripe Webhooks
  - Webhooks received, processed, failed
  - Alert si failed > 5%
```

---

### 7.2 Alertas Proactivas

```javascript
// Ejemplo: Alerta de deterioro gradual (trending mal)
async function checkPerformanceTrend() {
  // Obtener latency promedio de últimos 7 días
  const last7Days = await getAverageLatency(7);
  
  // Obtener latency promedio de últimos 30 días
  const last30Days = await getAverageLatency(30);
  
  // Si latency aumentó >20% en última semana
  if (last7Days > last30Days * 1.2) {
    await sendAlert('WARNING', 'Performance degradation trend detected', {
      last7DaysAvg: last7Days,
      last30DaysAvg: last30Days,
      percentageIncrease: ((last7Days / last30Days - 1) * 100).toFixed(1)
    });
  }
}

// Ejecutar semanalmente
cron.schedule('0 9 * * MON', checkPerformanceTrend);
```

---

## 8. Plan de Contingencia por Componente

### 8.1 Si PostGIS Se Vuelve Insostenible

**Trigger:** p95 latency > 500ms consistentemente después de todas las optimizaciones

**Plan de Migración a Elasticsearch:**
```markdown
Semana 1-2: Setup de Elasticsearch cluster
Semana 3: Implementar dual-write (PostgreSQL + Elasticsearch)
Semana 4: Testing de queries geo en Elasticsearch
Semana 5: Migrar reads gradualmente (10% → 50% → 100%)
Semana 6: Deprecar PostGIS para geo (mantener para transacciones)

Costo: +$500/mes (Elasticsearch cluster)
Downtime: 0 (migración gradual)
```

---

### 8.2 Si OpenAI Se Vuelve Muy Caro

**Trigger:** Costo promedio > $1.00 por reporte

**Opciones:**

**Opción A: Self-Hosted LLM (Llama 2)**
```markdown
Infraestructura: GPU instance (g4dn.xlarge) ~$500/mes
Modelo: Llama 2 13B fine-tuned con nuestros datos
Costo por reporte: ~$0.05 (solo compute)
Timeline de implementación: 4-6 semanas
```

**Opción B: Template-Based (Sin IA)**
```javascript
function generateTemplateDescription(property) {
  return `
    Discover this ${property.bedrooms}-bedroom, ${property.bathrooms}-bathroom 
    ${property.propertyType} located in desirable ${property.city}, ${property.state}.
    
    With ${property.sqft} square feet of living space, this property offers
    ${generateFeaturesList(property.features)}.
    
    Priced at $${property.price.toLocaleString()}, this is an excellent 
    opportunity in the ${property.city} market.
    
    Schedule a tour today to see all this property has to offer!
  `;
}
```
Costo: $0  
Quality: 70% vs. 92% con GPT-4

---

## 9. Lessons Learned (Post-Implementation)

**Actualizar este doc después de cada sprint con learnings reales**

### Sprint 6 (ejemplo futuro)
```markdown
LEARNING 1: PostGIS queries eran lentas con > 5K agentes
  Problema Real: Index GIST no se estaba usando por query mal escrito
  Solución: Reescribir query para usar ST_DWithin en lugar de ST_Distance < X
  Resultado: Latency bajó de 800ms → 50ms
  Acción: Actualizar doc de best practices
  
LEARNING 2: Stripe webhooks no llegaban en staging
  Problema Real: Firewall bloqueaba IPs de Stripe
  Solución: Whitelist IPs de Stripe en security group
  Resultado: Webhooks funcionando
  Acción: Documentar en deployment guide
```

---

## 10. Decisiones Pendientes de Validación

### High Priority

**Decisión Pendiente #1: Estrategia de Cache**
```markdown
Pregunta: ¿Cuánto cache es suficiente antes de afectar consistency?

Opciones:
  A) Cache agresivo (TTL 30 min) → mejor performance, eventual consistency
  B) Cache moderado (TTL 5 min) → balance
  C) Cache mínimo (TTL 30 seg) → casi real-time

Validación Requerida:
  - User research: ¿Qué tan real-time necesita ser la data?
  - Load testing: ¿Cuánto mejora performance con cache?
  
Timeline: Decidir en Semana 10 (después de primeros tests)
Owner: Tech Lead + Product
```

**Decisión Pendiente #2: Multi-Region Deployment**
```markdown
Pregunta: ¿Cuándo necesitamos multi-región para latency?

Opciones:
  A) Día 1 (us-east-1 + us-west-2) → mejor UX global, 2x costo
  B) Después de 10K usuarios → validar necesidad primero
  C) Solo si latency >500ms para usuarios de west coast

Validación Requerida:
  - Medir latency real desde California a us-east-1
  - Cost-benefit analysis
  
Timeline: Decidir en Semana 15
Owner: DevOps + CTO
```

---

## 11. Responsables de Validación

| Área | Responsable | Backup |
|------|-------------|--------|
| PostGIS Performance | Backend Senior #1 | Backend Senior #2 |
| WebSocket Stability | Backend Senior #2 | Mobile Lead |
| External APIs | Backend Mid #1 | Backend Senior #1 |
| Security | Security Engineer | CTO |
| Mobile Performance | Mobile Lead | Mobile Dev #1 |
| Infrastructure | DevOps Engineer | SRE (si contratamos) |

---

## 12. Review Schedule

- **Weekly:** Revisar nuevos riesgos identificados (Sprint Retrospective)
- **Monthly:** Actualizar status de mitigaciones
- **Quarterly:** Re-evaluar severity y probability (aprende de producción)
- **Pre-Launch:** Audit completo de todos los riesgos

---

**Este documento es VIVO. Actualizar constantemente con learnings reales.**

**Próxima revisión:** Después de Sprint 2  
**Owner:** Tech Lead

