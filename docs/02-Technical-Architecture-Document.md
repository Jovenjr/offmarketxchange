# Documento de Arquitectura Técnica
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Autor:** OMX Architecture Team

---

## 1. Visión General de la Arquitectura

### 1.1 Principios Arquitectónicos

1. **Microservicios Desacoplados:** Cada servicio es independiente, deployable separadamente
2. **Event-Driven:** Comunicación asíncrona vía eventos para escalabilidad
3. **Cloud-Native:** Diseñado para Kubernetes, auto-escalable
4. **API-First:** Todas las funcionalidades expuestas vía APIs RESTful
5. **Security by Design:** Autenticación, autorización y encriptación en cada capa
6. **Data Sovereignty:** Cada servicio posee su propia base de datos (Database per Service)

### 1.2 Diagrama de Alto Nivel

```
┌─────────────────────────────────────────────────────────────────┐
│                         API GATEWAY                              │
│                    (Kong / AWS API Gateway)                      │
│                  Routing, Auth, Rate Limiting                    │
└──────────────┬──────────────────────────────────────────────────┘
               │
               ├──────────────────────────────────────────────────┐
               │                                                   │
    ┌──────────▼─────────┐                          ┌─────────────▼──────────┐
    │   Auth Service     │                          │    User Service        │
    │   (Node.js)        │                          │    (Node.js)           │
    │   Port: 3001       │                          │    Port: 3002          │
    │   - JWT            │                          │    - Perfiles          │
    │   - Roles          │                          │    - Preferencias      │
    └────────────────────┘                          └────────────────────────┘
               │                                                   │
    ┌──────────▼─────────────────────────────────────────────────▼──────────┐
    │                       PostgreSQL + PostGIS                             │
    │                     (Databases Separadas por Servicio)                 │
    └────────────────────────────────────────────────────────────────────────┘
               │
    ┌──────────▼─────────┬──────────────────┬─────────────────────┐
    │                    │                  │                     │
┌───▼──────────────┐ ┌──▼───────────────┐ ┌▼──────────────────┐ ┌▼─────────────────┐
│ Property Service │ │ Compliance       │ │ Dispatch-GPS      │ │ Notification     │
│ (Node.js)        │ │ Service          │ │ Service           │ │ Service          │
│ Port: 3003       │ │ (Node.js)        │ │ (Node.js+WS)      │ │ (Node.js)        │
│ - CRUD Props     │ │ Port: 3004       │ │ Port: 3005        │ │ Port: 3006       │
│ - PostGIS Search │ │ - Verificación   │ │ - WebSockets      │ │ - Email/SMS      │
│ - Moderación     │ │ - Lic. Maestra   │ │ - Matching        │ │ - Templates      │
└──────────────────┘ └──────────────────┘ └───────────────────┘ └──────────────────┘
        │                      │                      │                    │
        │              ┌───────▼──────────────────────▼────────────────────▼────┐
        │              │              Event Bus (AWS SNS/SQS)                    │
        │              │      property.created, tour.accepted, agent.verified    │
        │              └────────────────────────────────────────────────────────┘
        │                                   │
┌───────▼──────────┐           ┌───────────▼──────────┐      ┌──────────────────┐
│ AI Service       │           │ CRM Integration      │      │ Payment Service  │
│ (Python/FastAPI) │           │ Service (Node.js)    │      │ (Node.js)        │
│ Port: 3007       │           │ Port: 3008           │      │ Port: 3009       │
│ - Property Pulse │           │ - Adaptadores CRM    │      │ - Stripe         │
│ - ML Matching    │           │ - Webhooks           │      │ - Suscripciones  │
└──────────────────┘           └──────────────────────┘      └──────────────────┘
```

---

## 2. Microservicios Detallados

### 2.1 Auth Service

**Responsabilidad:** Autenticación, autorización y gestión de sesiones

**Tecnología:** Node.js + Express + JWT

**Base de Datos:** PostgreSQL (`omx_auth`)

**Endpoints Principales:**
```
POST   /auth/register         - Registro de usuario
POST   /auth/login            - Login (retorna JWT)
POST   /auth/logout           - Invalidar JWT
GET    /auth/verify           - Verificar validez de JWT
POST   /auth/refresh          - Renovar JWT con refresh token
POST   /auth/forgot-password  - Solicitar reset de contraseña
POST   /auth/reset-password   - Resetear contraseña con token
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('agent', 'buyer', 'admin', 'broker')),
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    verification_token VARCHAR(255),
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
```

