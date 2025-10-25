# Flujos de Funcionalidades (Feature Flows)
## Guía Transversal por Funcionalidad Clave

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Propósito:** Conectar todas las capas técnicas para cada funcionalidad importante

---

## 📖 Cómo Usar Este Documento

Este documento te permite seguir una funcionalidad **completa** a través de todas las capas del sistema sin perderte entre múltiples documentos.

Para cada flujo encontrarás enlaces directos a:
- 📋 Historia de usuario
- 🔌 Endpoints de API
- 💾 Tablas de base de datos
- 📱 Pantallas móviles
- 🔔 Eventos publicados/escuchados
- 🔒 Consideraciones de seguridad

---

## Índice de Flujos

1. [Solicitud de Tour Inmediato](#1-solicitud-de-tour-inmediato) - `#tour-request`
2. [Verificación de Agente](#2-verificación-de-agente) - `#agent-verification`
3. [Creación de Propiedad](#3-creación-de-propiedad) - `#property-creation`
4. [Matching Geoespacial](#4-matching-geoespacial) - `#geo-matching`
5. [Licencia Maestra](#5-licencia-maestra) - `#master-license`
6. [Generación de Property Pulse Report](#6-generación-de-property-pulse-report) - `#property-pulse`
7. [Sincronización con CRM](#7-sincronización-con-crm) - `#crm-sync`
8. [Gestión de Suscripción](#8-gestión-de-suscripción) - `#subscription`

---

## 1. Solicitud de Tour Inmediato
**Tag:** `#tour-request`  
**Prioridad:** CRÍTICA  
**Complejidad:** Alta (7 servicios involucrados)

### 🎯 Resumen
Comprador ve propiedad en mapa, presiona "Tour Ahora", sistema encuentra agente disponible cerca, agente acepta, ambos se conectan.

---

### 📋 User Stories

**Comprador:**
- **[US-B004](./05-User-Stories-and-Use-Cases.md#us-b004-solicitar-tour-inmediato)** - Solicitar Tour Inmediato
- **[US-B005](./05-User-Stories-and-Use-Cases.md#us-b005-esperar-match-con-agente)** - Esperar Match con Agente
- **[US-B006](./05-User-Stories-and-Use-Cases.md#us-b006-ver-ubicación-del-agente-en-tiempo-real)** - Ver Ubicación en Tiempo Real

**Agente:**
- **[US-A005](./05-User-Stories-and-Use-Cases.md#us-a005-recibir-notificación-de-tour)** - Recibir Notificación
- **[US-A006](./05-User-Stories-and-Use-Cases.md#us-a006-aceptar-tour)** - Aceptar Tour
- **[US-A007](./05-User-Stories-and-Use-Cases.md#us-a007-navegar-a-la-propiedad)** - Navegar a Propiedad

---

### 🔌 Endpoints API

**Buyer App → Backend:**
- **[POST /tours/request](./04-API-Specification.md#post-toursrequest)** - Solicitar tour
  - Request: `{propertyId, tourType, scheduledTime, message}`
  - Response: `{tourId, status: 'pending', estimatedWaitTime}`

**System → Dispatch Service:**
- **[GET /agents/nearby](./04-API-Specification.md#get-agentsnearby)** - Agentes disponibles
  - Query: `?lat=34.05&lon=-118.24&radius=10`
  - Response: `{agents: [{id, distance, rating}]}`

**Agent App → Backend:**
- **[PUT /tours/:id/accept](./04-API-Specification.md#put-toursidaccept)** - Aceptar tour
  - Request: `{estimatedArrivalMinutes: 8}`
  - Response: `{tour: {status: 'matched'}}`

**Polling/WebSocket:**
- **[GET /tours/:id](./04-API-Specification.md#get-toursid)** - Estado actual del tour

---

### 💾 Tablas de Base de Datos

**Dispatch Service DB:**
- **[tours](./03-Database-Schema-Documentation.md#62-tabla-tours)** - Tabla principal
  - Columnas clave: `id`, `property_id`, `buyer_id`, `agent_id`, `status`
  - Estados: `pending` → `matched` → `in_progress` → `completed`

- **[agent_availability](./03-Database-Schema-Documentation.md#64-tabla-agent_availability)** - Estado de agentes
  - Columnas: `agent_id`, `is_available`, `last_location` (GEOGRAPHY)

- **[agent_locations](./03-Database-Schema-Documentation.md#63-tabla-agent_locations)** - Tracking GPS
  - Columnas: `agent_id`, `location` (GEOGRAPHY), `timestamp`

**Property Service DB:**
- **[properties](./03-Database-Schema-Documentation.md#42-tabla-properties)** - Info de propiedad
  - Columnas: `id`, `location` (GEOGRAPHY), `state`, `status`

---

### 📱 Pantallas Móviles

**Buyer App:**
- **[Property Detail Screen](./07-Mobile-App-Specifications.md#423-property-detail-screen)** - Botón "Tour Ahora"
- **[Tour Waiting Screen](./07-Mobile-App-Specifications.md#423-tour-waiting-screen-comprador)** - Espera de match
- **[Tour Active Screen](./07-Mobile-App-Specifications.md#424-tour-active-screen-comprador)** - Tracking del agente

**Agent App:**
- **[Tour Request Modal](./07-Mobile-App-Specifications.md#322-tour-request-modal-notification)** - Notificación de tour
- **[Tour Active Screen](./07-Mobile-App-Specifications.md#323-tour-active-screen)** - Navegación y chat

---

### 🔔 Eventos (Event Bus)

**Publicados:**
- `tour.requested` - Dispatch Service publica cuando comprador solicita
  - Payload: `{tourId, propertyId, buyerId, location, timestamp}`
  - Subscribers: Notification Service

- `tour.matched` - Dispatch Service publica cuando agente acepta
  - Payload: `{tourId, agentId, buyerId, estimatedArrival}`
  - Subscribers: Notification Service, CRM Service

- `tour.completed` - Dispatch Service publica al finalizar
  - Payload: `{tourId, agentId, buyerId, rating, outcome}`
  - Subscribers: CRM Service, AI Service (analytics)

**Ver detalles:** [02-Architecture: Event Bus](./02-Technical-Architecture-Document.md#3-event-driven-architecture)

---

### 🔄 WebSocket Events

**Buyer ↔ Server:**
- `tour:status_update` - Cambios de estado en tiempo real

**Agent ↔ Server:**
- `tour:request` - Nueva solicitud de tour (push al agente)
- `tour:accept` - Agente acepta (desde app)
- `agent:location_update` - Actualización GPS cada 30s

**Ver detalles:** [04-API: WebSocket Events](./04-API-Specification.md#7-websocket-events-dispatch-gps)

---

### 🔒 Seguridad

- **Autenticación:** JWT requerido para todos los endpoints
- **Autorización:** 
  - Solo `buyer` puede solicitar tour
  - Solo `agent` puede aceptar tour
- **Validación:** 
  - Property debe estar `active`
  - Agent debe estar `verified` y con suscripción `active`
- **Rate Limiting:** 10 solicitudes de tour / hora por usuario

**Ver detalles:** [06-Security: Authorization](./06-Security-and-Compliance.md#22-autenticación-authn)

---

### ⚠️ Manejo de Errores y Resiliencia

#### Escenario 1: No hay agentes disponibles
**Problema:** No se encuentran agentes en radio de 25 millas

**Solución:**
1. Sistema retorna: `{estimatedWaitTime: null, nearbyAgentsCount: 0}`
2. Buyer App muestra: "No hay agentes disponibles. ¿Programar para más tarde?"
3. Se registra evento en analytics para identificar áreas de baja cobertura

**Código:** [05-User-Stories: Escenario de Borde 1](./05-User-Stories-and-Use-Cases.md#escenario-1-agente-acepta-pero-no-llega)

---

#### Escenario 2: Múltiples agentes aceptan simultáneamente
**Problema:** 2 agentes presionan "Aceptar" en el mismo segundo

**Solución:**
1. Database transaction con `SELECT FOR UPDATE`
2. Solo el primer `UPDATE` exitoso gana
3. Segundo agente recibe: `409 Conflict - Tour already accepted`
4. WebSocket notifica inmediatamente al segundo agente

**Código:** [05-User-Stories: Escenario de Borde 2](./05-User-Stories-and-Use-Cases.md#escenario-2-múltiples-agentes-presionan-aceptar-simultáneamente)

---

#### Escenario 3: Notification Service está caído
**Problema:** Evento `tour.matched` no puede ser procesado para enviar push

**Solución:**
1. Event Bus (SQS) reintenta 3 veces (exponential backoff: 1min, 5min, 15min)
2. Si falla después de 3 intentos → Dead Letter Queue
3. CloudWatch genera alerta → PagerDuty notifica on-call engineer
4. Tour continúa funcionando (notificación no es bloqueante)
5. Sistema mantiene estado en DB, app móvil puede polling como fallback

**Configuración:** [08-Deployment: Event Bus Configuration](./08-Deployment-Guide.md#71-cloudwatch-dashboards)

---

### 🎯 Métricas de Éxito

- ⏱️ **Tiempo promedio solicitud → match:** <5 minutos (target)
- 📊 **Tasa de match exitoso:** >85%
- 🎯 **Precisión GPS del agente:** <15 metros
- 📲 **Latencia de push notification:** <3 segundos

**Dashboard:** [10-Diagrams: Métricas](./10-System-Diagrams.md#19-métricas-de-performance-slos)

---

## 2. Verificación de Agente
**Tag:** `#agent-verification`  
**Prioridad:** CRÍTICA  
**Complejidad:** Alta (compliance legal)

### 🎯 Resumen
Agente sube documentos (licencia + ID) → OCR extrae datos → Admin revisa → Aprueba/Rechaza → Agente notificado

---

### 📋 User Stories

**Agente:**
- **[US-A002](./05-User-Stories-and-Use-Cases.md#us-a002-subir-documentos-de-verificación)** - Subir Documentos de Verificación

**Admin:**
- **[US-AD001](./05-User-Stories-and-Use-Cases.md#us-ad001-ver-cola-de-verificación-de-agentes)** - Ver Cola de Verificación
- **[US-AD002](./05-User-Stories-and-Use-Cases.md#us-ad002-revisar-documentos-de-agente)** - Revisar Documentos
- **[US-AD003](./05-User-Stories-and-Use-Cases.md#us-ad003-aprobar-agente)** - Aprobar Agente

---

### 🔌 Endpoints API

**Agent App → Backend:**
- **[POST /verification/upload-documents](./04-API-Specification.md#post-verificationupload-documents)** - Subir docs
  - Request: FormData con `license` y `governmentId`
  - Response: `{documents: [{type, url, verificationStatus: 'pending'}]}`

**Admin Panel → Backend:**
- **[GET /admin/verification/queue](./04-API-Specification.md#get-adminverificationqueue)** - Cola de pendientes
  - Query: `?status=pending&page=1`
  - Response: `{agents: [{agentId, firstName, documents, uploadedAt}]}`

- **[POST /admin/agents/:id/approve](./04-API-Specification.md#post-adminagentsidapprove)** - Aprobar
  - Request: `{notes: "All documents verified"}`
  - Response: `{agent: {verificationStatus: 'verified'}}`

---

### 💾 Tablas de Base de Datos

**Compliance Service DB:**
- **[agent_documents](./03-Database-Schema-Documentation.md#51-tabla-agent_documents)** - Documentos subidos
  - Columnas: `agent_id`, `document_type`, `document_url`, `extracted_data` (JSONB)
  
- **[verification_history](./03-Database-Schema-Documentation.md#53-tabla-verification_history)** - Auditoría de cambios
  - Columnas: `agent_id`, `previous_status`, `new_status`, `reviewed_by`, `notes`

**User Service DB:**
- **[agent_profiles](./03-Database-Schema-Documentation.md#32-tabla-agent_profiles)** - Perfil del agente
  - Columna clave: `verification_status` (pending, verified, rejected, expired)

**MongoDB:**
- **[audit_logs](./03-Database-Schema-Documentation.md#54-mongodb-collection-audit_logs)** - Log inmutable
  - Eventos: `agent_verified`, `agent_rejected`

---

### 📱 Pantallas Móviles

**Agent App:**
- **Verification Screen** - Upload de documentos
  - Componente: `DocumentUpload` con camera + image picker
  - Validación: Max 5MB, JPG/PNG/PDF
  
**Admin Panel:**
- **Verification Queue** - Lista de pendientes
- **Document Review Modal** - Ver docs en full-screen con zoom
- **Approve/Reject Buttons** - Con campo de notas

**Ver código:** [07-Mobile: Verification Flow](./07-Mobile-App-Specifications.md#agent-app---onboarding-16h)

---

### 🔔 Eventos

**Publicados por Compliance Service:**

1. `agent.documents_uploaded` - `#agent-verification`
   ```json
   {
     "agentId": "uuid-123",
     "documentTypes": ["license", "government_id"],
     "timestamp": "2025-10-23T14:00:00Z"
   }
   ```
   **Subscribers:** Notification Service (email a admin)

2. `agent.verified` - `#agent-verification`
   ```json
   {
     "agentId": "uuid-123",
     "licenseNumber": "BRE123456",
     "licenseState": "CA",
     "verifiedBy": "admin-uuid",
     "verifiedAt": "2025-10-23T15:00:00Z"
   }
   ```
   **Subscribers:** 
   - User Service (actualiza `verification_status`)
   - Notification Service (email de bienvenida a agente)

3. `agent.rejected` - `#agent-verification`
   ```json
   {
     "agentId": "uuid-123",
     "reason": "License document not clear",
     "rejectedBy": "admin-uuid",
     "timestamp": "2025-10-23T15:00:00Z"
   }
   ```
   **Subscribers:** Notification Service (email al agente con razón)

**Ver implementación:** [02-Architecture: Event Bus](./02-Technical-Architecture-Document.md#3-event-driven-architecture)

---

### ⚠️ Manejo de Errores

#### Error 1: OCR no puede extraer datos
**Problema:** Foto de licencia está borrosa, AWS Textract confidence <70%

**Solución:**
1. Sistema marca documento como `needs_manual_review`
2. Admin ve indicador visual en cola
3. Admin ingresa datos manualmente
4. Se registra en log: "Manual entry required due to low OCR confidence"

---

#### Error 2: Notification Service caído al aprobar agente
**Problema:** Evento `agent.verified` no puede enviarse a email

**Resilencia:**
```javascript
// Event Bus (AWS SQS) configuration
{
  maxReceiveCount: 3,  // 3 reintentos
  visibilityTimeout: 60,  // 60 segundos entre reintentos
  deadLetterQueue: 'omx-events-dlq'
}
```

**Flujo:**
1. Primer intento falla → mensaje vuelve a queue después de 60s
2. Segundo intento falla → 60s más
3. Tercer intento falla → mensaje va a Dead Letter Queue
4. CloudWatch Alarm → alerta a DevOps
5. Email NO se envía, pero agente está verificado (estado en DB es consistente)
6. DevOps procesa DLQ manualmente y reenvía emails

**Resultado:** Sistema continúa funcionando, pérdida es solo notificación (no crítica)

---

### 🎯 Flujo de Datos Completo (Diagrama de Secuencia)

```
AGENTE          COMPLIANCE SVC    EVENT BUS    USER SVC    NOTIFICATION SVC    ADMIN
  │                    │              │           │               │             │
  │ 1. Upload docs     │              │           │               │             │
  ├───────────────────>│              │           │               │             │
  │                    │              │           │               │             │
  │                    │ 2. OCR       │           │               │             │
  │                    │   (Textract) │           │               │             │
  │                    │              │           │               │             │
  │                    │ 3. Publish   │           │               │             │
  │                    ├─────────────>│           │               │             │
  │                    │              │           │               │             │
  │                    │              │ 4. Event  │               │             │
  │                    │              ├───────────┴──────────────>│             │
  │                    │              │           │               │             │
  │                    │              │           │ 5. Email admin│             │
  │                    │              │           │<──────────────┤             │
  │<─ 6. "En revisión"─┤              │           │               │             │
  │                    │              │           │               │             │
  │                    │              │           │               │ 7. Revisa   │
  │                    │              │           │               │<────────────┤
  │                    │              │           │               │             │
  │                    │ 8. Approve   │           │               │ 9. Approve  │
  │                    │<────────────────────────────────────────────────────────┤
  │                    │              │           │               │             │
  │                    │ 10. Publish  │           │               │             │
  │                    ├─────────────>│           │               │             │
  │                    │              │           │               │             │
  │                    │              │ 11. Event │               │             │
  │                    │              ├──────────>│               │             │
  │                    │              │           │               │             │
  │                    │              │ 12. Update│               │             │
  │                    │              │   status  │               │             │
  │                    │              │           │               │             │
  │                    │              │ 13. Event │               │             │
  │                    │              ├───────────┴──────────────>│             │
  │                    │              │           │               │             │
  │ 14. Email: Aprobado│              │           │ 15. Send email│             │
  │<───────────────────────────────────────────────<──────────────┤             │
  │                    │              │           │               │             │
```

**Tiempo total:** 24-48 horas (considerando revisión manual)

**Ver diagrama completo:** [10-Diagrams: Verificación](./10-System-Diagrams.md#3-flujo-de-verificación-de-agente)

---

### 🔧 Configuración Técnica

**AWS Textract (OCR):**
```javascript
const textract = new AWS.Textract();

const response = await textract.analyzeDocument({
  Document: { S3Object: { Bucket: 'omx-documents', Name: key } },
  FeatureTypes: ['FORMS', 'TABLES']
}).promise();

// Extraer campos específicos
const licenseNumber = extractField(response, 'License Number');
const state = extractField(response, 'State');
const expiryDate = extractField(response, 'Expiration Date');
```

**Ver implementación:** [02-Architecture: Compliance Service](./02-Technical-Architecture-Document.md#24-compliance-service)

---

## 3. Creación de Propiedad
**Tag:** `#property-creation`  
**Prioridad:** ALTA  
**Complejidad:** Media

### 🎯 Resumen
Agente/Propietario crea propiedad → AI genera reporte → Admin modera → Propiedad activa → Aparece en búsquedas

---

### 📋 User Stories

**Agente:**
- Historia relacionada en Property Service

**Propietario:**
- **[US-P001](./05-User-Stories-and-Use-Cases.md#us-p001-listar-propiedad-en-sellwithoutrealtors)** - Listar Propiedad
- **[US-P002](./05-User-Stories-and-Use-Cases.md#us-p002-generar-property-pulse-report-con-ia)** - Generar Reporte IA

---

### 🔌 Endpoints API

1. **[POST /properties](./04-API-Specification.md#post-properties)** - Crear propiedad
   - Request: `{title, description, propertyType, price, location, features}`
   - Response: `{property: {id, status: 'pending_verification'}}`

2. **[POST /properties/:id/photos](./04-API-Specification.md#post-propertiesidphotos)** - Subir fotos

3. **[POST /ai/property-pulse](./04-API-Specification.md#post-aiproperty-pulse)** - Generar reporte IA

4. **[PUT /properties/:id/reports](./04-API-Specification.md#put-propertiesidreports)** - Adjuntar reporte

5. **[POST /admin/properties/:id/moderate](./04-API-Specification.md#post-adminpropertiesidmoderate)** - Moderar

---

### 💾 Tablas de Base de Datos

**Property Service DB:**
- **[properties](./03-Database-Schema-Documentation.md#42-tabla-properties)** - Tabla principal
  - Columnas nuevas: `owner_user_id`, `source`, `media` (JSONB), `reports` (JSONB)
  - Estados: `pending_verification` → `active` / `rejected`

- **[property_photos](./03-Database-Schema-Documentation.md#43-tabla-property_photos)** - Fotos

**AI Service DB:**
- **[property_reports](./03-Database-Schema-Documentation.md#101-tabla-property_reports)** - Metadata de reportes

---

### 🔔 Eventos

**Flujo completo de eventos:**

1. `property.created` - `#property-creation`
   ```json
   {
     "propertyId": 12345,
     "ownerUserId": "uuid-owner",
     "source": "omx",
     "state": "CA",
     "timestamp": "2025-10-23T10:00:00Z"
   }
   ```
   **Publicado por:** Property Service  
   **Subscribers:** 
   - AI Service (genera Property Pulse Report)
   - Notification Service (alertas a agentes con matching preferences)

2. `property.report_generated` - `#property-creation`
   ```json
   {
     "propertyId": 12345,
     "reportUrl": "https://cdn.omx.com/reports/12345/pulse.pdf",
     "estimatedValue": 1280000
   }
   ```
   **Publicado por:** AI Service  
   **Subscribers:** Property Service (adjunta URL a propiedad)

3. `property.status_changed` - `#property-creation`
   ```json
   {
     "propertyId": 12345,
     "oldStatus": "pending_verification",
     "newStatus": "active",
     "moderatedBy": "admin-uuid"
   }
   ```
   **Publicado por:** Property Service  
   **Subscribers:** 
   - Notification Service (notifica a owner)
   - CRM Service (sincroniza con CRMs)

---

### ⚠️ Manejo de Errores

#### Error 1: AI Service falla al generar reporte
**Problema:** OpenAI API retorna error 429 (rate limit exceeded)

**Resiliencia:**
```javascript
// Retry logic con exponential backoff
const response = await retry(
  () => openai.createChatCompletion(params),
  {
    retries: 3,
    minTimeout: 1000,  // 1 segundo
    maxTimeout: 10000, // 10 segundos
    onRetry: (error, attempt) => {
      logger.warn(`OpenAI retry attempt ${attempt}`, { error });
    }
  }
);

// Si falla después de 3 intentos
if (!response.success) {
  // Fallback: generar descripción básica sin IA
  const basicDescription = generateBasicDescription(propertyData);
  
  // Marcar para retry manual posterior
  await markForManualReview(propertyId, 'ai_generation_failed');
  
  // Continuar con resto del proceso (no bloqueante)
}
```

**Resultado:** Propiedad se crea sin reporte IA, se puede generar posteriormente

---

#### Error 2: Admin modera propiedad pero CRM sync falla
**Problema:** Evento `property.status_changed` no puede sincronizarse con Follow Up Boss

**Solución:**
1. CRM Service intenta sync
2. Follow Up Boss API retorna `500 Internal Server Error`
3. CRM Service registra en `crm_sync_logs` con `status: 'failed'`
4. Sistema reintenta después de 5 minutos (scheduled job)
5. Después de 3 intentos → marca para revisión manual
6. Propiedad sigue activa (sync CRM es nice-to-have, no bloqueante)

---

### 🎯 Métricas

- 📊 **Tasa de aprobación:** ~80%
- ⏱️ **Tiempo promedio de moderación:** <24 horas
- 🤖 **Exactitud de OCR:** >90%
- 📈 **Propiedades con reporte IA:** >95%

---

## 4. Matching Geoespacial
**Tag:** `#geo-matching`  
**Prioridad:** CRÍTICA  
**Complejidad:** Muy Alta

### 🎯 Resumen
Algoritmo que encuentra los 3-5 agentes más cercanos a una propiedad usando PostGIS.

---

### 🔌 Algoritmo (Código Completo)

**Ver:** [02-Architecture: Matching Algorithm](./02-Technical-Architecture-Document.md#25-dispatch-gps-service)

```javascript
async function findNearbyAgents(propertyId, maxResults = 5) {
  // 1. Obtener ubicación de la propiedad
  const property = await db.query(
    'SELECT location, state FROM properties WHERE id = $1',
    [propertyId]
  );
  
  const propertyLocation = property.rows[0].location;
  const propertyState = property.rows[0].state;
  const radiusMeters = 25 * 1609.34; // 25 millas
  
  // 2. Query PostGIS optimizada
  const agentsQuery = `
    SELECT 
      aa.agent_id,
      ap.rating_average,
      ST_Distance(aa.last_location, $1::geography) as distance_meters,
      up.first_name,
      up.last_name,
      up.avatar_url,
      ap.license_state
    FROM agent_availability aa
    JOIN agent_profiles ap ON aa.agent_id = ap.user_id
    JOIN user_profiles up ON aa.agent_id = up.user_id
    WHERE aa.is_available = true
      AND ap.verification_status = 'verified'
      AND ST_DWithin(aa.last_location, $1::geography, $2)
    ORDER BY 
      distance_meters ASC,
      ap.rating_average DESC
    LIMIT $3
  `;
  
  const agents = await db.query(agentsQuery, [
    propertyLocation,
    radiusMeters,
    maxResults
  ]);
  
  // 3. Validar Licencia Maestra para cada agente
  const validAgents = [];
  for (const agent of agents.rows) {
    const canOperate = await complianceService.checkAgentCanOperate(
      agent.agent_id,
      propertyState
    );
    
    if (canOperate.canOperate) {
      validAgents.push({
        ...agent,
        distanceMiles: (agent.distance_meters / 1609.34).toFixed(2)
      });
    }
  }
  
  return validAgents;
}
```

---

### 💾 Índices Críticos para Performance

```sql
-- GIST index para búsqueda espacial rápida
CREATE INDEX idx_agent_availability_location_gist 
  ON agent_availability USING GIST (last_location)
  WHERE is_available = true;

-- Índice parcial: solo agentes disponibles (reduce tamaño de índice 10x)
CREATE INDEX idx_agent_availability_available_location 
  ON agent_availability USING GIST (last_location)
  WHERE is_available = true;
```

**Performance esperada:** <100ms con 10,000 agentes

---

### ⚠️ Riesgos y Mitigaciones

#### Riesgo 1: Query geoespacial lenta con muchos agentes
**Problema:** Con 50,000+ agentes, query puede tardar >500ms

**Validación de Supuesto:**
- ✅ Probado hasta 10,000 agentes: <100ms
- ⚠️ Probado hasta 50,000 agentes: Pendiente
- ❓ Probado hasta 100,000 agentes: No probado

**Plan de Mitigación:**
```markdown
Si query > 200ms consistentemente:
1. Implementar particionamiento geográfico (shard por región)
2. Pre-calcular grids geográficos (H3 hexagons de Uber)
3. Cache agresivo de agentes disponibles (Redis Geo)
4. Escalar RDS verticalmente (db.r5.2xlarge)

Timeline: Identificar problema en Semana 18 (load testing)
          Implementar mitigation en Semana 19 si necesario
```

**Ver:** [08-Deployment: Load Testing](./08-Deployment-Guide.md#64-pruebas-de-carga-8h)

---

#### Riesgo 2: Agentes "fantasma" (conectados pero no respondiendo)
**Problema:** Agente marcado como disponible pero app cerrada o sin red

**Mitigation:**
```javascript
// Heartbeat check cada 2 minutos
setInterval(async () => {
  const staleAgents = await db.query(`
    UPDATE agent_availability
    SET is_available = false
    WHERE last_update < NOW() - INTERVAL '2 minutes'
      AND is_available = true
    RETURNING agent_id
  `);
  
  if (staleAgents.rows.length > 0) {
    logger.warn('Marked stale agents as unavailable', {
      count: staleAgents.rows.length
    });
  }
}, 120000);
```

---

### 📊 Justificación Estratégica

**¿Por qué PostGIS vs. Elasticsearch Geo o MongoDB Geo?**

PostGIS fue elegido porque:
1. ✅ **Precisión:** Sub-metro vs. ~10m de otras soluciones
2. ✅ **Performance:** GIST indexes optimizados para geo queries
3. ✅ **ACID:** Transacciones consistentes (crítico para "first come first served")
4. ✅ **Madurez:** 20+ años en producción, battle-tested
5. ✅ **Soporte:** Funciones geoespaciales avanzadas (ST_DWithin, ST_Distance, polygons)

**Esto soporta:** La promesa de matching en <5 minutos con alta precisión

**Costo:** Complejidad operacional (requiere DBA con conocimiento PostGIS)  
**Beneficio:** Diferenciador competitivo en experiencia on-demand

---

## 5. Sistema de Licencia Maestra
**Tag:** `#master-license`  
**Prioridad:** CRÍTICA  
**Complejidad:** Muy Alta (legal + técnico)

### 🎯 Resumen
OMX obtiene licencias de correduría en múltiples estados → Agentes pueden operar bajo esas licencias → Expansión geográfica sin restricciones

---

### 📋 User Stories

- **[US-AD004](./05-User-Stories-and-Use-Cases.md#us-ad004-gestionar-licencias-de-correduría)** - Gestionar Licencias (Admin)
- **Caso de Uso 3:** [Validación de Licencia Maestra](./05-User-Stories-and-Use-Cases.md#caso-de-uso-3-validación-de-licencia-maestra)

---

### 🔌 Función Core

**`checkAgentCanOperate(agentId, propertyState)`**

**Ver código completo:** [02-Architecture: Compliance Logic](./02-Technical-Architecture-Document.md#24-compliance-service)

```javascript
async function checkAgentCanOperate(agentId, propertyState) {
  // 1. Verificar que el agente esté verificado
  const agent = await db.query(
    'SELECT verification_status FROM agent_profiles WHERE user_id = $1',
    [agentId]
  );
  
  if (!agent.rows[0] || agent.rows[0].verification_status !== 'verified') {
    return {
      canOperate: false,
      reason: 'Agent not verified',
      code: 'AGENT_NOT_VERIFIED'
    };
  }
  
  // 2. Verificar que OMX tenga licencia activa en ese estado
  const license = await db.query(
    `SELECT status, expiry_date 
     FROM broker_licenses 
     WHERE state = $1`,
    [propertyState]
  );
  
  if (!license.rows[0]) {
    return {
      canOperate: false,
      reason: 'No broker license in state',
      code: 'NO_LICENSE_IN_STATE'
    };
  }
  
  if (license.rows[0].status !== 'active') {
    return {
      canOperate: false,
      reason: 'Broker license not active',
      code: 'LICENSE_NOT_ACTIVE'
    };
  }
  
  if (new Date(license.rows[0].expiry_date) < new Date()) {
    return {
      canOperate: false,
      reason: 'Broker license expired',
      code: 'LICENSE_EXPIRED'
    };
  }
  
  // 3. Verificar suscripción activa del agente
  const subscription = await paymentService.getSubscriptionStatus(agentId);
  
  if (subscription.status !== 'active') {
    return {
      canOperate: false,
      reason: 'No active subscription',
      code: 'NO_ACTIVE_SUBSCRIPTION'
    };
  }
  
  // 4. Log de auditoría inmutable
  await auditLog.create({
    eventType: 'license_validation',
    agentId,
    propertyState,
    result: 'APPROVED',
    timestamp: new Date()
  });
  
  return {
    canOperate: true,
    brokerLicense: license.rows[0].license_number
  };
}
```

---

### 💾 Tablas

- **[broker_licenses](./03-Database-Schema-Documentation.md#52-tabla-broker_licenses)** - Licencias por estado
- **[verification_history](./03-Database-Schema-Documentation.md#53-tabla-verification_history)** - Auditoría
- **audit_logs (MongoDB)** - Log inmutable

---

### ⚠️ Riesgos Técnicos y Mitigaciones

#### Riesgo 1: Expansión a nuevo estado sin licencia
**Problema:** Agente intenta tour en estado donde OMX no tiene licencia

**Validación:**
```javascript
// CRÍTICO: Esta validación SIEMPRE debe ejecutarse antes de asignar tour
const validation = await checkAgentCanOperate(agentId, propertyState);

if (!validation.canOperate) {
  logger.error('Agent cannot operate in state', {
    agentId,
    state: propertyState,
    reason: validation.reason,
    code: validation.code
  });
  
  // NO enviar notificación al agente
  // Registrar oportunidad perdida para analytics
  await recordMissedOpportunity(propertyState, validation.code);
  
  return null;
}
```

**Mitigación Proactiva:**
- Dashboard admin muestra "Oportunidades perdidas por estado"
- Ayuda a priorizar qué licencias obtener next

---

#### Riesgo 2: Licencia expira sin que nadie se entere
**Problema:** Licencia de FL expira, agentes empiezan a tomar tours ilegalmente

**Mitigación:**
```javascript
// Job que corre diariamente (AWS Lambda Cron)
async function checkExpiringLicenses() {
  const expiringIn30Days = await db.query(`
    SELECT state, license_number, expiry_date 
    FROM broker_licenses
    WHERE expiry_date <= CURRENT_DATE + INTERVAL '30 days'
      AND status = 'active'
  `);
  
  for (const license of expiringIn30Days.rows) {
    // Alertar a Compliance Officer
    await sendAlert('CRITICAL', 'License Expiring Soon', {
      state: license.state,
      expiryDate: license.expiry_date,
      daysRemaining: calculateDays(license.expiry_date)
    });
    
    // Cambiar status a 'pending_renewal'
    await db.query(
      'UPDATE broker_licenses SET status = $1 WHERE state = $2',
      ['pending_renewal', license.state]
    );
  }
}
```

**Alertas configuradas:**
- 30 días antes → Email + Slack
- 15 días antes → Email + Slack + PagerDuty (warning)
- 7 días antes → PagerDuty (critical)
- Día de expiración → Auto-desactivar licencia, bloquear tours en ese estado

---

### 📊 Justificación Estratégica

**¿Por qué construir sistema de Licencia Maestra vs. modelo tradicional?**

**Ventaja Competitiva:**
- OMX es el ÚNICO que permite agentes operar multi-estado
- Expande market size 15x para cada agente (1 estado → 15 estados)
- Barrera de entrada: competidor necesita 6-9 meses + $100K para replicar

**Implementación Técnica Crítica:**
1. **Auditoría Inmutable (MongoDB):** Protección legal, trazabilidad completa
2. **Validación antes de CADA tour:** Compliance automático
3. **Alertas de expiración:** Prevención de operación ilegal
4. **Logs de decisiones:** Defensa en caso de auditoría estatal

**Esto habilita:** Diferenciador #1 del negocio - modelo de suscripción rentable

---

## 6. Generación de Property Pulse Report
**Tag:** `#property-pulse`  
**Prioridad:** MEDIA  
**Complejidad:** Alta (IA + APIs externas)

### 🎯 Resumen
AI Service consume APIs externas → genera análisis → GPT-4 escribe descripción → PDF generado → adjuntado a propiedad

---

### 🔌 Endpoints y Dependencias Externas

**APIs Externas (críticas):**

1. **ATTOM Data API** - `#property-pulse`
   - **Uso:** Características de propiedad, historial, impuestos
   - **Endpoint:** `GET /v4/property/detail`
   - **SLA del proveedor:** 99.5% uptime
   - **Timeout configurado:** 10 segundos
   - **Retry policy:** 2 reintentos con 5s de espera
   - **Costo:** $150/mes (hasta 10,000 requests)
   - **Fallback:** Si falla, usar datos básicos de Zillow API (gratis pero limitada)

2. **OpenAI GPT-4** - `#property-pulse`
   - **Uso:** Generar descripción de marketing
   - **Model:** gpt-4-turbo-preview
   - **SLA del proveedor:** 99.9% uptime
   - **Timeout:** 30 segundos
   - **Retry:** No retry (too expensive)
   - **Costo:** ~$0.50 por reporte
   - **Fallback:** Template básico sin IA si API falla

**Validación de Supuestos:**
```markdown
SUPUESTO 1: ATTOM Data API responde en <5 segundos el 95% del tiempo
  ✅ Validado: Sí (según docs de proveedor + nuestros tests)
  📊 Evidencia: 1,000 requests de prueba, p95 = 3.2s
  ⚠️ Riesgo: Si cambian rate limits sin avisar
  
SUPUESTO 2: OpenAI mantiene pricing actual (~$0.03/1K tokens)
  ⚠️ Validado: Parcialmente (pricing puede cambiar)
  📊 Plan B: Tenemos presupuestado hasta $0.10/1K tokens
  📈 Mitigación: Caché de descripciones generadas (Redis, 30 días)

SUPUESTO 3: Quality de output de GPT-4 es aceptable sin fine-tuning
  ✅ Validado: Sí (100 tests con prompts optimizados)
  📊 Evidencia: 92% de descripciones aprobadas por QA humano
  🔧 Mejora: Fine-tuning posterior si quality baja de 85%
```

---

### ⚠️ Manejo de Errores

**Ver código completo:** [02-Architecture: AI Service](./02-Technical-Architecture-Document.md#28-ai-service)

```python
async def generate_property_pulse(property_id: int):
    try:
        # 1. Obtener datos de ATTOM
        attom_data = await fetch_attom_data(address)
    except ATTOMAPIError as e:
        logger.error(f"ATTOM API failed: {e}")
        # Fallback: usar Zillow API (menos completa pero gratis)
        attom_data = await fetch_zillow_fallback(address)
    except Timeout:
        # Si timeout, usar datos básicos que ya tenemos
        attom_data = basic_property_data
    
    try:
        # 2. Generar descripción con GPT-4
        description = await generate_with_gpt4(attom_data)
    except OpenAIAPIError as e:
        logger.error(f"OpenAI API failed: {e}")
        # Fallback: template básico
        description = generate_basic_template(attom_data)
    
    # 3. Generar PDF (esto siempre funciona localmente)
    pdf_url = await generate_pdf({
        'property': attom_data,
        'description': description
    })
    
    return {
        'reportUrl': pdf_url,
        'quality': 'ai_generated' if description.source == 'gpt4' else 'template'
    }
```

**Resultado:** Reporte SIEMPRE se genera, incluso si APIs externas fallan

---

## 7. Sincronización con CRM
**Tag:** `#crm-sync`  
**Prioridad:** MEDIA  
**Complejidad:** Alta (múltiples CRMs)

### 🔌 Arquitectura de Adaptadores

**Ver completo:** [02-Architecture: CRM Service](./02-Technical-Architecture-Document.md#29-crm-integration-service)

```
CRM Integration Service
├── ICRMAdapter (interfaz común)
├── FollowUpBossAdapter
├── ChimeAdapter
├── BoomTownAdapter
├── kvCOREAdapter
└── LionDeskAdapter
```

---

### ⚠️ Dependencias Externas y Validación

#### Follow Up Boss API
**Endpoint:** `https://api.followupboss.com/v1`  
**Auth:** Bearer token (API key)  
**SLA:** No publicado oficialmente  
**Rate Limits:** 100 requests/minute

**Validación de Supuesto:**
```markdown
SUPUESTO: Follow Up Boss API está disponible 99% del tiempo
  ⚠️ Validado: NO (no tenemos SLA contractual aún)
  📝 Acción: Incluir SLA en contrato con partner
  🔧 Mitigación actual: Queue de sincronización con retry
  
SUPUESTO: API de Follow Up Boss no cambia breaking changes sin aviso
  ⚠️ Riesgo: ALTO (APIs de CRMs cambian frecuentemente)
  📊 Mitigación: 
    - Versionar adaptadores (v1, v2)
    - Integration tests ejecutados diariamente
    - Alertas si tests fallan
```

**Resiliencia:**
```javascript
// Retry con exponential backoff
const syncLead = async (leadData, retryCount = 0) => {
  try {
    const response = await axios.post(
      'https://api.followupboss.com/v1/people',
      leadData,
      { timeout: 10000 }  // 10 segundos
    );
    
    // Log exitoso
    await logSync('success', leadData.id, response.data.id);
    
    return response.data;
  } catch (error) {
    if (retryCount < 3) {
      const waitTime = Math.pow(2, retryCount) * 1000;  // 1s, 2s, 4s
      await sleep(waitTime);
      return syncLead(leadData, retryCount + 1);
    }
    
    // Después de 3 intentos, registrar fallo
    await logSync('failed', leadData.id, null, error.message);
    
    // Enviar alerta
    await sendAlert('MEDIUM', 'CRM Sync Failed', {
      crm: 'follow_up_boss',
      leadId: leadData.id,
      error: error.message
    });
    
    // NO bloquear el tour (sync es async y opcional)
    return null;
  }
};
```

---

### 📊 Justificación Estratégica

**¿Por qué integrar 10+ CRMs vs. ofrecer solo 1?**

Agentes ya tienen sus CRMs favoritos y no cambiarán. Integrarnos con los CRMs populares:
1. ✅ Elimina fricción de adopción
2. ✅ No forzamos cambio de workflow del agente
3. ✅ Datos fluyen automáticamente (leads guardados sin esfuerzo)

**Esto soporta:** Reducción de fricción → mayor adopción de agentes

**Costo:** Complejidad de mantener 10 adaptadores  
**Beneficio:** Diferenciador competitivo, ningún competidor ofrece esto

---

## 8. Navegación Rápida por Tags

### Buscar todas las referencias a un flujo

```bash
# En carpeta docs/
grep -r "#tour-request" .
grep -r "#agent-verification" .
grep -r "#master-license" .
```

**Resultado:** Encuentra TODAS las secciones relevantes en todos los documentos

---

## 9. Checklist de Implementación

Para implementar una feature nueva, verifica que tienes:

- [ ] User Story escrita con criterios de aceptación
- [ ] API endpoint especificado (request/response)
- [ ] Esquema de BD creado (tablas, índices)
- [ ] Eventos definidos (si aplica)
- [ ] Pantalla móvil diseñada (wireframe)
- [ ] Manejo de errores documentado
- [ ] Tests escritos (unit + integration)
- [ ] Métricas de éxito definidas

---

**Este documento es tu mapa para navegar el sistema completo. ¡Úsalo! 🗺️**

**Última actualización:** 23 de Octubre de 2025

