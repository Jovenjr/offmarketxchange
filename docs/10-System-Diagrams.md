# Diagramas del Sistema
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025

---

## 1. Arquitectura de Alto Nivel

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USUARIOS FINALES                             │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐             │
│  │ Agent App   │    │ Buyer App   │    │ Admin Panel │             │
│  │ (iOS/And.)  │    │ (iOS/And.)  │    │ (Web React) │             │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘             │
└─────────┼──────────────────┼──────────────────┼────────────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API GATEWAY   │
                    │   (Port 3000)   │
                    │   Kong/Express  │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│  Auth Service  │  │  User Service   │  │ Property Svc   │
│  JWT/Roles     │  │  Profiles       │  │ PostGIS Search │
│  Port 3001     │  │  Port 3002      │  │ Port 3003      │
└───────┬────────┘  └────────┬────────┘  └───────┬────────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
      ┌───────▼────────┐          ┌────────▼────────┐
      │ Compliance Svc │          │  Dispatch-GPS   │
      │ Verificación   │          │  WebSockets     │
      │ Lic. Maestra   │          │  Matching       │
      │ Port 3004      │          │  Port 3005      │
      └───────┬────────┘          └────────┬────────┘
              │                             │
              └──────────────┬──────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│ Notification   │  │   AI Service    │  │  Payment Svc   │
│ Email/SMS      │  │   Python/ML     │  │  Stripe        │
│ Port 3006      │  │   Port 3007     │  │  Port 3009     │
└───────┬────────┘  └────────┬────────┘  └───────┬────────┘
        │                    │                    │
        └────────────────────┼────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  CRM Integration│
                    │  Adaptadores    │
                    │  Port 3008      │
                    └────────┬────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
┌───────▼────────┐  ┌────────▼────────┐  ┌───────▼────────┐
│   PostgreSQL   │  │     Redis       │  │    MongoDB     │
│   + PostGIS    │  │     Cache       │  │   Auditoría    │
│   Port 5432    │  │   Port 6379     │  │   Port 27017   │
└────────────────┘  └─────────────────┘  └────────────────┘
```

---

## 2. Flujo de Tour On-Demand (Secuencia)

```
COMPRADOR                 SISTEMA                    AGENTE
    │                        │                          │
    │  1. Solicita Tour      │                          │
    ├───────────────────────>│                          │
    │                        │  2. Busca agentes cerca  │
    │                        │      (PostGIS)           │
    │                        │                          │
    │                        │  3. Valida licencias     │
    │                        │      (Compliance Svc)    │
    │                        │                          │
    │                        │  4. Envía Push Notif.    │
    │                        ├─────────────────────────>│
    │                        │                          │
    │  5. "Buscando..."      │                          │  6. Ve modal
    │<───────────────────────┤                          │  "Nuevo Tour"
    │                        │                          │
    │                        │     7. Acepta Tour       │
    │                        │<─────────────────────────┤
    │                        │                          │
    │  8. "¡Match!"          │  9. Confirma match       │
    │<───────────────────────┼─────────────────────────>│
    │                        │                          │
    │ 10. Ve ubicación       │ 11. GPS updates (30s)    │
    │     del agente         │<─────────────────────────┤
    │<───────────────────────┤                          │
    │                        │                          │
    │ 12. Chat: "Llegando"   │                          │
    │<──────────────────────────────────────────────────┤
    │                        │                          │
    │                        │ 13. Agente llega         │
    │                        │<─────────────────────────┤
    │                        │                          │
    │ 14. Tour realizado     │                          │
    │                        │                          │
    │                        │ 15. Marca completado     │
    │                        │<─────────────────────────┤
    │                        │                          │
    │ 16. Solicitud rating   │                          │
    │<───────────────────────┤                          │
    │                        │                          │
    │ 17. Califica 5★        │                          │
    ├───────────────────────>│  18. Actualiza rating    │
    │                        ├─────────────────────────>│
    │                        │                          │