**Lógica de Negocio:**
- Passwords hasheados con bcrypt (12 rounds)
- JWT payload: `{ userId, email, role, iat, exp }`
- Access token: 24h de expiración
- Refresh token: 30 días de expiración
- Rate limiting: máx 5 intentos de login en 15 minutos

---

### 2.2 User Service

**Responsabilidad:** Gestión de perfiles de usuarios (agentes y compradores)

**Tecnología:** Node.js + Express

**Base de Datos:** PostgreSQL (`omx_users`)

**Endpoints Principales:**
```
GET    /users/profile           - Obtener perfil propio
PUT    /users/profile           - Actualizar perfil
POST   /users/profile/avatar    - Subir foto de perfil
GET    /users/:id               - Obtener perfil público (agente)
GET    /users/agents/search     - Buscar agentes (admin)
PUT    /users/preferences       - Actualizar preferencias de notificación
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    bio TEXT,
    location VARCHAR(200),
    timezone VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla específica para agentes
CREATE TABLE agent_profiles (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    license_number VARCHAR(50) NOT NULL,
    license_state VARCHAR(2) NOT NULL,
    broker_id UUID,
    verification_status VARCHAR(20) DEFAULT 'pending' 
        CHECK (verification_status IN ('pending', 'verified', 'rejected', 'expired')),
    specializations TEXT[], -- Array de áreas de especialización
    years_experience INT,
    rating_average DECIMAL(3,2) DEFAULT 0.00,
    rating_count INT DEFAULT 0,
    is_available BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla específica para compradores
CREATE TABLE buyer_profiles (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    budget_min DECIMAL(12,2),
    budget_max DECIMAL(12,2),
    preferred_property_types TEXT[],
    preferred_locations JSONB, -- [{city, state, radius}]
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Preferencias de notificación
CREATE TABLE notification_preferences (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    email_enabled BOOLEAN DEFAULT true,
    sms_enabled BOOLEAN DEFAULT false,
    push_enabled BOOLEAN DEFAULT true,
    frequency VARCHAR(20) DEFAULT 'instant' 
        CHECK (frequency IN ('instant', 'daily', 'weekly')),
    property_alerts BOOLEAN DEFAULT true,
    tour_alerts BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_profiles_verification_status ON agent_profiles(verification_status);
CREATE INDEX idx_agent_profiles_license_state ON agent_profiles(license_state);
```

---

### 2.3 Property Service

**Responsabilidad:** CRUD de propiedades off-market, búsqueda geoespacial

**Tecnología:** Node.js + Express + PostGIS

**Base de Datos:** PostgreSQL (`omx_properties`) con extensión PostGIS

**Endpoints Principales:**
```
POST   /properties                    - Crear propiedad
GET    /properties/:id                - Obtener detalle
PUT    /properties/:id                - Actualizar propiedad
DELETE /properties/:id                - Archivar propiedad (soft delete)
GET    /properties/search             - Búsqueda geoespacial
POST   /properties/:id/photos         - Subir fotos
GET    /properties/my-properties      - Mis propiedades (agente)
POST   /admin/properties/:id/moderate - Aprobar/rechazar (admin)
PUT    /properties/:id/reports        - Adjuntar Property Pulse Report (IA)
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE properties (
    id SERIAL PRIMARY KEY,
    owner_user_id UUID NOT NULL,
    source VARCHAR(20) NOT NULL DEFAULT 'omx' 
        CHECK (source IN ('omx', 'swo', 'investors_deck')),
    agent_id UUID,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    property_type VARCHAR(20) NOT NULL 
        CHECK (property_type IN ('land', 'single_family', 'multi_family', 'commercial')),
    price DECIMAL(12,2) NOT NULL,
    address VARCHAR(200) NOT NULL,
    city VARCHAR(50) NOT NULL,
    state VARCHAR(2) NOT NULL,
    zip_code VARCHAR(10) NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    bedrooms INT,
    bathrooms DECIMAL(3,1),
    sqft INT,
    lot_size DECIMAL(10,2),
    year_built INT,
    media JSONB, -- [{type: 'image', url: 's3-url', order: 1}]
    features JSONB, -- ['pool', 'garage', 'renovated']
    reports JSONB, -- {property_pulse_url: 's3-pdf', comps_analysis: {...}}
    status VARCHAR(20) DEFAULT 'pending_verification' 
        CHECK (status IN ('pending_verification', 'active', 'rejected', 'under_contract', 'sold')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE property_photos (
    id SERIAL PRIMARY KEY,
    property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
    photo_url VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    order_index INT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Índices espaciales (PostGIS)
CREATE INDEX idx_properties_location_gist ON properties USING GIST (location);
CREATE INDEX idx_properties_owner_user_id ON properties(owner_user_id);
CREATE INDEX idx_properties_source ON properties(source);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_property_type ON properties(property_type);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_state ON properties(state);
CREATE INDEX idx_properties_media ON properties USING GIN (media);
CREATE INDEX idx_properties_reports ON properties USING GIN (reports);
```

