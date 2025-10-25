# Roadmap Técnico de Desarrollo
## OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Duración Total:** 637 horas (basado en estimación WBS)

---

## 1. Resumen del Plan

### 1.1 Fases del Proyecto

| Fase | Duración | Horas | Descripción |
|------|----------|-------|-------------|
| **Fase 1** | Semanas 1-3 | 124h | Diseño y Arquitectura |
| **Fase 2** | Semanas 4-5 | 37h | Infraestructura y Base de Datos |
| **Fase 3** | Semanas 6-9 | 124h | Desarrollo Backend (Microservicios) |
| **Fase 4** | Semanas 10-15 | 198h | Desarrollo Frontend (Apps) |
| **Fase 5** | Semanas 16-17 | 64h | Integraciones Externas y Seguridad |
| **Fase 6** | Semanas 18-19 | 46h | Despliegue y Monitoreo |
| **Fase 7** | Semanas 20-21 | 44h | Go Live y Mantenimiento |
| **TOTAL** | **21 semanas** | **637h** | **~4.5 meses con equipo completo** |

---

## 2. FASE 1: Diseño y Arquitectura (124 horas)

### Semana 1-2

#### Sprint 1.1: Kickoff y Definición de Contextos (12h)
**Responsable:** Tech Lead + Product Owner

**Tareas:**
- [x] Reunión de kickoff técnico (4h)
- [x] Análisis profundo de requisitos del PRD (4h)
- [x] Definición de Bounded Contexts (DDD): Usuarios, Propiedades, Pagos, Despacho-GPS, Cumplimiento (4h)

**Entregables:**
- Documento de Bounded Contexts
- Diagrama de Event Storming

---

#### Sprint 1.2: Diseño UX/UI (60h)
**Responsable:** Product Designer + UX Lead

**Tareas:**
- [ ] Diseño de Flujo 1: Onboarding del Agente (12h)
  - Registro, subida de documentos
  - Pantalla "Pendiente de Verificación"
  - Configuración de pago (Stripe)
  
- [ ] Diseño de Flujo 2: App del Agente (Core) (15h)
  - Pantalla principal con mapa
  - Toggle "Disponible/Ocupado"
  - Modal de "Nuevo Tour" con temporizador
  - Pantalla de Tour Activo con chat y navegación
  
- [ ] Diseño de Flujo 3: App del Comprador (Core) (15h)
  - Pantalla de mapa con propiedades
  - Detalle de propiedad
  - Pantalla de solicitud de tour
  - Tracking de agente en tiempo real
  
- [ ] Diseño de Flujo 4: Flujos Post-Tour (10h)
  - Pantalla de calificación (5 estrellas)
  - Conexión con lenders (formulario)
  - Firma digital (DocuSign integration)
  
- [ ] Diseño de Flujo 5: Panel de Administración (8h)
  - Dashboard con métricas
  - Módulo de verificación de agentes
  - Módulo de gestión de licencias de correduría

**Entregables:**
- Wireframes de 50+ pantallas (Figma)
- Prototipos interactivos
- Sistema de diseño (Design System)

---

### Semana 3

#### Sprint 1.3: Modelado y Stack (14h)
**Responsable:** Tech Lead + Senior Backend

**Tareas:**
- [x] Modelado de dominio (DDD): entidades, agregados, repositorios (10h)
- [x] Selección final de stack tecnológico (4h)
  - Backend: Node.js + Python decision rationale
  - Frontend: React Native vs Flutter → React Native
  - Database: PostgreSQL + PostGIS vs MongoDB → PostgreSQL
  - Cloud: AWS vs GCP vs Azure → AWS

**Entregables:**
- Documento de modelado de dominio
- ADR (Architecture Decision Records)

---

#### Sprint 1.4: Diseño de Arquitectura de Microservicios (8h)
**Responsable:** Tech Lead

**Tareas:**
- [x] Definir schema de API Gateway (endpoints, routing) (3h)
- [x] Definir comunicación inter-servicio: REST + Event Bus (2h)
- [x] Diseñar estrategia de autenticación y roles (RBAC) (3h)

**Entregables:**
- [x] docs/02-Technical-Architecture-Document.md
- Diagrama de microservicios

---

#### Sprint 1.5: Compliance y Verificación (24h)
**Responsable:** Senior Backend + Legal

