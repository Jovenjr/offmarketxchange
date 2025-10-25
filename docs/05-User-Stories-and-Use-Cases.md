# Historias de Usuario y Casos de Uso
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025

---

## 1. Épicas del Sistema

### Épica 1: Onboarding de Agentes
Como agente de bienes raíces, quiero unirme a la plataforma para monetizar mi tiempo libre y expandir mi negocio.

### Épica 2: Tours On-Demand
Como comprador, quiero ver propiedades inmediatamente sin esperar días para programar una cita.

### Épica 3: Gestión de Propiedades Off-Market
Como agente o propietario, quiero listar propiedades off-market para llegar a una audiencia exclusiva.

### Épica 4: Verificación y Cumplimiento
Como administrador, quiero verificar agentes y gestionar licencias para asegurar operaciones legales.

### Épica 5: Monetización
Como agente, quiero gestionar mi suscripción y pagos de manera fácil y transparente.

---

## 2. Historias de Usuario por Persona

### 2.1 Agente: "Carlos" - El Agente Oportunista

#### US-A001: Registro como Agente
**Como** agente de bienes raíces no registrado  
**Quiero** crear una cuenta en Agent On Call  
**Para** empezar a recibir leads de tours inmediatos

**Criterios de Aceptación:**
- [ ] Puedo registrarme con email, contraseña, nombre y teléfono
- [ ] El sistema me pide número de licencia y estado
- [ ] Recibo email de verificación
- [ ] Puedo ver mi perfil en estado "pending verification"
- [ ] No puedo recibir tours hasta estar verificado

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 1

---

#### US-A002: Subir Documentos de Verificación
**Como** agente registrado  
**Quiero** subir mi licencia de bienes raíces y ID gubernamental  
**Para** ser verificado y poder aceptar tours

**Criterios de Aceptación:**
- [ ] Puedo subir foto de mi licencia (JPG/PNG, max 5MB)
- [ ] Puedo subir foto de mi ID gubernamental
- [ ] El sistema extrae datos automáticamente con OCR (número de licencia, estado, fecha de expiración)
- [ ] Veo confirmación de "Documentos subidos, en revisión"
- [ ] Recibo notificación cuando soy aprobado o rechazado

**Prioridad:** ALTA  
**Story Points:** 8  
**Sprint:** 1

---

#### US-A003: Configurar Suscripción de Pago
**Como** agente verificado  
**Quiero** ingresar mi tarjeta de crédito para pagar $49.99/mes  
**Para** activar mi cuenta y empezar a recibir leads

**Criterios de Aceptación:**
- [ ] Veo página de suscripción con detalles del plan
- [ ] Puedo ingresar datos de tarjeta de forma segura (Stripe)
- [ ] Sistema me cobra $49.99 inmediatamente
- [ ] Recibo confirmación de suscripción activa
- [ ] Puedo ver detalles de mi suscripción en mi perfil

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 2

---

#### US-A004: Activar Disponibilidad para Tours
**Como** agente con suscripción activa  
**Quiero** marcarme como "Disponible" con un toggle  
**Para** empezar a recibir notificaciones de tours cercanos

**Criterios de Aceptación:**
- [ ] Veo toggle grande "Disponible / No Disponible" en pantalla principal
- [ ] Al activar, la app solicita permisos de GPS
- [ ] Mi ubicación se actualiza cada 30 segundos en segundo plano
- [ ] Veo indicador visual de que estoy "Online"
- [ ] Puedo desactivar en cualquier momento

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 2

---

#### US-A005: Recibir Notificación de Tour
**Como** agente disponible  
**Quiero** recibir notificación push cuando un comprador solicita tour cercano  
**Para** poder aceptarlo rápidamente

**Criterios de Aceptación:**
- [ ] Recibo notificación push con sonido y vibración
- [ ] La notificación muestra: foto de propiedad, dirección, distancia
- [ ] Tengo 60 segundos para responder
- [ ] Si la app está abierta, veo modal full-screen
- [ ] Si la app está cerrada, al abrir veo la solicitud