**Lógica de Búsqueda Geoespacial:**
```javascript
// Ejemplo: Encontrar propiedades en radio de 10 millas
const radiusMeters = 10 * 1609.34; // 10 millas a metros

const query = `
  SELECT p.*, 
         ST_Distance(p.location, ST_GeogFromText($1)) as distance_meters
  FROM properties p
  WHERE p.status = 'active'
    AND p.is_active = true
    AND ST_DWithin(p.location, ST_GeogFromText($1), $2)
  ORDER BY distance_meters ASC
  LIMIT $3
`;

const point = `POINT(${longitude} ${latitude})`;
const results = await db.query(query, [point, radiusMeters, limit]);
```

---

### 2.4 Compliance Service

**Responsabilidad:** Verificación de agentes, gestión de licencia maestra, auditoría

**Tecnología:** Node.js + Express + MongoDB (auditoría)

**Bases de Datos:** 
- PostgreSQL (`omx_compliance`)
- MongoDB (`omx_audit`)

**Endpoints Principales:**
```
POST   /verification/upload-documents      - Subir licencia e ID
GET    /verification/status                - Estado de verificación
GET    /admin/verification/queue           - Cola de verificaciones pendientes
POST   /admin/agents/:id/approve           - Aprobar agente
POST   /admin/agents/:id/reject            - Rechazar agente
GET    /admin/broker-licenses              - Listar licencias de correduría
POST   /admin/broker-licenses              - Crear licencia
PUT    /admin/broker-licenses/:id          - Actualizar licencia
GET    /compliance/check-agent-can-operate - Validar si agente puede operar
```

**Esquema PostgreSQL:**
```sql
CREATE TABLE agent_documents (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    document_type VARCHAR(50) NOT NULL 
        CHECK (document_type IN ('license', 'government_id', 'proof_of_insurance')),
    document_url VARCHAR(500) NOT NULL,
    extracted_data JSONB, -- Datos extraídos por OCR
    uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE broker_licenses (
    id SERIAL PRIMARY KEY,
    state VARCHAR(2) NOT NULL UNIQUE,
    license_number VARCHAR(100) NOT NULL,
    license_holder_name VARCHAR(200) NOT NULL,
    expiry_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'pending_renewal', 'expired')),
    document_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE verification_history (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    reviewed_by UUID, -- admin user_id
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_documents_agent_id ON agent_documents(agent_id);
CREATE INDEX idx_broker_licenses_state ON broker_licenses(state);
CREATE INDEX idx_verification_history_agent_id ON verification_history(agent_id);
```

**Esquema MongoDB (Auditoría Inmutable):**
```javascript
// Colección: audit_logs
{
  _id: ObjectId,
  event_type: 'agent_verified', // agent_verified, license_added, tour_completed
  entity_type: 'agent', // agent, property, tour, license
  entity_id: 'uuid',
  actor_id: 'uuid', // quien realizó la acción
  actor_role: 'admin',
  action: 'APPROVE',
  metadata: {
    agent_id: 'uuid',
    license_number: 'ABC123',
    state: 'CA'
  },
  ip_address: '192.168.1.1',
  timestamp: ISODate('2025-10-23T10:00:00Z')
}
```

**Lógica de Licencia Maestra:**
```javascript
async function checkAgentCanOperate(agentId, propertyState) {
  // 1. Verificar que el agente esté verificado
  const agent = await db.query(
    'SELECT verification_status FROM agent_profiles WHERE user_id = $1',
    [agentId]
  );
  
  if (agent.verification_status !== 'verified') {
    return { canOperate: false, reason: 'Agent not verified' };
  }
  
  // 2. Verificar que OMX tenga licencia activa en ese estado
  const license = await db.query(
    'SELECT status, expiry_date FROM broker_licenses WHERE state = $1',
    [propertyState]
  );
  
  if (!license || license.status !== 'active' || license.expiry_date < new Date()) {
    return { canOperate: false, reason: 'No active broker license in state' };
  }
  
  // 3. Verificar suscripción activa del agente
  const subscription = await paymentService.getSubscriptionStatus(agentId);
  
  if (subscription.status !== 'active') {
    return { canOperate: false, reason: 'No active subscription' };
  }
  
  return { canOperate: true };
}
```