**Tareas:**
- [ ] Evaluación de cumplimiento legal (RESPA, CCPA) (6h)
- [ ] Diseño de flujo de "Verificación de Agente" (8h)
  - Máquina de estados: Pending → Verified → Rejected → Expired
  - Datos a capturar: foto de licencia, número, estado, expiración
- [ ] Diseño de lógica de "Licencia Maestra" (10h)
  - Modelar entidad `broker_licenses`
  - Diseñar función `checkAgentCanOperate(agent_id, property_state)`
  - Definir flujo de validación

**Entregables:**
- [x] docs/06-Security-and-Compliance.md
- Diagrama de flujo de verificación
- Especificación de función de Licencia Maestra

---

## 3. FASE 2: Infraestructura y Base de Datos (37 horas)

### Semana 4

#### Sprint 2.1: Configuración de AWS (5h)
**Responsable:** DevOps Engineer

**Tareas:**
- [ ] Configurar cuentas AWS (dev, staging, prod) (2h)
- [ ] Configurar políticas IAM con least privilege (2h)
- [ ] Configurar AWS Secrets Manager (1h)

**Entregables:**
- Cuentas AWS configuradas
- IAM roles y políticas documentados

---

#### Sprint 2.2: Base de Datos (14h)
**Responsable:** Backend Senior

**Tareas:**
- [ ] Instalación y configuración de PostgreSQL con PostGIS (6h)
  - Configurar extensión PostGIS
  - Configurar índices espaciales
  
- [x] Diseño de esquemas de base de datos (8h)
  - Auth Service: `users`, `user_sessions`
  - User Service: `user_profiles`, `agent_profiles`, `buyer_profiles`
  - Property Service: `properties` con PostGIS, `property_photos`
  - Compliance Service: `agent_documents`, `broker_licenses`
  - Dispatch Service: `tours`, `agent_locations`, `agent_availability`
  - Payment Service: `subscriptions`, `invoices`
  - Notification Service: `notification_templates`, `notification_log`
  - CRM Service: `crm_connections`, `crm_sync_logs`
  - AI Service: `property_reports`, `ai_predictions`

**Entregables:**
- [x] docs/03-Database-Schema-Documentation.md
- [x] scripts/init-db.sql
- [ ] Archivos de migración por servicio

---

### Semana 5

#### Sprint 2.3: Infraestructura como Código (18h)
**Responsable:** DevOps Engineer

**Tareas:**
- [ ] Terraform/CDK para VPC, subnets, security groups (8h)
- [ ] Configuración de AWS API Gateway (opcional) (6h)
- [ ] Configuración de Load Balancers (4h)

**Entregables:**
- Terraform scripts en `infrastructure/terraform/`
- Infraestructura deployable con un comando

---

## 4. FASE 3: Desarrollo Backend - Microservicios (124 horas)

### Semana 6-7

#### Sprint 3.1: Auth Service (12h)
**Responsable:** Backend Mid

**Tareas:**
- [x] Implementar endpoints: `/register`, `/login`, `/verify` (6h)
- [ ] Completar con roles específicos: agent, buyer, admin, broker (3h)
- [ ] Middleware de autenticación y autorización (3h)

**Entregables:**
- Auth Service funcional con JWT
- Tests unitarios (>80% coverage)

---

#### Sprint 3.2: User Service (12h)
**Responsable:** Backend Mid

**Tareas:**
- [x] Implementar CRUD de perfiles de usuario (4h)
- [ ] Agregar campos específicos para agentes: `license_number`, `license_state`, `verification_status` (4h)
- [ ] Endpoint de preferencias de notificación (4h)

**Entregables:**
- User Service funcional
- Tests unitarios

---

#### Sprint 3.3: Property Service (20h)
**Responsable:** Backend Senior

**Tareas:**
- [x] Implementar CRUD completo de propiedades (8h)
- [x] Implementar búsqueda geoespacial con PostGIS (6h)
- [ ] Implementar endpoints de moderación (admin) (3h)
- [ ] Integración con Event Bus para emisión de eventos (3h)

**Entregables:**
- Property Service funcional con PostGIS
- Endpoints de búsqueda optimizados
- Tests de integración con PostGIS

---

### Semana 8

#### Sprint 3.4: Compliance Service (24h)
**Responsable:** Backend Senior

**Tareas:**
- [ ] Endpoints para upload de documentos (Multer + Sharp) (8h)
- [ ] Implementar cola de verificación (admin panel) (6h)
- [ ] Implementar CRUD de `broker_licenses` (4h)
- [ ] Implementar función `checkAgentCanOperate()` (6h)