```

**Tiempo total:** 5-30 minutos (desde solicitud hasta inicio del tour)

---

## 3. Flujo de Verificación de Agente

```
   AGENTE                  SISTEMA                 ADMIN
     │                        │                      │
     │ 1. Sube documentos     │                      │
     │   (licencia + ID)      │                      │
     ├───────────────────────>│                      │
     │                        │                      │
     │                        │  2. OCR extrae datos │
     │                        │     (AWS Textract)   │
     │                        │                      │
     │                        │  3. Intenta validar  │
     │                        │     con API ARELLO   │
     │                        │                      │
     │ 4. "En revisión"       │                      │
     │<───────────────────────┤                      │
     │                        │                      │
     │                        │  5. Cola de revisión │
     │                        ├─────────────────────>│
     │                        │                      │
     │                        │                      │  6. Revisa docs
     │                        │                      │
     │                        │     7. Aprueba       │
     │                        │<─────────────────────┤
     │                        │                      │
     │                        │  8. Cambia status    │
     │                        │     a 'verified'     │
     │                        │                      │
     │  9. Email: Aprobado    │                      │
     │<───────────────────────┤                      │
     │                        │                      │
     │ 10. Configura pago     │                      │
     ├───────────────────────>│                      │
     │                        │                      │
     │ 11. ¡Listo para tours! │                      │
     │<───────────────────────┤                      │
     │                        │                      │
```

**Tiempo total:** 24-48 horas (considerando revisión manual)

---

## 4. Arquitectura de Datos (Entity Relationship)

```
┌─────────────────────────────────────────────────────────────────┐
│                        AUTH SERVICE                              │
│  ┌──────────────┐           ┌──────────────────┐               │
│  │    users     │───────────│  user_sessions   │               │
│  │              │ 1      * │                  │               │
│  │ - id (PK)    │           │ - refresh_token  │               │
│  │ - email      │           │ - expires_at     │               │
│  │ - role       │           └──────────────────┘               │
│  └──────┬───────┘                                               │
│         │                                                       │
└─────────┼───────────────────────────────────────────────────────┘
          │ (user_id reference)
┌─────────▼───────────────────────────────────────────────────────┐
│                        USER SERVICE                              │
│  ┌──────────────┐                                               │
│  │user_profiles │                                               │
│  │              │                                               │
│  │ - user_id(PK)│                                               │
│  │ - first_name │                                               │
│  │ - last_name  │                                               │
│  └──────┬───────┘                                               │
│         │                                                       │
│    ┌────┴────┐                                                 │
│    │         │                                                 │
│ ┌──▼──────┐ ┌▼──────────┐                                     │
│ │agent_   │ │buyer_     │                                     │
│ │profiles │ │profiles   │                                     │
│ │         │ │           │                                     │
│ │-license │ │-budget    │                                     │
│ │-rating  │ │-prefs     │                                     │
│ └─────────┘ └───────────┘                                     │
└─────────────────────────────────────────────────────────────────┘
          │ (owner_user_id reference)
┌─────────▼───────────────────────────────────────────────────────┐
│                     PROPERTY SERVICE                             │
│  ┌──────────────┐           ┌──────────────────┐               │
│  │ properties   │───────────│ property_photos  │               │
│  │              │ 1      * │                  │               │
│  │ - id (PK)    │           │ - photo_url      │               │
│  │ - owner_id   │           │ - is_primary     │               │
│  │ - location   │           └──────────────────┘               │
│  │   (PostGIS)  │                                               │
│  │ - media      │                                               │
│  │ - reports    │                                               │
│  │ - status     │                                               │
│  └──────┬───────┘                                               │
│         │                                                       │
└─────────┼───────────────────────────────────────────────────────┘
          │ (property_id reference)
┌─────────▼───────────────────────────────────────────────────────┐
│                   DISPATCH-GPS SERVICE                           │
│  ┌──────────────┐           ┌──────────────────┐               │
│  │    tours     │───────────│  tour_messages   │               │
│  │              │ 1      * │                  │               │
│  │ - id (PK)    │           │ - content        │               │
│  │ - property_id│           │ - sender_id      │               │
│  │ - buyer_id   │           └──────────────────┘               │
│  │ - agent_id   │                                               │
│  │ - status     │           ┌──────────────────┐               │
│  │ - rating     │           │ agent_locations  │               │
│  └──────────────┘           │                  │               │
│                             │ - location       │               │
│                             │   (PostGIS)      │               │
│                             │ - timestamp      │               │
│                             └──────────────────┘               │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Flujo de Datos: Nueva Propiedad → Alertas IA