---

### 2.5 Dispatch-GPS Service

**Responsabilidad:** Matching geoespacial, tracking en tiempo real, gestión de tours

**Tecnología:** Node.js + Express + Socket.io + PostGIS

**Base de Datos:** PostgreSQL (`omx_dispatch`)

**Protocolos:**
- REST API para solicitud de tours
- WebSockets (Socket.io) para tracking GPS en tiempo real

**Endpoints REST:**
```
POST   /tours/request              - Solicitar tour
GET    /tours/:id                  - Estado del tour
PUT    /tours/:id/accept           - Agente acepta tour
PUT    /tours/:id/complete         - Finalizar tour
POST   /tours/:id/rate             - Calificar tour
GET    /agents/nearby              - Agentes disponibles cerca
```

**Eventos WebSocket:**
```javascript
// Cliente → Servidor
'agent:location_update'  // Agente envía GPS cada 30s
'agent:availability'     // Agente cambia disponibilidad
'tour:accept'            // Agente acepta tour

// Servidor → Cliente
'tour:request'           // Nueva solicitud de tour
'tour:accepted'          // Tour aceptado por otro agente
'tour:cancelled'         // Tour cancelado
'agent:location'         // Ubicación de agente (para comprador)
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE tours (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id INTEGER REFERENCES properties(id),
    buyer_id UUID NOT NULL,
    agent_id UUID,
    status VARCHAR(20) DEFAULT 'pending' 
        CHECK (status IN ('pending', 'matched', 'in_progress', 'completed', 'cancelled')),
    requested_time TIMESTAMP,
    scheduled_time TIMESTAMP,
    accepted_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    buyer_rating INT CHECK (buyer_rating >= 1 AND buyer_rating <= 5),
    buyer_comment TEXT,
    agent_notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE agent_locations (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    accuracy DECIMAL(10,2), -- en metros
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE TABLE agent_availability (
    agent_id UUID PRIMARY KEY,
    is_available BOOLEAN DEFAULT false,
    last_location GEOGRAPHY(POINT, 4326),
    last_update TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tours_buyer_id ON tours(buyer_id);
CREATE INDEX idx_tours_agent_id ON tours(agent_id);
CREATE INDEX idx_tours_status ON tours(status);
CREATE INDEX idx_agent_locations_agent_id ON agent_locations(agent_id);
CREATE INDEX idx_agent_locations_location_gist ON agent_locations USING GIST (location);
CREATE INDEX idx_agent_availability_location_gist ON agent_availability USING GIST (last_location);
```

**Algoritmo de Matching:**
```javascript
async function findNearbyAgents(propertyId, maxResults = 5) {
  // 1. Obtener ubicación de la propiedad
  const property = await db.query(
    'SELECT location, state FROM properties WHERE id = $1',
    [propertyId]
  );
  
  // 2. Buscar agentes disponibles en radio de 25 millas
  const radiusMeters = 25 * 1609.34;
  
  const query = `
    SELECT 
      aa.agent_id,
      ap.rating_average,
      ST_Distance(aa.last_location, $1::geography) as distance_meters,
      up.first_name,
      up.last_name,
      up.avatar_url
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
  
  const agents = await db.query(query, [property.location, radiusMeters, maxResults]);
  
  // 3. Validar licencia maestra para cada agente
  const validAgents = [];
  for (const agent of agents.rows) {
    const canOperate = await complianceService.checkAgentCanOperate(
      agent.agent_id, 
      property.state
    );
    
    if (canOperate.canOperate) {
      validAgents.push(agent);
    }
  }
  
  return validAgents;
}
```

---

### 2.6 Notification Service

**Responsabilidad:** Envío de emails, SMS y push notifications

**Tecnología:** Node.js + Express + SendGrid + Twilio + FCM

**Base de Datos:** PostgreSQL (`omx_notifications`)

**Endpoints:**
```
POST   /notifications/email       - Enviar email
POST   /notifications/sms         - Enviar SMS
POST   /notifications/push        - Enviar push notification
GET    /notifications/history     - Historial de notificaciones
PUT    /notifications/preferences - Actualizar preferencias
POST   /notifications/batch       - Envío masivo (admin)
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE notification_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    channel VARCHAR(20) CHECK (channel IN ('email', 'sms', 'push')),
    subject VARCHAR(200), -- solo para email
    body TEXT NOT NULL,
    variables JSONB, -- {buyer_name, property_address, etc}
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE notification_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    channel VARCHAR(20) NOT NULL,
    template_name VARCHAR(100),
    recipient VARCHAR(255) NOT NULL, -- email o phone
    subject VARCHAR(200),
    body TEXT,
    status VARCHAR(20) DEFAULT 'pending' 
        CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    provider_response JSONB,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notification_log_user_id ON notification_log(user_id);
