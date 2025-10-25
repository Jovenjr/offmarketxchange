# Documentación de Esquemas de Base de Datos
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Autor:** OMX Database Team

---

## 1. Visión General

El ecosistema OMX utiliza una arquitectura de **Database per Service**, donde cada microservicio posee y gestiona su propia base de datos. Esto garantiza desacoplamiento y permite escalar cada servicio independientemente.

### 1.1 Tecnologías de Base de Datos

| Base de Datos | Uso | Servicios |
|---------------|-----|-----------|
| PostgreSQL 15 + PostGIS | Datos transaccionales y geoespaciales | Auth, User, Property, Compliance, Dispatch, Payment, AI, CRM |
| Redis 7 | Cache, sesiones, rate limiting | Todos los servicios |
| MongoDB 6 | Logs de auditoría inmutables | Compliance Service |

### 1.2 Convenciones de Nomenclatura

- **Tablas:** snake_case, plural (ej. `agent_profiles`)
- **Columnas:** snake_case (ej. `first_name`, `created_at`)
- **Primary Keys:** `id` (UUID o SERIAL según contexto)
- **Foreign Keys:** `{tabla}_id` (ej. `user_id`, `property_id`)
- **Timestamps:** `created_at`, `updated_at`
- **Soft Deletes:** `is_active BOOLEAN` o `deleted_at TIMESTAMP`

---

## 2. Auth Service Database (`omx_auth`)

### 2.1 Tabla: `users`