**Entregables:**
- Compliance Service funcional
- Lógica de Licencia Maestra implementada
- Auditoría en MongoDB

---

#### Sprint 3.5: Dispatch-GPS Service (16h)
**Responsable:** Backend Senior + Backend Mid

**Tareas:**
- [ ] Configurar servidor WebSocket (Socket.io) (4h)
- [ ] Implementar `onAgentLocationUpdate` (GPS tracking) (4h)
- [ ] Implementar algoritmo de matching geoespacial (6h)
- [ ] Implementar `onTourAccept` y gestión de tours (2h)

**Entregables:**
- Dispatch Service con WebSockets funcional
- Algoritmo de matching probado (<5 segundos)

---

### Semana 9

#### Sprint 3.6: Notification Service (14h)
**Responsable:** Backend Mid

**Tareas:**
- [ ] Integración con SendGrid (emails) (4h)
- [ ] Integración con Twilio (SMS) (4h)
- [ ] Sistema de templates y personalización (4h)
- [ ] Gestión de preferencias de usuario (2h)

**Entregables:**
- Notification Service funcional
- Templates configurables

---

#### Sprint 3.7: Payment Service (14h)
**Responsable:** Backend Senior

**Tareas:**
- [ ] Integración con Stripe Subscriptions (6h)
- [ ] Implementar webhook handler de Stripe (4h)
- [ ] Gestión de suscripciones (cancelar, renovar) (4h)

**Entregables:**
- Payment Service funcional
- PCI-DSS compliant (via Stripe)

---

#### Sprint 3.8: Integraciones y Tests (14h)
**Responsable:** Todo el equipo backend

**Tareas:**
- [ ] Integración con DocuSign (envelopes, firma) (10h)
- [ ] Tests de integración entre servicios (4h)

**Entregables:**
- Integración DocuSign funcional
- Suite de tests E2E

---

## 5. FASE 4: Desarrollo Frontend (198 horas)

### Semana 10-12

#### Sprint 4.1: Admin Panel (React/Next.js) (44h)
**Responsable:** Frontend Developer

**Tareas:**
- [ ] Módulo de Login y Auth (6h)
- [ ] Dashboard con métricas (8h)
- [ ] Módulo: Cola de Verificación de Agentes (12h)
  - Ver lista de pendientes
  - Ver detalles de documentos
  - Botones "Aprobar/Rechazar"
- [ ] Módulo: Gestión de Licencias de Correduría (10h)
  - CRUD de licencias por estado
  - Alertas de expiración
- [ ] Módulo: Moderación de Propiedades (8h)

**Entregables:**
- Admin Panel funcional
- Integración con backend completa

---

### Semana 13-15

#### Sprint 4.2: Apps React Native (120h)
**Responsable:** Mobile Lead + 2 Mobile Developers

**Tareas:**

**Configuración y Common (20h):**
- [ ] Setup de proyecto React Native (Expo) (4h)
- [ ] Configuración de navegación (React Navigation) (4h)
- [ ] Implementar Auth screens (Login, Register) (8h)
- [ ] Configurar Redux Toolkit para estado global (4h)

**Agent App - Onboarding (16h):**
- [ ] Pantalla de subida de documentos (licencia/ID) (8h)
- [ ] Pantalla de "Verificación en Proceso" (4h)
- [ ] Integración con Stripe para suscripción (4h)

**Agent App - Core Functionality (32h):**
- [ ] Dashboard con toggle de disponibilidad (8h)
- [ ] Integración de GPS en segundo plano (8h)
- [ ] Mapa con react-native-maps (6h)
- [ ] Modal de "Nuevo Tour" con temporizador (10h)

**Agent App - Tour Flow (16h):**
- [ ] Pantalla de Tour Activo (navegación, ETA) (8h)
- [ ] Chat in-app con GiftedChat (6h)
- [ ] Pantalla de finalización y notas (2h)

**Buyer App - Core (28h):**
- [ ] Pantalla de mapa con pines de propiedades (10h)
- [ ] Detalle de propiedad (galería, specs) (8h)
- [ ] Solicitud de tour (UI + integración) (6h)
- [ ] Pantalla de tracking de agente (4h)

**Push Notifications (8h):**
- [ ] Configuración de Firebase (APNS + FCM) (4h)
- [ ] Handlers de notificaciones (4h)