CREATE INDEX idx_notification_log_status ON notification_log(status);
CREATE INDEX idx_notification_log_created_at ON notification_log(created_at);
```

**Templates Predefinidos:**
```javascript
const templates = {
  welcome_agent: {
    channel: 'email',
    subject: 'Welcome to Agent On Call!',
    body: `Hi {{first_name}}, your account is pending verification...`
  },
  tour_request: {
    channel: 'push',
    body: `New tour request: {{property_address}} - {{distance}} miles away`
  },
  verification_approved: {
    channel: 'email',
    subject: 'Your Agent Account is Verified!',
    body: `Congratulations {{first_name}}! You can now start accepting tours...`
  },
  property_alert: {
    channel: 'email',
    subject: 'New Off-Market Property Matches Your Criteria',
    body: `A new property matching your preferences is now available...`
  }
};
```

---

### 2.7 Payment Service

**Responsabilidad:** Gestión de suscripciones con Stripe

**Tecnología:** Node.js + Express + Stripe SDK

**Base de Datos:** PostgreSQL (`omx_payments`)

**Endpoints:**
```
POST   /payments/create-subscription    - Crear suscripción
GET    /payments/subscription           - Estado de suscripción
PUT    /payments/update-payment-method  - Actualizar tarjeta
POST   /payments/cancel-subscription    - Cancelar suscripción
POST   /payments/stripe-webhook         - Webhook de Stripe
GET    /payments/invoices               - Historial de facturas
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    stripe_customer_id VARCHAR(100) NOT NULL,
    stripe_subscription_id VARCHAR(100) NOT NULL,
    plan_name VARCHAR(50) DEFAULT 'agent_monthly',
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'past_due', 'cancelled', 'incomplete')),
    current_period_start TIMESTAMP,
    current_period_end TIMESTAMP,
    cancel_at_period_end BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES subscriptions(id),
    stripe_invoice_id VARCHAR(100) NOT NULL,
    amount_due DECIMAL(10,2) NOT NULL,
    amount_paid DECIMAL(10,2),
    status VARCHAR(20) CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
    invoice_pdf_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW(),
    paid_at TIMESTAMP
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_invoices_subscription_id ON invoices(subscription_id);
```

**Integración con Stripe:**
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Crear suscripción
async function createSubscription(userId, paymentMethodId) {
  // 1. Crear customer en Stripe
  const customer = await stripe.customers.create({
    payment_method: paymentMethodId,
    email: user.email,
    metadata: { user_id: userId }
  });
  
  // 2. Crear suscripción
  const subscription = await stripe.subscriptions.create({
    customer: customer.id,
    items: [{ price: 'price_agent_monthly_4999' }],
    default_payment_method: paymentMethodId,
    metadata: { user_id: userId }
  });
  
  // 3. Guardar en base de datos
  await db.query(`
    INSERT INTO subscriptions 
    (user_id, stripe_customer_id, stripe_subscription_id, amount, status, current_period_start, current_period_end)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
  `, [userId, customer.id, subscription.id, 49.99, 'active', ...]);
  
  return subscription;
}

// Webhook handler
app.post('/payments/stripe-webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const event = stripe.webhooks.constructEvent(
    req.body, 
    sig, 
    process.env.STRIPE_WEBHOOK_SECRET
  );
  
  switch (event.type) {
    case 'invoice.payment_succeeded':
      await handlePaymentSucceeded(event.data.object);
      break;
    case 'invoice.payment_failed':
      await handlePaymentFailed(event.data.object);
      break;
    case 'customer.subscription.deleted':
      await handleSubscriptionCancelled(event.data.object);
      break;
  }
  
  res.json({ received: true });
});
```