**Prioridad:** CRÍTICA  
**Story Points:** 13  
**Sprint:** 3

---

#### US-A006: Aceptar Tour
**Como** agente que recibe notificación  
**Quiero** presionar botón "Aceptar" para tomar el tour  
**Para** ganar el lead y cerrar la venta

**Criterios de Aceptación:**
- [ ] Veo botón grande "Aceptar Tour"
- [ ] Al presionar, la solicitud desaparece para otros agentes
- [ ] Veo confirmación "¡Tour aceptado!"
- [ ] Veo datos del comprador (nombre, teléfono)
- [ ] Se abre chat con el comprador
- [ ] Veo ruta en mapa hacia la propiedad

**Prioridad:** CRÍTICA  
**Story Points:** 13  
**Sprint:** 3

---

#### US-A007: Navegar a la Propiedad
**Como** agente que aceptó tour  
**Quiero** ver ruta en mapa hacia la propiedad  
**Para** llegar lo más rápido posible

**Criterios de Aceptación:**
- [ ] Veo mapa con mi ubicación actual y pin de la propiedad
- [ ] Veo ruta calculada con Google Maps
- [ ] Veo ETA (tiempo estimado de llegada)
- [ ] Mi ubicación se actualiza en tiempo real
- [ ] Puedo abrir navegación externa (Google Maps, Waze)

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 3

---

#### US-A008: Chat con Comprador
**Como** agente en camino al tour  
**Quiero** enviar mensajes al comprador  
**Para** coordinar detalles o avisar si me retraso

**Criterios de Aceptación:**
- [ ] Veo interfaz de chat simple
- [ ] Puedo enviar mensajes de texto
- [ ] Comprador recibe push notification de mis mensajes
- [ ] Veo historial de chat
- [ ] Puedo acceder al chat después del tour

**Prioridad:** MEDIA  
**Story Points:** 5  
**Sprint:** 4

---

#### US-A009: Marcar Tour como Completado
**Como** agente que terminó el tour  
**Quiero** marcar el tour como completado  
**Para** registrar mi actividad y solicitar calificación

**Criterios de Aceptación:**
- [ ] Veo botón "Finalizar Tour"
- [ ] Puedo agregar notas privadas ("Comprador muy interesado, follow up mañana")
- [ ] Sistema solicita calificación al comprador
- [ ] El tour aparece en mi historial
- [ ] Puedo exportar datos del comprador a mi CRM

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 4

---

#### US-A010: Ver Mi Historial de Tours
**Como** agente  
**Quiero** ver todos mis tours completados  
**Para** dar seguimiento a leads y medir mi performance

**Criterios de Aceptación:**
- [ ] Veo lista de todos mis tours (completados, cancelados)
- [ ] Puedo filtrar por fecha, estado
- [ ] Veo detalles: propiedad, comprador, mi calificación, mis notas
- [ ] Puedo exportar a CSV
- [ ] Veo estadísticas: total tours, calificación promedio, tasa de conversión

**Prioridad:** MEDIA  
**Story Points:** 5  
**Sprint:** 5

---

### 2.2 Comprador: "Sofía" - El Comprador Impulsivo

#### US-B001: Registro como Comprador
**Como** persona buscando propiedad  
**Quiero** crear cuenta en Agent On Call  
**Para** solicitar tours inmediatos

**Criterios de Aceptación:**
- [ ] Puedo registrarme con email, contraseña, nombre
- [ ] No necesito verificación de documentos (a diferencia de agentes)
- [ ] Puedo completar mi perfil con: presupuesto, tipo de propiedad preferida, ubicación
- [ ] Recibo email de bienvenida
- [ ] Puedo empezar a buscar propiedades inmediatamente