```
┌──────────┐
│  Agente  │
│  lista   │
│propiedad │
└────┬─────┘
     │
     │ POST /properties
     ▼
┌────────────────┐
│ Property Svc   │
│ Guarda en DB   │
└────┬───────────┘
     │
     │ Emite evento: property.created
     ▼
┌────────────────┐
│   Event Bus    │
│   (SNS/SQS)    │
└────┬───────────┘
     │
     ├──────────────┬─────────────────┐
     │              │                 │
     ▼              ▼                 ▼
┌──────────┐  ┌──────────┐    ┌─────────────┐
│ AI Svc   │  │Notif Svc │    │  CRM Svc    │
│Genera    │  │Busca     │    │Sincroniza   │
│Report    │  │matches   │    │a Follow Up  │
└────┬─────┘  └────┬─────┘    │Boss         │
     │              │          └─────────────┘
     │              │
     │              │ Envía emails/SMS a agentes
     │              │ con preferencias matching
     │              ▼
     │         ┌──────────┐
     │         │SendGrid/ │
     │         │Twilio    │
     │         └──────────┘
     │
     │ PUT /properties/:id/reports
     ▼
┌────────────────┐
│ Property Svc   │
│ Adjunta PDF    │
│ a propiedad    │
└────────────────┘
```

---

## 6. Arquitectura de Red (AWS)

```
┌──────────────────────────────────────────────────────────────┐
│                        INTERNET                               │
└─────────────────────────┬────────────────────────────────────┘
                          │
                ┌─────────▼─────────┐
                │   Route 53 (DNS)  │
                │  api.omx.com      │
                └─────────┬─────────┘
                          │
                ┌─────────▼─────────┐
                │  CloudFront (CDN) │
                │  + AWS WAF        │
                └─────────┬─────────┘
                          │
┌─────────────────────────▼──────────────────────────────────────┐
│                         VPC (10.0.0.0/16)                       │
│                                                                 │
│  ┌────────────────────────────────────────────────────────────┐│
│  │              PUBLIC SUBNETS (3 AZs)                        ││
│  │  ┌─────────────────────────────────────────────┐          ││
│  │  │   Application Load Balancer (ALB)           │          ││
│  │  │   Ports: 80 (redirect) → 443 (TLS)          │          ││
│  │  └─────────────────┬───────────────────────────┘          ││
│  └────────────────────┼────────────────────────────────────────┘│
│                       │                                         │
│  ┌────────────────────▼────────────────────────────────────────┐│
│  │             PRIVATE SUBNETS (3 AZs)                         ││
│  │  ┌────────────────────────────────────────────┐            ││
│  │  │     EKS Cluster (Kubernetes)               │            ││
│  │  │  ┌──────────────────────────────────────┐  │            ││
│  │  │  │  Pods (microservicios)               │  │            ││
│  │  │  │  - API Gateway                       │  │            ││
│  │  │  │  - Auth Service                      │  │            ││
│  │  │  │  - Property Service                  │  │            ││
│  │  │  │  - Dispatch-GPS Service              │  │            ││
│  │  │  │  - ... (otros servicios)             │  │            ││
│  │  │  └──────────────────────────────────────┘  │            ││
│  │  └────────────────────────────────────────────┘            ││
│  └─────────────────────────────────────────────────────────────┘│
│                       │                                         │
│  ┌────────────────────▼────────────────────────────────────────┐│
│  │          PRIVATE SUBNETS - DATA LAYER (3 AZs)              ││
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    ││
│  │  │     RDS      │  │ ElastiCache  │  │ DocumentDB   │    ││
│  │  │  PostgreSQL  │  │    Redis     │  │   MongoDB    │    ││
│  │  │  (Multi-AZ)  │  │              │  │              │    ││
│  │  └──────────────┘  └──────────────┘  └──────────────┘    ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    NAT Gateways (2)                       │  │
│  │              Para tráfico saliente de private subnets    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 7. Flujo de Autenticación (JWT)

```
┌──────────┐                                          ┌──────────┐
│  Client  │                                          │  Server  │
│ (Mobile) │                                          │   API    │
└────┬─────┘                                          └────┬─────┘
     │                                                     │
     │  1. POST /auth/login                               │
     │     {email, password}                              │
     ├────────────────────────────────────────────────────>│
     │                                                     │
     │                                                     │  2. Valida
     │                                                     │     password
     │                                                     │     (bcrypt)
     │                                                     │
     │  3. {token, refreshToken}                          │
     │<────────────────────────────────────────────────────┤
     │                                                     │
     │  Guarda en SecureStore                             │
     │                                                     │
     │                                                     │
     │  4. GET /properties (con token)                    │
     │     Authorization: Bearer eyJhbG...                │
     ├────────────────────────────────────────────────────>│
     │                                                     │
     │                                                     │  5. Verifica
     │                                                     │     JWT
     │                                                     │     firma
     │                                                     │
     │  6. {properties: [...]}                            │
     │<────────────────────────────────────────────────────┤
     │                                                     │
     │                                                     │
     │  Después de 24 horas, token expira                 │
     │                                                     │
     │  7. GET /properties (con token expirado)           │
     ├────────────────────────────────────────────────────>│
     │                                                     │
     │  8. {error: "Token expired"}                       │
     │<────────────────────────────────────────────────────┤
     │                                                     │
     │  9. POST /auth/refresh                             │
     │     {refreshToken}                                 │
     ├────────────────────────────────────────────────────>│
     │                                                     │
     │ 10. {token: "nuevo_token"}                         │
     │<────────────────────────────────────────────────────┤
     │                                                     │