---

### 2.8 AI Service

**Responsabilidad:** Property Pulse Report, matching inteligente, análisis predictivo

**Tecnología:** Python 3.11 + FastAPI + scikit-learn + OpenAI API

**Base de Datos:** PostgreSQL (`omx_ai`)

**Endpoints:**
```
POST   /ai/property-pulse         - Generar Property Pulse Report
POST   /ai/match-properties       - Matching inteligente de propiedades
POST   /ai/predict-interest       - Predecir interés de comprador
POST   /ai/generate-description   - Generar descripción de marketing con GPT-4
```

**Stack de Python:**
```python
# requirements.txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
pandas==2.1.3
scikit-learn==1.3.2
openai==1.3.5
psycopg2-binary==2.9.9
httpx==0.25.1
python-multipart==0.0.6
pydantic==2.5.0
```

**Estructura del Servicio:**
```python
# main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import openai
import pandas as pd

app = FastAPI()

class PropertyPulseRequest(BaseModel):
    property_id: int
    address: str
    city: str
    state: str
    price: float

@app.post("/ai/property-pulse")
async def generate_property_pulse(request: PropertyPulseRequest):
    """
    Genera un Property Pulse Report completo
    """
    # 1. Obtener datos de APIs externas (ATTOM, Zillow)
    property_data = await fetch_property_data(request.address)
    
    # 2. Obtener comparables (comps)
    comps = await find_comparables(
        lat=property_data['latitude'],
        lon=property_data['longitude'],
        property_type=property_data['type'],
        sqft=property_data['sqft']
    )
    
    # 3. Generar descripción de marketing con GPT-4
    marketing_description = await generate_marketing_copy(request)
    
    # 4. Generar PDF
    pdf_url = await generate_pdf_report({
        'property': property_data,
        'comps': comps,
        'description': marketing_description
    })
    
    return {
        "success": True,
        "report_url": pdf_url,
        "comps_count": len(comps),
        "estimated_value": calculate_estimated_value(comps)
    }

async def generate_marketing_copy(property_data):
    """
    Usa OpenAI GPT-4 para generar descripción atractiva
    """
    prompt = f"""
    Generate a compelling real estate listing description for:
    Address: {property_data.address}
    City: {property_data.city}, {property_data.state}
    Price: ${property_data.price:,.0f}
    
    Make it professional, highlight key features, and create urgency.
    """
    
    response = openai.ChatCompletion.create(
        model="gpt-4",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=500
    )
    
    return response.choices[0].message.content
```

---

### 2.9 CRM Integration Service

**Responsabilidad:** Adaptadores para CRMs del sector inmobiliario

**Tecnología:** Node.js + Express

**Base de Datos:** PostgreSQL (`omx_crm`)

**Arquitectura de Adaptadores:**
```
services/crm-integration-service/
├── adapters/
│   ├── ICRMAdapter.js           # Interface común
│   ├── follow-up-boss.js        # Adaptador Follow Up Boss
│   ├── chime.js                 # Adaptador Chime
│   ├── boomtown.js              # Adaptador BoomTown
│   ├── kvcore.js                # Adaptador kvCORE
│   └── liondesk.js              # Adaptador LionDesk
└── routes/
    └── crm.js
```

**Interface Común (ICRMAdapter.js):**
```javascript
class ICRMAdapter {
  /**
   * Conectar CRM del agente (OAuth flow)
   */
  async connect(userId, credentials) {
    throw new Error('Not implemented');
  }
  
  /**
   * Sincronizar propiedad al CRM
   */
  async syncProperty(userId, propertyData) {
    throw new Error('Not implemented');
  }
  
  /**
   * Sincronizar lead (comprador) al CRM
   */
  async syncLead(userId, leadData) {
    throw new Error('Not implemented');
  }
  
  /**
   * Sincronizar tour como deal/opportunity
   */
  async syncDeal(userId, tourData) {
    throw new Error('Not implemented');
  }
  
  /**
   * Verificar estado de conexión
   */
  async checkConnection(userId) {
    throw new Error('Not implemented');
  }
}

module.exports = ICRMAdapter;
```