**Prioridad:** ALTA  
**Story Points:** 3  
**Sprint:** 1

---

#### US-B002: Ver Mapa de Propiedades
**Como** comprador  
**Quiero** ver mapa con propiedades off-market cercanas  
**Para** explorar opciones en mi área de interés

**Criterios de Aceptación:**
- [ ] Veo mapa centrado en mi ubicación actual
- [ ] Veo pines de propiedades activas
- [ ] Puedo hacer zoom y arrastrar el mapa
- [ ] Al tocar un pin, veo precio y foto principal
- [ ] Puedo filtrar por precio, tipo, habitaciones

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 2

---

#### US-B003: Ver Detalle de Propiedad
**Como** comprador  
**Quiero** ver detalles completos de una propiedad  
**Para** decidir si quiero solicitar tour

**Criterios de Aceptación:**
- [ ] Veo galería de fotos (scroll horizontal)
- [ ] Veo descripción completa
- [ ] Veo especificaciones: habitaciones, baños, sqft, año construcción
- [ ] Veo ubicación en mapa
- [ ] Veo información del agente que lista
- [ ] Veo botón prominente "Solicitar Tour Ahora"

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 2

---

#### US-B004: Solicitar Tour Inmediato
**Como** comprador interesado en una propiedad  
**Quiero** presionar "Tour Ahora" y que un agente llegue en minutos  
**Para** ver la propiedad sin esperar días

**Criterios de Aceptación:**
- [ ] Veo botón grande "Tour Ahora"
- [ ] Al presionar, veo mensaje "Buscando agente disponible cerca..."
- [ ] Veo spinner con tiempo de espera estimado
- [ ] Si hay agentes cerca: "Encontramos 3 agentes a 2-5 millas"
- [ ] Si no hay agentes: "No hay agentes disponibles en tu área. ¿Quieres programar para más tarde?"

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 3

---

#### US-B005: Esperar Match con Agente
**Como** comprador que solicitó tour  
**Quiero** ver cuando un agente acepta mi solicitud  
**Para** saber que mi tour está confirmado

**Criterios de Aceptación:**
- [ ] Veo pantalla de espera con animación
- [ ] Recibo notificación push cuando agente acepta
- [ ] Veo datos del agente: nombre, foto, calificación, teléfono
- [ ] Veo ETA del agente en mapa
- [ ] Puedo cancelar si cambio de opinión

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 3

---

#### US-B006: Ver Ubicación del Agente en Tiempo Real
**Como** comprador esperando al agente  
**Quiero** ver su ubicación en tiempo real en el mapa  
**Para** saber cuándo llegará

**Criterios de Aceptación:**
- [ ] Veo mapa con pin de la propiedad y pin del agente
- [ ] Pin del agente se mueve en tiempo real (cada 30s)
- [ ] Veo ETA actualizado ("Llegando en 8 minutos")
- [ ] Recibo notificación cuando agente está a 2 minutos
- [ ] Puedo enviar mensaje al agente por chat

**Prioridad:** ALTA  
**Story Points:** 8  
**Sprint:** 3

---

#### US-B007: Calificar al Agente
**Como** comprador después del tour  
**Quiero** calificar al agente de 1 a 5 estrellas  
**Para** ayudar a otros compradores y dar feedback

**Criterios de Aceptación:**
- [ ] Recibo solicitud de calificación al finalizar tour
- [ ] Puedo dar de 1 a 5 estrellas
- [ ] Puedo escribir comentario (opcional)
- [ ] Veo mensaje "Gracias por tu feedback"
- [ ] Mi calificación afecta el rating promedio del agente

**Prioridad:** MEDIA  
**Story Points:** 3  
**Sprint:** 4

---

#### US-B008: Conectar con Prestamista (Post-Tour)
**Como** comprador interesado en la propiedad  
**Quiero** conectar con prestamista para pre-aprobación  
**Para** acelerar el proceso de compra