**Entregables:**
- Agent App funcional (iOS + Android)
- Buyer App funcional (iOS + Android)
- Apps conectadas al backend

---

#### Sprint 4.3: Integraciones Frontend (14h)
**Responsable:** Mobile Developer

**Tareas:**
- [ ] Integración de geolocalización en tiempo real (6h)
- [ ] Integración de notificaciones push (4h)
- [ ] Flujo de DocuSign en frontend (4h)

---

## 6. FASE 5: Integraciones Externas y Seguridad (64 horas)

### Semana 16

#### Sprint 5.1: Stripe y Secrets (20h)
**Responsable:** Backend Senior + DevOps

**Tareas:**
- [ ] Integración completa de Stripe y pruebas PCI-DSS (12h)
- [ ] Gestión de secrets con AWS Secrets Manager (8h)
  - Rotación automatizada de secrets
  - Integración con Kubernetes

**Entregables:**
- Sistema de pagos compliant PCI-DSS
- Secrets rotados automáticamente

---

#### Sprint 5.2: Lenders e Integraciones (10h)
**Responsable:** Backend Mid

**Tareas:**
- [ ] Definir API para partners lenders (4h)
- [ ] Implementar endpoint `POST /tours/:id/request-preapproval` (6h)

---

### Semana 17

#### Sprint 5.3: Compliance CCPA y RESPA (10h)
**Responsable:** Backend Senior + Legal

**Tareas:**
- [ ] Implementar endpoints de CCPA (exportar/eliminar datos) (6h)
- [ ] Banners de consentimiento y disclosure RESPA (4h)

---

#### Sprint 5.4: Security Hardening (24h)
**Responsable:** Security Engineer + DevOps

**Tareas:**
- [ ] Configuración de AWS WAF (8h)
- [ ] Implementar HTTPS/TLS 1.3 (4h)
- [ ] API de verificación de licencias (integración ARELLO) (12h)

**Entregables:**
- Sistema protegido con WAF
- Verificación automática de licencias (con fallback manual)

---

## 7. FASE 6: Despliegue y Monitoreo (46 horas)

### Semana 18

#### Sprint 6.1: CI/CD (8h)
**Responsable:** DevOps Engineer

**Tareas:**
- [ ] Pipeline de CI/CD con GitHub Actions (8h)
  - Build de Docker images
  - Push a ECR
  - Deploy a EKS
  - Smoke tests

**Entregables:**
- [x] `.github/workflows/deploy-production.yml` (documentado)
- Deployments automáticos

---

#### Sprint 6.2: Despliegue a Staging (8h)
**Responsable:** DevOps + Tech Lead

**Tareas:**
- [ ] Deploy de microservicios a EKS staging (6h)
- [ ] Configurar Load Balancer y DNS (2h)

---

#### Sprint 6.3: Escalado y Performance (16h)
**Responsable:** DevOps + Backend Senior

**Tareas:**
- [ ] Configurar HPA (Horizontal Pod Autoscaler) (8h)
  - Especialmente para Dispatch-GPS Service
- [ ] Configurar logging centralizado (CloudWatch) (4h)
- [ ] Configurar monitoreo con Datadog/New Relic (4h)

**Entregables:**
- Auto-scaling configurado
- Dashboards de monitoreo

---

### Semana 19

#### Sprint 6.4: Pruebas de Carga (8h)
**Responsable:** Backend Senior + QA

**Tareas:**
- [ ] Simular 1,000 agentes enviando GPS pings cada 30s (4h)
- [ ] Simular 100 solicitudes de tour simultáneas (4h)

**Entregables:**
- Reporte de performance
- Identificación de cuellos de botella

---

#### Sprint 6.5: Monitoring y Alertas (6h)
**Responsable:** DevOps

**Tareas:**
- [ ] Configurar alertas críticas (PagerDuty) (3h)
- [ ] Configurar alertas de warning (Slack) (3h)

---

## 8. FASE 7: Go Live y Mantenimiento (44 horas)

### Semana 20

#### Sprint 7.1: Pruebas UAT (8h)
**Responsable:** QA + Product Owner

**Tareas:**
- [ ] UAT con 10 agentes beta reales (6h)
- [ ] Corrección de bugs encontrados (2h)

---

#### Sprint 7.2: Security Hardening (8h)
**Responsable:** Security Team