```

---

## 8. Matching Geoespacial (PostGIS)

```
Solicitud de Tour
       │
       ▼
┌─────────────────────────────────┐
│ 1. Obtener ubicación propiedad │
│    SELECT location FROM props   │
│    WHERE id = 12345             │
└────────────┬────────────────────┘
             │
             │ Result: POINT(-118.2437, 34.0522)
             ▼
┌─────────────────────────────────┐
│ 2. Buscar agentes en radio     │
│    SELECT agent_id,             │
│      ST_Distance(               │
│        location,                │
│        'POINT(-118.2437 34.0522)│
│      ) as distance              │
│    FROM agent_availability      │
│    WHERE is_available = true    │
│      AND ST_DWithin(            │
│        location,                │
│        'POINT(-118.2437 34.0522)│
│        40233.6 -- 25 millas     │
│      )                          │
│    ORDER BY distance ASC        │
│    LIMIT 5                      │
└────────────┬────────────────────┘
             │
             │ Results: [agent1, agent2, agent3]
             ▼
┌─────────────────────────────────┐
│ 3. Validar cada agente          │
│    checkAgentCanOperate()       │
│    - Estado verificado?         │
│    - Licencia en ese estado?    │
│    - Suscripción activa?        │
└────────────┬────────────────────┘
             │
             │ Valid agents: [agent1, agent3]
             ▼
┌─────────────────────────────────┐
│ 4. Enviar notificaciones push   │
│    a agentes válidos            │
└─────────────────────────────────┘
```

---

## 9. Event-Driven Architecture

```
┌───────────────┐
│ Property Svc  │
│ Crea propiedad│
└───────┬───────┘
        │
        │ publishEvent('property.created', {...})
        ▼
┌───────────────────────────────────────────────┐
│          Event Bus (AWS SNS Topic)            │
│  Topic: omx-property-events                   │
└───────┬───────────────┬──────────────┬────────┘
        │               │              │
        │ Subscribe     │ Subscribe    │ Subscribe
        ▼               ▼              ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  AI Service  │  │Notification  │  │  CRM Service │
│              │  │   Service    │  │              │
│ Genera       │  │              │  │ Sincroniza   │
│ Property     │  │ Busca agents │  │ a Follow Up  │
│ Pulse Report │  │ con matching │  │ Boss         │
│              │  │ preferences  │  │              │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                 │
       │                 │                 │
       ▼                 ▼                 ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Adjunta PDF  │  │ Envía emails │  │ Crea lead en │
│ a propiedad  │  │ personalizados│  │ CRM externo  │
└──────────────┘  └──────────────┘  └──────────────┘
```

**Beneficios:**
- ✅ Desacoplamiento: servicios no se conocen entre sí
- ✅ Escalabilidad: procesamiento asíncrono
- ✅ Resiliencia: si un subscriber falla, otros continúan
- ✅ Extensibilidad: agregar nuevos subscribers sin cambiar publishers

---

## 10. Ciclo de Vida de una Propiedad

```
┌───────────────┐
│     DRAFT     │ ← Agente crea propiedad, guarda borrador
└───────┬───────┘
        │ Agente presiona "Publicar"
        ▼
┌───────────────┐
│   PENDING     │ ← Esperando moderación de admin
│ VERIFICATION  │
└───────┬───────┘
        │
    ┌───┴────┐
    │        │
    ▼        ▼