**Ejemplo: Adaptador Follow Up Boss:**
```javascript
const ICRMAdapter = require('./ICRMAdapter');
const axios = require('axios');

class FollowUpBossAdapter extends ICRMAdapter {
  constructor() {
    super();
    this.baseURL = 'https://api.followupboss.com/v1';
  }
  
  async connect(userId, { apiKey }) {
    // Validar API key
    try {
      const response = await axios.get(`${this.baseURL}/users/me`, {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      
      // Guardar credenciales encriptadas
      await db.query(`
        INSERT INTO crm_connections (user_id, crm_type, credentials, status)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, crm_type) 
        DO UPDATE SET credentials = $3, status = $4, updated_at = NOW()
      `, [userId, 'follow_up_boss', encrypt(apiKey), 'connected']);
      
      return { success: true, user: response.data };
    } catch (error) {
      throw new Error('Invalid API key');
    }
  }
  
  async syncLead(userId, leadData) {
    const credentials = await this.getCredentials(userId);
    
    const payload = {
      firstName: leadData.first_name,
      lastName: leadData.last_name,
      emails: [{ value: leadData.email }],
      phones: [{ value: leadData.phone }],
      source: 'Agent On Call',
      tags: ['agent-on-call-tour'],
      customFields: {
        'Property of Interest': leadData.property_address,
        'Tour Date': leadData.tour_date
      }
    };
    
    const response = await axios.post(
      `${this.baseURL}/people`,
      payload,
      { headers: { 'Authorization': `Bearer ${credentials.api_key}` } }
    );
    
    // Log de sincronización
    await db.query(`
      INSERT INTO crm_sync_logs (user_id, crm_type, entity_type, entity_id, status)
      VALUES ($1, $2, $3, $4, $5)
    `, [userId, 'follow_up_boss', 'lead', leadData.id, 'success']);
    
    return response.data;
  }
}

module.exports = FollowUpBossAdapter;
```

**Esquema de Base de Datos:**
```sql
CREATE TABLE crm_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    crm_type VARCHAR(50) NOT NULL,
    credentials TEXT NOT NULL, -- Encriptado
    status VARCHAR(20) DEFAULT 'connected' 
        CHECK (status IN ('connected', 'disconnected', 'error')),
    last_sync TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, crm_type)
);

CREATE TABLE crm_sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    crm_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL, -- 'property', 'lead', 'deal'
    entity_id VARCHAR(100) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('success', 'failed')),
    error_message TEXT,
    synced_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_crm_connections_user_id ON crm_connections(user_id);
CREATE INDEX idx_crm_sync_logs_user_id ON crm_sync_logs(user_id);
```

---

## 3. Event-Driven Architecture

### 3.1 Event Bus

**Tecnología:** AWS SNS/SQS o RabbitMQ

**Eventos del Sistema:**

| Evento | Publisher | Subscribers | Payload |
|--------|-----------|-------------|---------|
| `property.created` | Property Service | AI Service, Notification Service | {property_id, owner_id, source} |
| `property.status_changed` | Property Service | CRM Service, Notification Service | {property_id, old_status, new_status} |
| `agent.verified` | Compliance Service | User Service, Notification Service | {agent_id, verified_at} |
| `tour.requested` | Dispatch Service | Notification Service | {tour_id, buyer_id, property_id} |
| `tour.accepted` | Dispatch Service | Notification Service, CRM Service | {tour_id, agent_id, buyer_id} |
| `tour.completed` | Dispatch Service | CRM Service, AI Service | {tour_id, rating, outcome} |
| `subscription.created` | Payment Service | User Service, Compliance Service | {user_id, subscription_id} |
| `subscription.cancelled` | Payment Service | User Service, Notification Service | {user_id, reason} |

**Implementación con Event Bus (services/shared/event-bus.js):**
```javascript
const EventEmitter = require('events');
const { createLogger } = require('./logger');

const logger = createLogger('event-bus');

class EventBus extends EventEmitter {
  publishEvent(eventName, payload) {
    logger.info('Event published', { eventName, payload });
    this.emit(eventName, payload);
  }
  
  subscribeToEvent(eventName, handler) {
    logger.info('Subscribed to event', { eventName });
    this.on(eventName, handler);
  }
}

const bus = new EventBus();

module.exports = {
  publishEvent: (event, payload) => bus.publishEvent(event, payload),
  onEvent: (event, handler) => bus.subscribeToEvent(event, handler)
};
```

---

## 4. Seguridad

### 4.1 Autenticación y Autorización

**JWT Structure:**
```json
{
  "userId": "uuid-123",
  "email": "agent@example.com",
  "role": "agent",
  "iat": 1698073200,
  "exp": 1698159600
}
```