**Criterios de Aceptación:**
- [ ] Después del tour, veo botón "Get Pre-Approved"
- [ ] Completo formulario con: ingresos, score de crédito, tipo de préstamo
- [ ] Sistema envía mi información a partner lender
- [ ] Recibo email del prestamista en 24 horas
- [ ] OMX recibe comisión de referencia

**Prioridad:** MEDIA  
**Story Points:** 5  
**Sprint:** 5

---

### 2.3 Propietario: "María" - Vendedor DIY

#### US-P001: Listar Propiedad en SellWithoutRealtors
**Como** propietario que quiere vender sin agente  
**Quiero** listar mi propiedad en la plataforma  
**Para** ahorrar comisión y llegar a compradores

**Criterios de Aceptación:**
- [ ] Completo formulario: dirección, precio, descripción, características
- [ ] Subo fotos de mi propiedad (hasta 20 fotos)
- [ ] Sistema extrae coordenadas de la dirección (geocoding)
- [ ] Veo preview de cómo se verá mi listado
- [ ] Mi propiedad aparece como "pending moderation"

**Prioridad:** ALTA  
**Story Points:** 8  
**Sprint:** 2

---

#### US-P002: Generar Property Pulse Report con IA
**Como** propietario  
**Quiero** que IA genere reporte de valoración de mi propiedad  
**Para** establecer precio competitivo

**Criterios de Aceptación:**
- [ ] Veo botón "Generar Reporte con IA"
- [ ] Sistema genera PDF en < 60 segundos
- [ ] Reporte incluye: valor estimado, comparables, análisis de mercado
- [ ] Puedo descargar PDF
- [ ] Reporte aparece adjunto a mi listado

**Prioridad:** MEDIA  
**Story Points:** 13  
**Sprint:** 6

---

#### US-P003: Recibir Solicitudes de Tour
**Como** propietario con propiedad listada  
**Quiero** recibir notificaciones cuando compradores solicitan tours  
**Para** coordinar visitas

**Criterios de Aceptación:**
- [ ] Recibo notificación push cuando hay solicitud de tour
- [ ] Veo nombre del agente que acompañará al comprador
- [ ] Puedo aprobar o rechazar la solicitud
- [ ] Si apruebo, se programa el tour
- [ ] Puedo ver calendario de tours programados

**Prioridad:** MEDIA  
**Story Points:** 8  
**Sprint:** 4

---

### 2.4 Administrador: "David" - Compliance Officer

#### US-AD001: Ver Cola de Verificación de Agentes
**Como** administrador  
**Quiero** ver lista de agentes pendientes de verificación  
**Para** aprobarlos o rechazarlos

**Criterios de Aceptación:**
- [ ] Veo tabla de agentes con estado "pending"
- [ ] Veo: nombre, email, estado de licencia, documentos subidos
- [ ] Puedo filtrar por estado, fecha de registro
- [ ] Puedo ordenar por fecha (más antiguos primero)
- [ ] Veo contador de pendientes en dashboard

**Prioridad:** CRÍTICA  
**Story Points:** 5  
**Sprint:** 1

---

#### US-AD002: Revisar Documentos de Agente
**Como** administrador  
**Quiero** ver y verificar documentos subidos por agente  
**Para** asegurar legitimidad

**Criterios de Aceptación:**
- [ ] Al hacer clic en agente, veo sus documentos en pantalla completa
- [ ] Veo datos extraídos por OCR (número de licencia, estado, expiración)
- [ ] Puedo comparar datos extraídos con lo que veo en la foto
- [ ] Veo botones "Aprobar" y "Rechazar"
- [ ] Si rechazo, debo dar razón

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 1

---

#### US-AD003: Aprobar Agente
**Como** administrador  
**Quiero** aprobar agente con un clic  
**Para** que empiece a recibir tours