┌──────┐  ┌──────────┐
│REJECT│  │  ACTIVE  │ ← Admin aprueba, visible en búsquedas
└──────┘  └────┬─────┘
               │
          ┌────┴─────┐
          │          │
          ▼          ▼
    ┌──────────┐  ┌──────┐
    │  UNDER   │  │ SOLD │ ← Transacción completada
    │ CONTRACT │  └──────┘
    └──────────┘
```

**Transiciones permitidas:**
- `draft` → `pending_verification` (agente publica)
- `pending_verification` → `active` (admin aprueba)
- `pending_verification` → `rejected` (admin rechaza)
- `active` → `under_contract` (oferta aceptada)
- `under_contract` → `sold` (cierre completado)
- Cualquier estado → `sold` (excepción)

---

## 11. Stack Tecnológico (Visual)

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND LAYER                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │ Agent App  │  │ Buyer App  │  │Admin Panel │            │
│  │React Native│  │React Native│  │  React +   │            │
│  │            │  │            │  │  Next.js   │            │
│  └────────────┘  └────────────┘  └────────────┘            │
└─────────────────────────────────────────────────────────────┘
                          │
                          │ HTTPS/WSS
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      API GATEWAY                             │
│               Kong / AWS API Gateway                         │
└─────────────────────────────────────────────────────────────┘
                          │
            ┌─────────────┼─────────────┐
            │             │             │
            ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│                   MICROSERVICES LAYER                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Node.js  │  │ Node.js  │  │  Python  │  │ Node.js  │   │
│  │ Express  │  │ Express  │  │ FastAPI  │  │Socket.io │   │
│  │          │  │          │  │          │  │          │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                          │
            ┌─────────────┼─────────────┐
            │             │             │
            ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                  │
│  │PostgreSQL│  │  Redis   │  │ MongoDB  │                  │
│  │+ PostGIS │  │  Cache   │  │ Auditoría│                  │
│  └──────────┘  └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────────────┘
                          │
            ┌─────────────┼─────────────┐
            │             │             │
            ▼             ▼             ▼
┌─────────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Stripe  │  │SendGrid  │  │  Twilio  │  │ DocuSign │   │
│  │  Pagos   │  │  Email   │  │   SMS    │  │  Firma   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 12. Deployment Pipeline

```
┌────────────┐
│ Developer  │
│  commits   │
│  to main   │
└─────┬──────┘
      │
      │ git push origin main
      ▼
┌──────────────────┐
│  GitHub Actions  │
│  Workflow Start  │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│   Run Tests      │
│  - Unit tests    │
│  - Integration   │
│  - Linting       │
└─────┬────────────┘
      │
      │ Tests pass ✓
      ▼
┌──────────────────┐
│  Build Docker    │
│  Images          │
│  - auth-service  │
│  - property-svc  │
│  - ... (todos)   │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│  Push to ECR     │
│  (Amazon)        │
│  Tag: sha-abc123 │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│  Update EKS      │
│  - Rolling update│
│  - Zero downtime │
│  - Health checks │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│  Run Smoke Tests │
│  - Health checks │
│  - Critical APIs │
└─────┬────────────┘
      │
      │ All pass ✓
      ▼
┌──────────────────┐
│ Notify Team      │
│  - Slack message │
│  - Email         │
└──────────────────┘
```

**Tiempo total:** 10-15 minutos (desde commit hasta production)

---

## 13. Escalamiento Automático

```
Métrica: CPU > 70%
       │
       ▼
┌──────────────────┐
│ HPA detecta      │
│ alta carga       │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│ Crear nuevo pod  │
│ Replicas: 3 → 4  │
└─────┬────────────┘
      │
      ▼
┌──────────────────┐
│ Load Balancer    │
│ distribuye       │
│ tráfico a 4 pods │
└─────┬────────────┘
      │
      │ CPU baja a 50%
      ▼