**Propósito:** Almacenar credenciales de autenticación para todos los usuarios del sistema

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
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);
```

**Columnas:**
- `id` - Identificador único (UUID v4)
- `email` - Email del usuario (único, usado para login)
- `password_hash` - Hash bcrypt del password (12 rounds)
- `role` - Rol del usuario: `agent`, `buyer`, `admin`, `broker`
- `is_active` - Estado de la cuenta (desactivación soft delete)
- `email_verified` - Si el usuario verificó su email
- `verification_token` - Token para verificación de email
- `reset_token` - Token para reset de contraseña
- `reset_token_expires` - Expiración del token de reset

**Triggers:**
```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
```

---

### 2.2 Tabla: `user_sessions`

**Propósito:** Gestionar refresh tokens para renovación de JWTs

```sql
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL UNIQUE,
    device_info JSONB,
    ip_address VARCHAR(45),
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX idx_sessions_expires_at ON user_sessions(expires_at);
```

**Columnas:**
- `refresh_token` - Token JWT de larga duración (30 días)
- `device_info` - Información del dispositivo (user agent, OS, etc.)
- `ip_address` - IP desde donde se creó la sesión
- `expires_at` - Fecha de expiración del refresh token
- `revoked` - Si el token fue revocado manualmente

**Limpieza automática de tokens expirados:**
```sql
-- Job que se ejecuta diariamente
DELETE FROM user_sessions 
WHERE expires_at < NOW() - INTERVAL '7 days';
```

---

## 3. User Service Database (`omx_users`)

### 3.1 Tabla: `user_profiles`

**Propósito:** Información de perfil compartida por todos los usuarios

```sql
CREATE TABLE user_profiles (
    user_id UUID PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    bio TEXT,
    location VARCHAR(200),
    timezone VARCHAR(50) DEFAULT 'America/New_York',
    language VARCHAR(5) DEFAULT 'en',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_first_name ON user_profiles(first_name);
CREATE INDEX idx_user_profiles_last_name ON user_profiles(last_name);
```

---

### 3.2 Tabla: `agent_profiles`

**Propósito:** Información específica para agentes de bienes raíces

```sql
CREATE TABLE agent_profiles (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    license_number VARCHAR(50) NOT NULL,
    license_state VARCHAR(2) NOT NULL,
    license_expiry_date DATE,
    broker_id UUID,
    verification_status VARCHAR(20) DEFAULT 'pending' 
        CHECK (verification_status IN ('pending', 'verified', 'rejected', 'expired')),
    specializations TEXT[], -- ['residential', 'commercial', 'land']
    years_experience INT,
    rating_average DECIMAL(3,2) DEFAULT 0.00 CHECK (rating_average >= 0 AND rating_average <= 5),
    rating_count INT DEFAULT 0,
    is_available BOOLEAN DEFAULT false,
    subscription_tier VARCHAR(20) DEFAULT 'basic' 
        CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_profiles_verification_status ON agent_profiles(verification_status);
CREATE INDEX idx_agent_profiles_license_state ON agent_profiles(license_state);
CREATE INDEX idx_agent_profiles_is_available ON agent_profiles(is_available);
CREATE INDEX idx_agent_profiles_rating_average ON agent_profiles(rating_average);
```

**Columnas Clave:**
- `license_number` - Número de licencia de bienes raíces
- `license_state` - Estado donde está licenciado (ej. 'CA', 'TX')
- `broker_id` - ID del broker bajo el cual opera (si aplica)
- `verification_status` - Estado del proceso de verificación
- `is_available` - Si el agente está "disponible" para tours on-demand
- `rating_average` - Calificación promedio (1-5 estrellas)

---

### 3.3 Tabla: `buyer_profiles`

**Propósito:** Información específica para compradores

```sql
CREATE TABLE buyer_profiles (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    budget_min DECIMAL(12,2),
    budget_max DECIMAL(12,2),
    preferred_property_types TEXT[], -- ['single_family', 'multi_family']
    preferred_locations JSONB, -- [{city: 'Miami', state: 'FL', radius: 10}]
    financing_status VARCHAR(20) CHECK (financing_status IN ('pre_approved', 'pending', 'cash', 'unknown')),
    first_time_buyer BOOLEAN DEFAULT false,
    move_in_timeline VARCHAR(20) CHECK (move_in_timeline IN ('immediate', '1-3months', '3-6months', '6-12months')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_buyer_profiles_budget_min ON buyer_profiles(budget_min);
CREATE INDEX idx_buyer_profiles_budget_max ON buyer_profiles(budget_max);
```

---

### 3.4 Tabla: `notification_preferences`

**Propósito:** Configuración de notificaciones por usuario

```sql
CREATE TABLE notification_preferences (
    user_id UUID PRIMARY KEY REFERENCES user_profiles(user_id),
    email_enabled BOOLEAN DEFAULT true,
    sms_enabled BOOLEAN DEFAULT false,
    push_enabled BOOLEAN DEFAULT true,
    frequency VARCHAR(20) DEFAULT 'instant' 
        CHECK (frequency IN ('instant', 'daily', 'weekly', 'never')),
    property_alerts BOOLEAN DEFAULT true,
    tour_alerts BOOLEAN DEFAULT true,
    marketing_emails BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 4. Property Service Database (`omx_properties`)

### 4.1 Extensión PostGIS

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS uuid-ossp;
```

---

### 4.2 Tabla: `properties`

**Propósito:** Almacenar todas las propiedades off-market del ecosistema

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
    hoa_fees DECIMAL(10,2),
    property_tax DECIMAL(10,2),
    media JSONB, -- [{type: 'image', url: 's3-url', order: 1, is_primary: true}]
    features JSONB, -- ['pool', 'garage', 'renovated', 'smart_home']
    reports JSONB, -- {property_pulse_url: 's3-pdf', comps_analysis: {...}, generated_at: '...'}
    status VARCHAR(20) DEFAULT 'pending_verification' 
        CHECK (status IN ('pending_verification', 'active', 'rejected', 'under_contract', 'sold')),
    is_active BOOLEAN DEFAULT true,
    views_count INT DEFAULT 0,
    tours_count INT DEFAULT 0,
    on_market_date DATE,
    sold_date DATE,
    sold_price DECIMAL(12,2),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices estándar
CREATE INDEX idx_properties_owner_user_id ON properties(owner_user_id);
CREATE INDEX idx_properties_source ON properties(source);
CREATE INDEX idx_properties_agent_id ON properties(agent_id);
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_property_type ON properties(property_type);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_state ON properties(state);
CREATE INDEX idx_properties_city ON properties(city);
CREATE INDEX idx_properties_created_at ON properties(created_at);

-- Índices espaciales PostGIS
CREATE INDEX idx_properties_location_gist ON properties USING GIST (location);

-- Índices GIN para JSONB
CREATE INDEX idx_properties_media ON properties USING GIN (media);
CREATE INDEX idx_properties_features ON properties USING GIN (features);
CREATE INDEX idx_properties_reports ON properties USING GIN (reports);

-- Índice compuesto para búsquedas frecuentes
CREATE INDEX idx_properties_status_active_price ON properties(status, is_active, price) 
    WHERE status = 'active' AND is_active = true;
```

**Consultas Geoespaciales Ejemplo:**

```sql
-- Encontrar propiedades en radio de 10 millas
SELECT 
    id, 
    title, 
    price,
    ST_Distance(location, ST_GeogFromText('POINT(-118.2437 34.0522)')) / 1609.34 as distance_miles
FROM properties
WHERE 
    status = 'active' 
    AND is_active = true
    AND ST_DWithin(
        location, 
        ST_GeogFromText('POINT(-118.2437 34.0522)'), 
        16093.4  -- 10 millas en metros
    )
ORDER BY distance_miles ASC
LIMIT 50;
```

---

### 4.3 Tabla: `property_photos`

**Propósito:** Almacenar URLs de fotos de propiedades (alternativa a JSONB en `properties.media`)

```sql
CREATE TABLE property_photos (
    id SERIAL PRIMARY KEY,
    property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
    photo_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    is_primary BOOLEAN DEFAULT false,
    order_index INT DEFAULT 0,
    caption TEXT,
    uploaded_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_property_photos_property_id ON property_photos(property_id);
CREATE INDEX idx_property_photos_is_primary ON property_photos(property_id, is_primary) 
    WHERE is_primary = true;
```

---

### 4.4 Tabla: `property_views`

**Propósito:** Tracking de vistas de propiedades para analytics

```sql
CREATE TABLE property_views (
    id SERIAL PRIMARY KEY,
    property_id INTEGER REFERENCES properties(id) ON DELETE CASCADE,
    user_id UUID,
    session_id VARCHAR(100),
    ip_address VARCHAR(45),
    user_agent TEXT,
    referrer VARCHAR(500),
    viewed_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_property_views_property_id ON property_views(property_id);
CREATE INDEX idx_property_views_user_id ON property_views(user_id);
CREATE INDEX idx_property_views_viewed_at ON property_views(viewed_at);

-- Trigger para incrementar views_count
CREATE OR REPLACE FUNCTION increment_property_views()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE properties 
    SET views_count = views_count + 1 
    WHERE id = NEW.property_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_increment_property_views
    AFTER INSERT ON property_views
    FOR EACH ROW
    EXECUTE FUNCTION increment_property_views();
```

---

## 5. Compliance Service Database (`omx_compliance`)

### 5.1 Tabla: `agent_documents`

**Propósito:** Almacenar documentos subidos por agentes (licencia, ID)

```sql
CREATE TABLE agent_documents (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    document_type VARCHAR(50) NOT NULL 
        CHECK (document_type IN ('license', 'government_id', 'proof_of_insurance', 'background_check')),
    document_url VARCHAR(500) NOT NULL,
    document_hash VARCHAR(64), -- SHA-256 del archivo para integridad
    extracted_data JSONB, -- Datos extraídos por OCR (AWS Textract)
    verification_status VARCHAR(20) DEFAULT 'pending'
        CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    verified_by UUID,
    verified_at TIMESTAMP,
    rejection_reason TEXT,
    expires_at DATE,
    uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_documents_agent_id ON agent_documents(agent_id);
CREATE INDEX idx_agent_documents_document_type ON agent_documents(document_type);
CREATE INDEX idx_agent_documents_verification_status ON agent_documents(verification_status);
CREATE INDEX idx_agent_documents_expires_at ON agent_documents(expires_at);
```

**Ejemplo de `extracted_data` JSONB:**
```json
{
  "license_number": "BRE123456",
  "state": "CA",
  "expiry_date": "2025-12-31",
  "holder_name": "John Doe",
  "ocr_confidence": 0.95
}
```

---

### 5.2 Tabla: `broker_licenses`

**Propósito:** Licencias de correduría que posee OMX en cada estado

```sql
CREATE TABLE broker_licenses (
    id SERIAL PRIMARY KEY,
    state VARCHAR(2) NOT NULL UNIQUE,
    license_number VARCHAR(100) NOT NULL,
    license_holder_name VARCHAR(200) NOT NULL,
    broker_of_record UUID, -- User ID del broker responsable
    license_type VARCHAR(50) CHECK (license_type IN ('broker', 'broker_associate', 'managing_broker')),
    issue_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    renewal_date DATE,
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'pending_renewal', 'expired', 'suspended')),
    document_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_broker_licenses_state ON broker_licenses(state);
CREATE INDEX idx_broker_licenses_status ON broker_licenses(status);
CREATE INDEX idx_broker_licenses_expiry_date ON broker_licenses(expiry_date);
```

**Alerta de Expiración (función de utilidad):**
```sql
-- Encontrar licencias que expiran en 30 días
SELECT * FROM broker_licenses 
WHERE expiry_date <= CURRENT_DATE + INTERVAL '30 days'
  AND status = 'active';
```

---

### 5.3 Tabla: `verification_history`

**Propósito:** Auditoría de cambios de estado de verificación

```sql
CREATE TABLE verification_history (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20),
    reviewed_by UUID, -- Admin que aprobó/rechazó
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_verification_history_agent_id ON verification_history(agent_id);
CREATE INDEX idx_verification_history_created_at ON verification_history(created_at);
```

---

### 5.4 MongoDB Collection: `audit_logs`

**Propósito:** Logs de auditoría inmutables para compliance

```javascript
// Colección: audit_logs (MongoDB)
{
  _id: ObjectId("..."),
  event_type: "agent_verified", 
  // Tipos: agent_verified, agent_rejected, license_added, license_renewed, 
  //        tour_completed, property_approved, subscription_created
  entity_type: "agent", // agent, property, tour, license, subscription
  entity_id: "uuid-123",
  actor_id: "uuid-456", // Quien realizó la acción
  actor_role: "admin", // admin, system, agent
  action: "APPROVE", // CREATE, UPDATE, DELETE, APPROVE, REJECT
  metadata: {
    agent_id: "uuid-123",
    license_number: "BRE123456",
    state: "CA",
    verification_documents: ["doc-id-1", "doc-id-2"]
  },
  ip_address: "192.168.1.100",
  user_agent: "Mozilla/5.0...",
  timestamp: ISODate("2025-10-23T14:30:00Z")
}
```

**Índices en MongoDB:**
```javascript
db.audit_logs.createIndex({ entity_id: 1, timestamp: -1 });
db.audit_logs.createIndex({ event_type: 1, timestamp: -1 });
db.audit_logs.createIndex({ actor_id: 1, timestamp: -1 });
db.audit_logs.createIndex({ timestamp: -1 });
```

---

## 6. Dispatch-GPS Service Database (`omx_dispatch`)

### 6.1 Extensión PostGIS

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

---

### 6.2 Tabla: `tours`

**Propósito:** Gestionar solicitudes y ejecución de tours on-demand

```sql
CREATE TABLE tours (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id INTEGER NOT NULL,
    buyer_id UUID NOT NULL,
    agent_id UUID,
    status VARCHAR(20) DEFAULT 'pending' 
        CHECK (status IN ('pending', 'matched', 'in_progress', 'completed', 'cancelled', 'no_show')),
    tour_type VARCHAR(20) DEFAULT 'instant' 
        CHECK (tour_type IN ('instant', 'scheduled')),
    requested_time TIMESTAMP DEFAULT NOW(),
    scheduled_time TIMESTAMP,
    accepted_at TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    buyer_rating INT CHECK (buyer_rating >= 1 AND buyer_rating <= 5),
    buyer_comment TEXT,
    agent_rating INT CHECK (agent_rating >= 1 AND agent_rating <= 5),
    agent_notes TEXT,
    duration_minutes INT,
    distance_miles DECIMAL(6,2),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tours_property_id ON tours(property_id);
CREATE INDEX idx_tours_buyer_id ON tours(buyer_id);
CREATE INDEX idx_tours_agent_id ON tours(agent_id);
CREATE INDEX idx_tours_status ON tours(status);
CREATE INDEX idx_tours_requested_time ON tours(requested_time);
```

**Constraint de integridad:**
```sql
-- Un tour solo puede tener un agente si está matched o posterior
ALTER TABLE tours ADD CONSTRAINT check_agent_id_on_status 
    CHECK (
        (status = 'pending' AND agent_id IS NULL) OR 
        (status IN ('matched', 'in_progress', 'completed', 'cancelled') AND agent_id IS NOT NULL)
    );
```

---

### 6.3 Tabla: `agent_locations`

**Propósito:** Tracking GPS de ubicación de agentes en tiempo real

```sql
CREATE TABLE agent_locations (
    id SERIAL PRIMARY KEY,
    agent_id UUID NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    accuracy DECIMAL(10,2), -- Precisión en metros
    speed DECIMAL(6,2), -- Velocidad en m/s
    heading DECIMAL(5,2), -- Dirección en grados (0-360)
    altitude DECIMAL(10,2), -- Altitud en metros
    timestamp TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_agent_locations_agent_id ON agent_locations(agent_id);
CREATE INDEX idx_agent_locations_timestamp ON agent_locations(timestamp);
CREATE INDEX idx_agent_locations_location_gist ON agent_locations USING GIST (location);

-- Índice compuesto para obtener última ubicación de un agente
CREATE INDEX idx_agent_locations_agent_timestamp ON agent_locations(agent_id, timestamp DESC);
```

**Particionamiento por Timestamp (opcional para grandes volúmenes):**
```sql
-- Particionar por mes para mejorar performance
CREATE TABLE agent_locations_y2025m10 PARTITION OF agent_locations
    FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
```

**Limpieza de datos antiguos:**
```sql
-- Job que se ejecuta semanalmente: eliminar ubicaciones > 30 días
DELETE FROM agent_locations 
WHERE timestamp < NOW() - INTERVAL '30 days';
```

---

### 6.4 Tabla: `agent_availability`

**Propósito:** Estado de disponibilidad actual de cada agente

```sql
CREATE TABLE agent_availability (
    agent_id UUID PRIMARY KEY,
    is_available BOOLEAN DEFAULT false,
    last_location GEOGRAPHY(POINT, 4326),
    last_update TIMESTAMP DEFAULT NOW(),
    device_token VARCHAR(500), -- FCM token para push notifications
    platform VARCHAR(20) CHECK (platform IN ('ios', 'android'))
);

CREATE INDEX idx_agent_availability_is_available ON agent_availability(is_available);
CREATE INDEX idx_agent_availability_location_gist ON agent_availability USING GIST (last_location);
CREATE INDEX idx_agent_availability_last_update ON agent_availability(last_update);

-- Índice parcial para agentes disponibles (más usado)
CREATE INDEX idx_agent_availability_available_location 
    ON agent_availability USING GIST (last_location)
    WHERE is_available = true;
```

---

### 6.5 Tabla: `tour_messages`

**Propósito:** Chat in-app entre comprador y agente durante el tour

```sql
CREATE TABLE tour_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tour_id UUID REFERENCES tours(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL,
    sender_type VARCHAR(10) CHECK (sender_type IN ('buyer', 'agent')),
    message_type VARCHAR(20) DEFAULT 'text' 
        CHECK (message_type IN ('text', 'image', 'location', 'system')),
    content TEXT NOT NULL,
    metadata JSONB, -- Para adjuntos, coordenadas, etc.
    is_read BOOLEAN DEFAULT false,
    sent_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tour_messages_tour_id ON tour_messages(tour_id);
CREATE INDEX idx_tour_messages_sender_id ON tour_messages(sender_id);
CREATE INDEX idx_tour_messages_sent_at ON tour_messages(sent_at);
```

---

## 7. Notification Service Database (`omx_notifications`)

### 7.1 Tabla: `notification_templates`

**Propósito:** Templates reutilizables para emails, SMS, push

```sql
CREATE TABLE notification_templates (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    channel VARCHAR(20) CHECK (channel IN ('email', 'sms', 'push')),
    language VARCHAR(5) DEFAULT 'en',
    subject VARCHAR(200), -- Solo para email
    body TEXT NOT NULL,
    variables JSONB, -- Variables esperadas: {buyer_name, property_address, etc}
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notification_templates_name ON notification_templates(name);
CREATE INDEX idx_notification_templates_channel ON notification_templates(channel);
```

**Ejemplo de Template:**
```sql
INSERT INTO notification_templates (name, channel, subject, body, variables) VALUES (
    'welcome_agent',
    'email',
    'Welcome to Agent On Call, {{first_name}}!',
    '<html><body><h1>Hi {{first_name}},</h1><p>Your account is pending verification...</p></body></html>',
    '{"first_name": "string", "verification_link": "url"}'::jsonb
);
```

---

### 7.2 Tabla: `notification_log`

**Propósito:** Historial de notificaciones enviadas

```sql
CREATE TABLE notification_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID,
    channel VARCHAR(20) NOT NULL,
    template_name VARCHAR(100),
    recipient VARCHAR(255) NOT NULL, -- Email o teléfono
    subject VARCHAR(200),
    body TEXT,
    status VARCHAR(20) DEFAULT 'pending' 
        CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
    provider VARCHAR(50), -- 'sendgrid', 'twilio', 'fcm'
    provider_message_id VARCHAR(200),
    provider_response JSONB,
    error_message TEXT,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notification_log_user_id ON notification_log(user_id);
CREATE INDEX idx_notification_log_status ON notification_log(status);
CREATE INDEX idx_notification_log_created_at ON notification_log(created_at);
CREATE INDEX idx_notification_log_channel ON notification_log(channel);
```

---

## 8. Payment Service Database (`omx_payments`)

### 8.1 Tabla: `subscriptions`

**Propósito:** Gestionar suscripciones de agentes con Stripe

```sql
CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE,
    stripe_customer_id VARCHAR(100) NOT NULL UNIQUE,
    stripe_subscription_id VARCHAR(100) NOT NULL UNIQUE,
    plan_name VARCHAR(50) DEFAULT 'agent_monthly',
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active' 
        CHECK (status IN ('active', 'past_due', 'cancelled', 'incomplete', 'incomplete_expired', 'trialing', 'unpaid')),
    current_period_start TIMESTAMP NOT NULL,
    current_period_end TIMESTAMP NOT NULL,
    cancel_at_period_end BOOLEAN DEFAULT false,
    cancelled_at TIMESTAMP,
    trial_start TIMESTAMP,
    trial_end TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_customer_id ON subscriptions(stripe_customer_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_current_period_end ON subscriptions(current_period_end);
```

---

### 8.2 Tabla: `invoices`

**Propósito:** Historial de facturas de Stripe

```sql
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES subscriptions(id),
    stripe_invoice_id VARCHAR(100) NOT NULL UNIQUE,
    amount_due DECIMAL(10,2) NOT NULL,
    amount_paid DECIMAL(10,2) DEFAULT 0,
    amount_remaining DECIMAL(10,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible')),
    invoice_pdf_url VARCHAR(500),
    hosted_invoice_url VARCHAR(500),
    billing_reason VARCHAR(50),
    due_date DATE,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_invoices_subscription_id ON invoices(subscription_id);
CREATE INDEX idx_invoices_stripe_invoice_id ON invoices(stripe_invoice_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_created_at ON invoices(created_at);
```

---

### 8.3 Tabla: `payment_methods`

**Propósito:** Métodos de pago guardados (referencia a Stripe)

```sql
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    stripe_payment_method_id VARCHAR(100) NOT NULL UNIQUE,
    type VARCHAR(20) CHECK (type IN ('card', 'bank_account', 'paypal')),
    card_brand VARCHAR(20), -- 'visa', 'mastercard', 'amex'
    card_last4 VARCHAR(4),
    card_exp_month INT,
    card_exp_year INT,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payment_methods_user_id ON payment_methods(user_id);
CREATE INDEX idx_payment_methods_stripe_id ON payment_methods(stripe_payment_method_id);
```

---

## 9. CRM Integration Service Database (`omx_crm`)

### 9.1 Tabla: `crm_connections`

**Propósito:** Conexiones de agentes a sus CRMs externos

```sql
CREATE TABLE crm_connections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    crm_type VARCHAR(50) NOT NULL CHECK (crm_type IN (
        'follow_up_boss', 'chime', 'boomtown', 'kvcore', 
        'liondesk', 'propertybase', 'real_geeks', 'top_producer', 'realvolve', 'zoho'
    )),
    credentials TEXT NOT NULL, -- Encriptado con AES-256
    oauth_access_token TEXT, -- Para CRMs que usan OAuth
    oauth_refresh_token TEXT,
    oauth_expires_at TIMESTAMP,
    status VARCHAR(20) DEFAULT 'connected' 
        CHECK (status IN ('connected', 'disconnected', 'error', 'expired')),
    last_sync TIMESTAMP,
    sync_enabled BOOLEAN DEFAULT true,
    sync_frequency VARCHAR(20) DEFAULT 'realtime' 
        CHECK (sync_frequency IN ('realtime', 'hourly', 'daily')),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, crm_type)
);

CREATE INDEX idx_crm_connections_user_id ON crm_connections(user_id);
CREATE INDEX idx_crm_connections_status ON crm_connections(status);
CREATE INDEX idx_crm_connections_last_sync ON crm_connections(last_sync);
```

---

### 9.2 Tabla: `crm_sync_logs`

**Propósito:** Auditoría de sincronizaciones con CRMs

```sql
CREATE TABLE crm_sync_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    connection_id UUID REFERENCES crm_connections(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    crm_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL, -- 'property', 'lead', 'deal', 'contact'
    entity_id VARCHAR(100) NOT NULL,
    sync_direction VARCHAR(20) CHECK (sync_direction IN ('omx_to_crm', 'crm_to_omx')),
    status VARCHAR(20) CHECK (status IN ('success', 'failed', 'partial')),
    crm_entity_id VARCHAR(100), -- ID en el CRM externo
    request_payload JSONB,
    response_payload JSONB,
    error_message TEXT,
    synced_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_crm_sync_logs_connection_id ON crm_sync_logs(connection_id);
CREATE INDEX idx_crm_sync_logs_user_id ON crm_sync_logs(user_id);
CREATE INDEX idx_crm_sync_logs_entity_type ON crm_sync_logs(entity_type);
CREATE INDEX idx_crm_sync_logs_status ON crm_sync_logs(status);
CREATE INDEX idx_crm_sync_logs_synced_at ON crm_sync_logs(synced_at);
```

---

## 10. AI Service Database (`omx_ai`)

### 10.1 Tabla: `property_reports`

**Propósito:** Metadatos de Property Pulse Reports generados

```sql
CREATE TABLE property_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id INTEGER NOT NULL,
    report_type VARCHAR(50) DEFAULT 'property_pulse',
    report_url VARCHAR(500) NOT NULL,
    estimated_value DECIMAL(12,2),
    comps_count INT,
    market_analysis JSONB,
    generated_by VARCHAR(50) DEFAULT 'ai_service',
    generation_time_seconds DECIMAL(6,2),
    status VARCHAR(20) DEFAULT 'completed' 
        CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_property_reports_property_id ON property_reports(property_id);
CREATE INDEX idx_property_reports_status ON property_reports(status);
CREATE INDEX idx_property_reports_created_at ON property_reports(created_at);
```

---

### 10.2 Tabla: `ai_predictions`

**Propósito:** Predicciones de IA sobre interés de compradores, precio, etc.

```sql
CREATE TABLE ai_predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_type VARCHAR(50) CHECK (prediction_type IN ('buyer_interest', 'property_value', 'days_on_market', 'churn_risk')),
    entity_type VARCHAR(50) CHECK (entity_type IN ('buyer', 'property', 'agent')),
    entity_id VARCHAR(100) NOT NULL,
    prediction_value JSONB,
    confidence_score DECIMAL(5,4), -- 0.0 a 1.0
    model_version VARCHAR(20),
    features_used JSONB,
    predicted_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ai_predictions_entity_type_id ON ai_predictions(entity_type, entity_id);
CREATE INDEX idx_ai_predictions_prediction_type ON ai_predictions(prediction_type);
CREATE INDEX idx_ai_predictions_predicted_at ON ai_predictions(predicted_at);
```

---

## 11. Views y Funciones Útiles

### 11.1 View: `active_properties_with_agent`

**Propósito:** Vista que junta propiedades activas con datos del agente

```sql
CREATE OR REPLACE VIEW active_properties_with_agent AS
SELECT 
    p.id,
    p.title,
    p.price,
    p.address,
    p.city,
    p.state,
    p.location,
    p.property_type,
    p.bedrooms,
    p.bathrooms,
    p.sqft,
    p.created_at,
    up.first_name as agent_first_name,
    up.last_name as agent_last_name,
    up.phone as agent_phone,
    up.avatar_url as agent_avatar,
    ap.rating_average as agent_rating
FROM properties p
LEFT JOIN user_profiles up ON p.agent_id = up.user_id
LEFT JOIN agent_profiles ap ON p.agent_id = ap.user_id
WHERE p.status = 'active' AND p.is_active = true;
```

---

### 11.2 Función: `get_nearby_properties`

**Propósito:** Función para obtener propiedades cercanas a coordenadas

```sql
CREATE OR REPLACE FUNCTION get_nearby_properties(
    lat DOUBLE PRECISION,
    lon DOUBLE PRECISION,
    radius_miles INT DEFAULT 10,
    max_results INT DEFAULT 50
)
RETURNS TABLE (
    id INT,
    title VARCHAR,
    price DECIMAL,
    distance_miles DECIMAL,
    location GEOGRAPHY
) AS $$
DECLARE
    radius_meters DOUBLE PRECISION := radius_miles * 1609.34;
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.title,
        p.price,
        (ST_Distance(p.location, ST_GeogFromText('POINT(' || lon || ' ' || lat || ')')) / 1609.34)::DECIMAL(6,2) as distance_miles,
        p.location
    FROM properties p
    WHERE 
        p.status = 'active' 
        AND p.is_active = true
        AND ST_DWithin(
            p.location, 
            ST_GeogFromText('POINT(' || lon || ' ' || lat || ')'), 
            radius_meters
        )
    ORDER BY distance_miles ASC
    LIMIT max_results;
END;
$$ LANGUAGE plpgsql;

-- Uso:
-- SELECT * FROM get_nearby_properties(34.0522, -118.2437, 10, 20);
```

---

### 11.3 Función: `update_agent_rating`

**Propósito:** Recalcular rating promedio del agente tras cada tour

```sql
CREATE OR REPLACE FUNCTION update_agent_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE agent_profiles
    SET 
        rating_average = (
            SELECT AVG(buyer_rating)::DECIMAL(3,2)
            FROM tours
            WHERE agent_id = NEW.agent_id AND buyer_rating IS NOT NULL
        ),
        rating_count = (
            SELECT COUNT(*)
            FROM tours
            WHERE agent_id = NEW.agent_id AND buyer_rating IS NOT NULL
        )
    WHERE user_id = NEW.agent_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_agent_rating
    AFTER UPDATE OF buyer_rating ON tours
    FOR EACH ROW
    WHEN (NEW.buyer_rating IS NOT NULL)
    EXECUTE FUNCTION update_agent_rating();
```

---

## 12. Estrategia de Backup y Recuperación

### 12.1 Backups Automatizados

**PostgreSQL:**
```bash
# Backup diario (cron job)
0 2 * * * pg_dump -U postgres -h localhost omx_properties > /backups/omx_properties_$(date +\%Y\%m\%d).sql

# Retención: 30 días
find /backups -name "omx_*.sql" -mtime +30 -delete
```

**MongoDB:**
```bash
# Backup diario de audit logs
0 3 * * * mongodump --uri="mongodb://admin:password@localhost:27017/omx_audit" --out=/backups/mongo_$(date +\%Y\%m\%d)
```

### 12.2 Point-in-Time Recovery (PITR)

**Configuración en PostgreSQL:**
```sql
-- postgresql.conf
wal_level = replica
archive_mode = on
archive_command = 'cp %p /archive/%f'
max_wal_senders = 3
```

---

## 13. Migraciones de Esquema

### 13.1 Herramientas

- **Node.js Services:** `node-pg-migrate` o `Knex.js`
- **Python AI Service:** `Alembic`

### 13.2 Ejemplo de Migración (node-pg-migrate)

```javascript
// migrations/1698073200000_add_is_featured_to_properties.js
exports.up = (pgm) => {
  pgm.addColumns('properties', {
    is_featured: {
      type: 'boolean',
      default: false,
      notNull: true
    },
    featured_until: {
      type: 'timestamp'
    }
  });
  
  pgm.createIndex('properties', 'is_featured', {
    where: 'is_featured = true'
  });
};

exports.down = (pgm) => {
  pgm.dropIndex('properties', 'is_featured');
  pgm.dropColumns('properties', ['is_featured', 'featured_until']);
};
```

---

**Documento aprobado por:**
- [ ] Database Architect
- [ ] Backend Lead
- [ ] DevOps Lead

**Fecha de última actualización:** 23 de Octubre de 2025