**Tareas:**
- [ ] Penetration testing (6h)
- [ ] Remediation de vulnerabilidades (2h)

---

#### Sprint 7.3: Capacitación (6h)
**Responsable:** Product Owner

**Tareas:**
- [ ] Entrenar equipo de soporte en panel de admin (3h)
- [ ] Crear documentación para soporte (3h)

---

### Semana 21

#### Sprint 7.4: Carga de Datos Iniciales (8h)
**Responsable:** Compliance Officer + Admin

**Tareas:**
- [ ] Ingresar licencias de correduría en estados de lanzamiento (4h)
  - California: BRE00123456
  - Texas: TX9876543
  - Florida: FL12345678
- [ ] Cargar propiedades seed de SellWithoutRealtors.com (4h)

---

#### Sprint 7.5: Go Live (14h)
**Responsable:** Todo el equipo

**Tareas:**
- [ ] Deploy final a producción (3h)
- [ ] Monitoreo intensivo primeras 48 horas (8h)
- [ ] Respuesta a incidentes (3h buffer)

**Entregables:**
- Sistema en producción
- Runbooks de operación
- Status page configurado

---

## 9. Post-Launch: Iteración Continua

### Semana 22+ (Ongoing)

#### Sprint 8.1: Monitoreo y Optimización
**Tareas recurrentes:**
- [ ] Análisis de métricas semanales
- [ ] Optimización de queries lentos
- [ ] Respuesta a feedback de usuarios
- [ ] Bug fixes

---

#### Sprint 8.2: Features Fase 2
**Según Roadmap de Producto:**
- [ ] Sistema de calificaciones (5 estrellas)
- [ ] Property Pulse Report con IA
- [ ] Integración CRM (Follow Up Boss, Chime)
- [ ] Expansión a 5 estados adicionales

---

## 10. Gestión del Proyecto

### 10.1 Metodología

**Framework:** Scrum

**Sprints:** 2 semanas

**Ceremonias:**
- **Daily Standup:** 15 minutos diarios
- **Sprint Planning:** Lunes (2 horas)
- **Sprint Review:** Viernes (1 hora)
- **Sprint Retrospective:** Viernes (1 hora)

---

### 10.2 Roles y Responsabilidades

| Rol | Responsabilidad | Persona |
|-----|-----------------|---------|
| **Product Owner** | Priorización, visión del producto | TBD |
| **Scrum Master** | Facilitar Scrum, remover blockers | TBD |
| **Tech Lead** | Arquitectura, decisiones técnicas | TBD |
| **Backend Senior** | Microservicios complejos (Compliance, Dispatch, AI) | TBD |
| **Backend Mid** | Microservicios estándar (Auth, User, Notification) | TBD |
| **Mobile Lead** | Apps React Native, arquitectura móvil | TBD |
| **DevOps Engineer** | AWS, Kubernetes, CI/CD | TBD |
| **QA Engineer** | Testing, automatización | TBD |
| **Product Designer** | UI/UX, prototipos | TBD |

---

### 10.3 Herramientas de Gestión

- **Jira:** Planning, tracking de tickets
- **Confluence:** Wiki del proyecto
- **Figma:** Diseños y prototipos
- **GitHub:** Código, PRs, code reviews
- **Slack:** Comunicación diaria
- **Zoom:** Reuniones remotas

---

## 11. Hitos Críticos (Milestones)

| Milestone | Fecha | Criterios de Éxito |
|-----------|-------|--------------------|
| **M1: Arquitectura Aprobada** | Semana 3 | Documentación técnica completa, design review pasado |
| **M2: Infraestructura Lista** | Semana 5 | AWS configurado, bases de datos desplegadas |
| **M3: Backend MVP** | Semana 9 | 7 microservicios core funcionando, APIs probadas |
| **M4: Apps MVP** | Semana 15 | Agent App + Buyer App funcionales, conectadas a backend |
| **M5: Staging Deploy** | Semana 18 | Sistema completo en staging, load tests pasados |
| **M6: Beta Launch** | Semana 20 | 10 agentes beta usando el sistema, bugs críticos resueltos |
| **M7: Production Launch** | Semana 21 | Sistema en producción, primeros usuarios reales |

---

## 12. Riesgos Técnicos