**Criterios de Aceptación:**
- [ ] Al presionar "Aprobar", estado cambia a "verified"
- [ ] Agente recibe email de aprobación
- [ ] Agente puede ahora activar disponibilidad
- [ ] Se registra en log de auditoría quién aprobó y cuándo
- [ ] Agente desaparece de cola de pendientes

**Prioridad:** CRÍTICA  
**Story Points:** 5  
**Sprint:** 1

---

#### US-AD004: Gestionar Licencias de Correduría
**Como** administrador  
**Quiero** gestionar licencias de OMX por estado  
**Para** asegurar operaciones legales

**Criterios de Aceptación:**
- [ ] Veo tabla de licencias por estado
- [ ] Para cada licencia veo: estado, número, fecha de expiración, días restantes
- [ ] Puedo añadir nueva licencia (para expandir a nuevo estado)
- [ ] Recibo alerta 30 días antes de expiración
- [ ] Puedo subir documento PDF de la licencia

**Prioridad:** CRÍTICA  
**Story Points:** 8  
**Sprint:** 2

---

#### US-AD005: Ver Logs de Auditoría
**Como** administrador o compliance officer  
**Quiero** ver logs inmutables de todas las acciones críticas  
**Para** auditorías y cumplimiento legal

**Criterios de Aceptación:**
- [ ] Veo tabla de eventos: fecha, tipo, usuario, acción, detalles
- [ ] Puedo filtrar por tipo de evento, fecha, usuario
- [ ] Puedo exportar a CSV
- [ ] Los logs NO pueden ser editados ni eliminados
- [ ] Incluye: verificaciones, cambios de licencias, tours completados

**Prioridad:** ALTA  
**Story Points:** 5  
**Sprint:** 3

---

## 3. Casos de Uso Detallados

### Caso de Uso 1: Tour On-Demand Completo

**Actor Principal:** Comprador (Sofía)  
**Actores Secundarios:** Agente (Carlos), Sistema  
**Precondiciones:**
- Sofía tiene cuenta y está logueada
- Carlos es agente verificado con suscripción activa
- Carlos está marcado como "Disponible"
- Hay propiedad activa cerca de ambos

**Flujo Principal:**

1. Sofía abre la app y ve mapa de propiedades
2. Sofía encuentra propiedad de interés a 1.5 millas
3. Sofía toca el pin y ve detalle de la propiedad
4. Sofía presiona "Tour Ahora"
5. Sistema busca agentes disponibles en radio de 5 millas
6. Sistema encuentra a Carlos a 2.3 millas de la propiedad
7. Sistema envía notificación push a Carlos
8. Carlos ve notificación: "Nuevo Tour: 123 Sunset Blvd, 2.3 millas"
9. Carlos tiene 60 segundos para responder
10. Carlos presiona "Aceptar" en 15 segundos
11. Sistema notifica a Sofía: "¡Tour confirmado! Carlos llegará en 8 minutos"
12. Sofía ve en mapa ubicación de Carlos en tiempo real
13. Carlos navega hacia la propiedad usando el mapa
14. Carlos llega a la propiedad (8 minutos después)
15. Carlos marca "He llegado"
16. Carlos y Sofía realizan el tour (30 minutos)
17. Carlos marca "Tour completado"
18. Sofía recibe solicitud de calificación
19. Sofía califica a Carlos con 5 estrellas
20. Sistema actualiza rating de Carlos

**Flujo Alternativo 1: No hay agentes disponibles**
- En paso 5, sistema no encuentra agentes disponibles
- Sistema muestra: "No hay agentes disponibles. ¿Programar para más tarde?"
- Sofía puede programar para fecha/hora específica

**Flujo Alternativo 2: Agente no responde en 60 segundos**
- En paso 9, Carlos no responde
- Sistema envía notificación a siguientes 3 agentes más cercanos
- Proceso se repite hasta encontrar agente que acepte