┌──────────────────┐
│ HPA escala down  │
│ Replicas: 4 → 3  │
└──────────────────┘
```

**Configuración:**
- Min replicas: 2
- Max replicas: 10
- Target CPU: 70%
- Cooldown: 5 minutos

---

## 14. Monitoreo de Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    APLICACIONES                              │
│   Generan logs, métricas, traces                            │
└──────────────┬──────────────────────────────────────────────┘
               │
               ├──────────────┬─────────────────┐
               │              │                 │
               ▼              ▼                 ▼
         ┌─────────┐    ┌─────────┐      ┌─────────┐
         │CloudWatch│    │New Relic│      │Datadog  │
         │  Logs    │    │   APM   │      │ Metrics │
         └────┬─────┘    └────┬────┘      └────┬────┘
              │               │                 │
              └───────────────┼─────────────────┘
                              │
                              ▼
                     ┌──────────────┐
                     │  Dashboards  │
                     │  - Latency   │
                     │  - Errors    │
                     │  - Throughput│
                     └──────┬───────┘
                            │
                            │ Threshold exceeded
                            ▼
                     ┌──────────────┐
                     │   Alertas    │
                     │  - Slack     │
                     │  - PagerDuty │
                     │  - Email     │
                     └──────────────┘
```

---

## 15. Backup y Recovery

```
┌─────────────────────┐
│  RDS PostgreSQL     │
│  Producción         │
└──────────┬──────────┘
           │
           │ Automated Snapshots (diarios)
           ▼
┌─────────────────────┐
│  Snapshots S3       │
│  Retención: 30 días │
└──────────┬──────────┘
           │
           │ Lifecycle Policy (90 días)
           ▼
┌─────────────────────┐
│  Glacier Storage    │
│  Archivo largo plazo│
└─────────────────────┘

En caso de disaster:
┌─────────────────────┐
│ Restaurar desde     │
│ snapshot más        │
│ reciente            │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Nueva instancia RDS │
│ Datos restaurados   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Actualizar config   │
│ de microservicios   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Sistema online      │
│ RTO: 1 hora         │
│ RPO: 15 minutos     │
└─────────────────────┘
```

---

## 16. Integración con CRMs

```
┌──────────────┐
│ Tour         │
│ Completado   │
└──────┬───────┘
       │
       │ Evento: tour.completed
       ▼
┌──────────────────┐
│ CRM Integration  │
│    Service       │
└──────┬───────────┘
       │
       │ Obtiene conexión CRM del agente
       ▼
┌──────────────────┐
│  crm_connections │
│  CRM Type:       │
│  'follow_up_boss'│
└──────┬───────────┘
       │
       │ Selecciona adaptador
       ▼
┌──────────────────┐
│FollowUpBoss     │
│ Adapter          │
└──────┬───────────┘
       │
       │ syncLead()
       ▼
┌──────────────────┐
│ Follow Up Boss   │
│ External API     │
│ POST /people     │
└──────┬───────────┘
       │
       │ Retorna lead_id
       ▼
┌──────────────────┐
│  crm_sync_logs   │
│  Status: success │
│  CRM ID: 12345   │
└──────────────────┘
```

**CRMs Soportados (preparados):**
- Follow Up Boss
- Chime
- BoomTown
- kvCORE
- LionDesk
- Propertybase
- Real Geeks
- Top Producer
- Realvolve
- Zoho CRM

---

## 17. Generación de Property Pulse Report

```
┌──────────────┐
│ Propietario  │
│ solicita     │
│ reporte      │
└──────┬───────┘
       │
       │ POST /ai/property-pulse
       ▼
┌──────────────────┐
│   AI Service     │
│   (Python)       │
└──────┬───────────┘
       │
       ├──────────────┬─────────────────┐
       │              │                 │
       ▼              ▼                 ▼
┌──────────┐    ┌──────────┐     ┌──────────┐
│ATTOM Data│    │Zillow API│     │ OpenAI   │
│API       │    │(Comps)   │     │ GPT-4    │
│Detalles  │    │          │     │Marketing │
└────┬─────┘    └────┬─────┘     └────┬─────┘
     │               │                 │
     └───────────────┼─────────────────┘
                     │
                     ▼
           ┌──────────────────┐
           │ Procesar datos   │
           │ - Valoración     │
           │ - Comps analysis │
           │ - Market trends  │
           └────────┬─────────┘
                    │
                    ▼
           ┌──────────────────┐
           │  Generar PDF     │
           │  (wkhtmltopdf)   │
           └────────┬─────────┘
                    │
                    │ Upload a S3
                    ▼
           ┌──────────────────┐
           │  S3 Bucket       │
           │  omx-reports/    │
           │  12345/pulse.pdf │
           └────────┬─────────┘
                    │
                    │ PUT /properties/:id/reports
                    ▼
           ┌──────────────────┐
           │ Property Service │
           │ Adjunta URL      │
           │ a propiedad      │
           └──────────────────┘
```