**Middleware de Autenticación:**
```javascript
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

function authorizeRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}
```

### 4.2 Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');

const redisClient = redis.createClient({ url: process.env.REDIS_URL });

const limiter = rateLimit({
  store: new RedisStore({ client: redisClient }),
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por ventana
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);
```

### 4.3 Encriptación

**Datos en Tránsito:** TLS 1.3

**Datos en Reposo:**
```javascript
const crypto = require('crypto');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY; // 32 bytes
const IV_LENGTH = 16;

function encrypt(text) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
  const parts = text.split(':');
  const iv = Buffer.from(parts.shift(), 'hex');
  const encrypted = Buffer.from(parts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

---

## 5. Deployment y DevOps

### 5.1 Docker Compose (Desarrollo Local)

```yaml
version: '3.8'

services:
  postgres:
    image: postgis/postgis:15-3.3
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
      POSTGRES_DB: omx_platform
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  mongodb:
    image: mongo:6
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: password

  api-gateway:
    build: ./services/api-gateway
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis

volumes:
  postgres_data:
```

### 5.2 Kubernetes (Producción)

**Deployment Example (Property Service):**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: property-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: property-service
  template:
    metadata:
      labels:
        app: property-service
    spec:
      containers:
      - name: property-service
        image: omx/property-service:latest
        ports:
        - containerPort: 3003
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: property-db-url
        - name: REDIS_URL
          value: redis://redis-service:6379
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
          requests:
            memory: "256Mi"
            cpu: "250m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3003
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3003
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: property-service
spec:
  selector:
    app: property-service
  ports:
  - protocol: TCP
    port: 3003
    targetPort: 3003
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: property-service-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: property-service
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
```

### 5.3 CI/CD Pipeline (GitHub Actions)

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run tests
        run: |
          npm install
          npm test

  build-and-push:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1
      
      - name: Login to Amazon ECR
        id: login-ecr
        uses: aws-actions/amazon-ecr-login@v1
      
      - name: Build and push Docker images
        env:
          ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
        run: |
          docker build -t $ECR_REGISTRY/property-service:latest ./services/property-service
          docker push $ECR_REGISTRY/property-service:latest
      
      - name: Deploy to EKS
        run: |
          aws eks update-kubeconfig --name omx-cluster --region us-east-1
          kubectl rollout restart deployment/property-service
```

---

## 6. Monitoreo y Observabilidad

### 6.1 Logging Estructurado

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'property-service' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

logger.info('Property created', { 
  propertyId: 123, 
  agentId: 'uuid', 
  price: 500000 
});
```

### 6.2 Métricas (Prometheus)

```javascript
const promClient = require('prom-client');

// Registro de métricas
const register = new promClient.Registry();

// Métricas customizadas
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const tourMatchingDuration = new promClient.Histogram({
  name: 'tour_matching_duration_seconds',
  help: 'Duration of tour matching algorithm',
  buckets: [0.5, 1, 2, 3, 5]
});

register.registerMetric(httpRequestDuration);
register.registerMetric(tourMatchingDuration);

// Endpoint de métricas
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

### 6.3 Alertas (PagerDuty + Slack)

```javascript
const axios = require('axios');

async function sendAlert(severity, message, metadata) {
  // PagerDuty
  if (severity === 'critical') {
    await axios.post('https://events.pagerduty.com/v2/enqueue', {
      routing_key: process.env.PAGERDUTY_KEY,
      event_action: 'trigger',
      payload: {
        summary: message,
        severity: 'critical',
        custom_details: metadata
      }
    });
  }
  
  // Slack
  await axios.post(process.env.SLACK_WEBHOOK_URL, {
    text: `[${severity.toUpperCase()}] ${message}`,
    attachments: [{ text: JSON.stringify(metadata, null, 2) }]
  });
}
```

---

## 7. Próximos Pasos

1. **Revisión de Arquitectura:** Reunión con equipo de arquitectura para validar decisiones
2. **Proof of Concept:** Implementar MVP del Dispatch-GPS Service con WebSockets
3. **Configuración de Infraestructura:** Provisionar AWS cuenta y recursos iniciales
4. **Sprint Planning:** Definir sprints de 2 semanas para desarrollo iterativo

---

**Documento aprobado por:**
- [ ] Tech Lead
- [ ] DevOps Lead
- [ ] Security Officer
- [ ] Product Owner

**Fecha de última actualización:** 23 de Octubre de 2025