**Postcondiciones:**
- Tour registrado en base de datos
- Rating de Carlos actualizado
- Sofía tiene lead registrado en perfil de Carlos
- Carlos puede exportar lead a su CRM
- Ambos tienen acceso al historial de chat

---

### Caso de Uso 2: Verificación de Agente

**Actor Principal:** Administrador (David)  
**Actores Secundarios:** Agente (Carlos), Sistema de OCR, Sistema de Email  
**Precondiciones:**
- Carlos se registró y subió documentos
- David tiene rol de admin y está logueado

**Flujo Principal:**

1. David accede al panel de administración
2. David ve contador "15 agentes pendientes de verificación"
3. David hace clic en "Cola de Verificación"
4. David ve tabla de agentes ordenados por fecha de registro
5. David hace clic en "Carlos - Registrado hace 2 días"
6. Sistema muestra documentos de Carlos en pantalla
7. David ve foto de licencia de bienes raíces
8. Sistema muestra datos extraídos por OCR:
   - Número de licencia: BRE123456
   - Estado: CA
   - Fecha de expiración: 2026-12-31
9. David compara datos con la foto y confirma que coinciden
10. David ve foto del ID gubernamental de Carlos
11. David verifica que el nombre coincide
12. David presiona botón "Aprobar"
13. Sistema cambia estado de Carlos a "verified"
14. Sistema envía email a Carlos: "Tu cuenta ha sido aprobada"
15. Sistema registra en log de auditoría: "Admin David aprobó agente Carlos"
16. Carlos recibe email y puede ahora activar disponibilidad

**Flujo Alternativo: Documentos no claros**
- En paso 9, David nota que la licencia está borrosa
- David presiona "Rechazar"
- David ingresa razón: "Foto de licencia no es clara, por favor sube nueva foto"
- Sistema cambia estado de Carlos a "rejected"
- Carlos recibe email con la razón del rechazo
- Carlos puede volver a subir documentos

**Postcondiciones:**
- Estado de Carlos cambiado a "verified" o "rejected"
- Email enviado a Carlos
- Log de auditoría registrado
- Si aprobado: Carlos puede empezar a recibir tours

---

### Caso de Uso 3: Validación de Licencia Maestra

**Actor Principal:** Sistema (Dispatch Service)  
**Actores Secundarios:** Compliance Service, Agente, Comprador  
**Precondiciones:**
- Comprador solicitó tour de propiedad en Florida
- Hay agentes disponibles cerca
- Uno de ellos (Carlos) tiene licencia solo en California

**Flujo Principal:**

1. Comprador solicita tour de propiedad en Miami, FL
2. Sistema identifica 3 agentes cercanos
3. Para cada agente, sistema llama a función `checkAgentCanOperate(agentId, 'FL')`
4. Para Carlos:
   - Sistema verifica: Carlos tiene estado "verified" ✓
   - Sistema verifica: OMX tiene licencia de correduría activa en FL ✓
   - Sistema verifica: Suscripción de Carlos está activa ✓
   - Resultado: Carlos PUEDE operar en FL (gracias a licencia maestra)
5. Para Jane (otro agente):
   - Estado verified ✓
   - OMX tiene licencia en FL ✓
   - Suscripción vencida ✗
   - Resultado: Jane NO PUEDE operar
6. Sistema filtra agentes que pasaron validación
7. Sistema envía notificación solo a agentes válidos (Carlos y otros)
8. Sistema registra en log de auditoría la decisión

**Flujo Alternativo: OMX no tiene licencia en ese estado**
- En paso 4, sistema detecta que OMX NO tiene licencia activa en FL
- Sistema no envía notificación a ningún agente
- Sistema registra: "Tour no asignado: no hay licencia de correduría en FL"
- Admin recibe alerta para obtener licencia en FL

**Postcondiciones:**
- Solo agentes que pueden operar legalmente reciben notificación
- Decisión registrada en log de auditoría
- OMX está protegido legalmente

---