| Riesgo | Probabilidad | Impacto | Mitigación | Owner |
|--------|--------------|---------|------------|-------|
| **Complejidad de PostGIS** | Media | Alto | POC temprano, consultor experto | Backend Senior |
| **Performance de WebSockets** | Media | Crítico | Load testing desde semana 10, escalar pods | DevOps |
| **Integraciones de terceros (Stripe, Twilio)** | Baja | Medio | Usar SDKs oficiales, ambientes de prueba | Backend |
| **GPS accuracy en apps** | Media | Alto | Testing extensivo en dispositivos reales | Mobile Lead |
| **Coordinación entre 11 personas** | Alta | Medio | Daily standups, Scrum Master dedicado | Scrum Master |

---

## 13. Dependencias Críticas

### Dependencias Externas
- **Licencias de Correduría:** Deben obtenerse ANTES de lanzar en cada estado (6-9 meses lead time)
- **Cuentas de APIs:** Stripe, SendGrid, Twilio, OpenAI (configurar en semana 1)
- **Revisión Legal:** Compliance RESPA/CCPA debe completarse antes de go-live

### Dependencias Internas
- **Property Service** depende de **Auth Service** (para autenticación)
- **Dispatch Service** depende de **Compliance Service** (para `checkAgentCanOperate`)
- **Mobile Apps** dependen de **todos los backends** (integración completa)

---

## 14. Criterios de Completitud (Definition of Done)

Para que una feature se considere "Done":

- [x] Código escrito y funcional
- [x] Tests unitarios escritos (>80% coverage)
- [x] Tests de integración pasando
- [x] Code review aprobado por senior
- [x] Documentación actualizada (inline comments + docs/)
- [x] Deployed a staging y probado
- [x] Security review pasado (si aplica)
- [x] Performance acceptable (si aplica)
- [x] Product Owner aprueba funcionalidad

---

## 15. Calendario de Entregas

### Entregables Principales

| Semana | Entregable | Status |
|--------|------------|--------|
| 3 | 📋 Documentación completa (PRD, Architecture, DB, API) | ✅ Completado |
| 5 | 🏗️ Infraestructura AWS configurada | 🔄 Pendiente |
| 9 | ⚙️ Backend MVP (7 microservicios) | 🔄 Pendiente |
| 15 | 📱 Apps móviles MVP | 🔄 Pendiente |
| 18 | 🚀 Deploy en Staging | 🔄 Pendiente |
| 20 | 🧪 Beta con usuarios reales | 🔄 Pendiente |
| 21 | 🎉 Production Launch | 🔄 Pendiente |

---

## 16. Presupuesto de Horas por Perfil

Basado en estimación WBS ajustada:

| Perfil | Horas Totales | Costo Estimado (@ $80/h) |
|--------|---------------|--------------------------|
| **Senior Developer** | 198h | $15,840 |
| **Mid Developer** | 439h | $35,120 (@ $80/h) |
| **Total** | **637h** | **$50,960** |

**Nota:** Con equipo de 11 personas trabajando en paralelo, el proyecto toma ~4.5 meses.

---

## 17. Próximos Pasos Inmediatos

### Esta Semana
- [x] ✅ Crear documentación completa (COMPLETADO)
- [ ] 🔄 Kickoff meeting con equipo completo
- [ ] 🔄 Setup de herramientas (Jira, Confluence, Slack)
- [ ] 🔄 Crear repositorio de GitHub y estructura inicial

### Próxima Semana
- [ ] Iniciar Sprint 1.1: Bounded Contexts
- [ ] Iniciar diseño de wireframes (Figma)
- [ ] Configurar cuentas AWS

### Próximo Mes
- [ ] Completar Fase 1 (Diseño y Arquitectura)
- [ ] Iniciar Fase 2 (Infraestructura)
- [ ] Contratar/onboard equipo faltante

---

## 18. Métricas de Progreso

**Actualizadas semanalmente:**

```
Sprint 1  [████████████████████] 100% - Documentación (Completado)
Sprint 2  [░░░░░░░░░░░░░░░░░░░░]   0% - Kickoff (Pendiente)
Sprint 3  [░░░░░░░░░░░░░░░░░░░░]   0% - Diseño UX (Pendiente)
...
```

**Dashboard de Progreso:** https://jira.omx.com/dashboard

---

**Documento aprobado por:**
- [ ] Tech Lead
- [ ] Product Owner
- [ ] Engineering Manager

**Fecha de última actualización:** 23 de Octubre de 2025  
**Próxima revisión:** Cada viernes (Sprint Review)