**Tiempo total:** < 60 segundos

---

## 18. Sistema de Licencia Maestra (Compliance)

```
┌────────────────────────────────────────────────────────┐
│              OFFMARKETXCHANGE, INC.                    │
│                                                        │
│  Licencias de Correduría por Estado:                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │California│  │  Texas   │  │ Florida  │            │
│  │BRE123456 │  │TX9876543 │  │FL135790  │            │
│  │Exp:2026  │  │Exp:2025  │  │Exp:2027  │            │
│  └──────────┘  └──────────┘  └──────────┘            │
│  + 12 estados más...                                  │
└────────────────────────────────────────────────────────┘
                     │
                     │ Permite operar bajo su licencia
                     ▼
┌────────────────────────────────────────────────────────┐
│                AGENTES SUSCRITOS                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │Carlos    │  │  Jane    │  │  Mike    │            │
│  │Lic. en CA│  │Lic. en TX│  │Lic. en NY│            │
│  │          │  │          │  │          │            │
│  │Puede     │  │Puede     │  │Puede     │            │
│  │operar en:│  │operar en:│  │operar en:│            │
│  │CA,TX,FL  │  │TX,FL,CA  │  │NY,FL,TX  │            │
│  │+ 12 más  │  │+ 12 más  │  │+ 12 más  │            │
│  └──────────┘  └──────────┘  └──────────┘            │
│  ... 1,000+ agentes                                   │
└────────────────────────────────────────────────────────┘
```

**Ventaja Competitiva:**
- Agente con licencia solo en California puede tomar tours en Texas, Florida, etc.
- Expansión geográfica sin restricciones
- OMX asume responsabilidad legal como correduría

---

## 19. Métricas de Performance (SLOs)

```
Service Level Objectives (SLOs):

┌─────────────────┬──────────┬───────────┬──────────┐
│     Métrica     │ Target   │ Actual    │ Status   │
├─────────────────┼──────────┼───────────┼──────────┤
│ Uptime          │ 99.9%    │ 99.95%    │ ✅ OK    │
│ API Latency p95 │ < 200ms  │ 150ms     │ ✅ OK    │
│ API Latency p99 │ < 500ms  │ 380ms     │ ✅ OK    │
│ Error Rate      │ < 0.1%   │ 0.05%     │ ✅ OK    │
│ Tour Match Time │ < 5 min  │ 3.2 min   │ ✅ OK    │
│ GPS Accuracy    │ < 15m    │ 8m        │ ✅ OK    │
│ Push Notif Lat. │ < 3s     │ 1.8s      │ ✅ OK    │
└─────────────────┴──────────┴───────────┴──────────┘

Performance Dashboard: https://grafana.omx.com
```

---

## 20. Costos Operacionales (Proyección)

```
┌─────────────────────────────────────────────────────┐
│           COSTOS MENSUALES ESTIMADOS                 │
│                  (Producción)                        │
├─────────────────────────────────────────────────────┤
│                                                      │
│  Infrastructure:                                     │
│  ├─ EKS Cluster              $73                    │
│  ├─ EC2 Instances (5)        $380                   │
│  ├─ RDS PostgreSQL           $350                   │
│  ├─ ElastiCache Redis        $50                    │
│  ├─ DocumentDB MongoDB       $200                   │
│  └─ Data Transfer            $100                   │
│                               ─────                  │
│  Subtotal Infrastructure:    $1,153                 │
│                                                      │
│  Services:                                           │
│  ├─ Stripe (fees)            $50                    │
│  ├─ SendGrid                 $30                    │
│  ├─ Twilio SMS               $100                   │
│  ├─ OpenAI API               $200                   │
│  ├─ ATTOM Data               $150                   │
│  └─ Monitoring (Datadog)     $100                   │
│                               ─────                  │
│  Subtotal Services:          $630                   │
│                                                      │
│  TOTAL:                      $1,783/mes              │
│                                                      │
│  Con 1,000 agentes @ $49.99/mes = $49,990/mes       │
│  Margen bruto: $48,207/mes (96%)                    │
└─────────────────────────────────────────────────────┘
```

---

**Documentación visual completada.**  
**Para diagramas interactivos:** Importar a Draw.io o Lucidchart

**Fecha de última actualización:** 23 de Octubre de 2025