## 4. Flujos de Usuario (User Flows)

### Flujo 1: Primer Uso - Agente

```
Descarga App → Registro → Verificación Email → 
Subir Documentos → Esperar Aprobación (Admin) → 
Configurar Pago (Stripe) → Suscripción Activa → 
Activar Disponibilidad → Recibir Tour → ¡Primer Lead!
```

**Tiempo estimado:** 2-3 días (considerando aprobación manual)

---

### Flujo 2: Primer Uso - Comprador

```
Descarga App → Registro → Completar Perfil → 
Explorar Mapa → Encontrar Propiedad → 
Solicitar Tour → Match con Agente → 
Ver Propiedad → Calificar Agente
```

**Tiempo estimado:** 30 minutos - 2 horas

---

### Flujo 3: Propietario Lista Propiedad

```
Registro en SellWithoutRealtors.com → 
Crear Listado → Subir Fotos → 
Generar Property Pulse Report (IA) → 
Moderación (Admin) → Propiedad Activa → 
Aparece en Agent On Call → Recibe Solicitudes de Tour
```

**Tiempo estimado:** 1 hora + 24h moderación

---

## 5. Escenarios de Borde (Edge Cases)

### Escenario 1: Agente acepta pero no llega
**Problema:** Agente acepta tour pero no puede llegar (accidente, emergencia)

**Solución:**
- Agente puede cancelar tour desde la app
- Comprador recibe notificación: "Tour cancelado, buscando otro agente"
- Sistema re-asigna a siguiente agente disponible
- Rating del agente NO se afecta si es cancelación legítima
- Si agente tiene patrón de cancelaciones (> 3 en 30 días), cuenta suspendida

---

### Escenario 2: Múltiples agentes presionan "Aceptar" simultáneamente
**Problema:** 2 agentes presionan "Aceptar" en el mismo segundo

**Solución:**
- Backend usa transaction en base de datos
- Solo el primer UPDATE exitoso gana
- Segundo agente recibe: "Tour ya fue aceptado por otro agente"
- Sistema es consistente gracias a transacciones ACID

---

### Escenario 3: Propiedad vendida pero sigue activa
**Problema:** Propiedad se vendió fuera de la plataforma pero sigue en OMX

**Solución:**
- Propietario/Agente puede marcar como "Sold" desde panel
- Sistema envía email cada 30 días: "¿Esta propiedad sigue disponible?"
- Si no responde en 7 días, propiedad automáticamente a estado "archived"
- Tours de propiedades vendidas generan feedback negativo

---

### Escenario 4: Agente en área sin licencia maestra
**Problema:** Agente disponible pero OMX no tiene licencia en ese estado

**Solución:**
- Sistema NO envía notificación al agente
- Sistema registra: "Oportunidad perdida: no hay licencia en [Estado]"
- Admin recibe reporte mensual de oportunidades perdidas por estado
- Ayuda a priorizar expansión de licencias

---

## 6. Métricas de Éxito por Historia

| Historia | Métrica de Éxito | Meta |
|----------|------------------|------|
| US-A004 (Activar Disponibilidad) | % de agentes que activan disponibilidad después de suscribirse | > 80% |
| US-A006 (Aceptar Tour) | Tiempo promedio de respuesta a notificación | < 30 segundos |
| US-B004 (Solicitar Tour) | % de solicitudes que resultan en match | > 85% |
| US-B006 (Ver Ubicación Agente) | Accuracy de ubicación GPS | < 15 metros |
| US-P002 (Property Pulse Report) | Tiempo de generación de reporte | < 60 segundos |
| US-AD002 (Revisar Documentos) | Tiempo promedio de verificación por agente | < 10 minutos |

---

**Documento aprobado por:**
- [ ] Product Owner
- [ ] UX Lead
- [ ] Engineering Lead
- [ ] QA Lead

**Fecha de última actualización:** 23 de Octubre de 2025

