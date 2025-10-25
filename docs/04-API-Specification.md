# Especificación de API
## Ecosistema OffMarketXchange + Agent On Call

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Base URL:** `https://api.offmarketxchange.com/v1`

---

## 1. Autenticación

Todas las APIs protegidas requieren un JWT token en el header `Authorization`.

### 1.1 Formato del Header

```
Authorization: Bearer <jwt_token>
```

### 1.2 Estructura del JWT

```json
{
  "userId": "uuid-123",
  "email": "agent@example.com",
  "role": "agent",
  "iat": 1698073200,
  "exp": 1698159600
}
```

---

## 2. Auth Service API (`/auth`)

### POST `/auth/register`

**Descripción:** Registro de nuevo usuario (agente o comprador)

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!",
  "role": "agent",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "agentData": {
    "licenseNumber": "BRE123456",
    "licenseState": "CA"
  }
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": "uuid-123",
      "email": "john.doe@example.com",
      "role": "agent",
      "emailVerified": false
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Errors:**
- `400` - Email inválido o contraseña débil
- `409` - Email ya existe
- `422` - Datos de licencia inválidos (para agentes)

---

### POST `/auth/login`

**Descripción:** Inicio de sesión

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-123",
      "email": "john.doe@example.com",
      "role": "agent",
      "firstName": "John",
      "lastName": "Doe"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here"
  }
}
```

**Errors:**
- `401` - Credenciales inválidas
- `403` - Cuenta desactivada

---

### POST `/auth/refresh`

**Descripción:** Renovar access token usando refresh token

**Request Body:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token",
    "expiresIn": 86400
  }
}
```

---

### POST `/auth/verify-email`

**Descripción:** Verificar email con token enviado por email

**Request Body:**
```json
{
  "token": "verification_token_from_email"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email verificado exitosamente"
}
```

---

## 3. User Service API (`/users`)

### GET `/users/profile`

**Descripción:** Obtener perfil del usuario autenticado

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-123",
      "email": "john.doe@example.com",
      "role": "agent",
      "firstName": "John",
      "lastName": "Doe",
      "phone": "+1234567890",
      "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg",
      "agentProfile": {
        "licenseNumber": "BRE123456",
        "licenseState": "CA",
        "verificationStatus": "verified",
        "ratingAverage": 4.8,
        "ratingCount": 25,
        "specializations": ["residential", "commercial"],
        "yearsExperience": 5
      }
    }
  }
}
```

---

### PUT `/users/profile`

**Descripción:** Actualizar perfil del usuario

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe Jr.",
  "phone": "+1234567890",
  "bio": "Experienced real estate agent specializing in off-market properties",
  "location": "Los Angeles, CA",
  "specializations": ["residential", "commercial", "land"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Perfil actualizado exitosamente",
  "data": {
    "user": { /* updated user object */ }
  }
}
```

---

### POST `/users/profile/avatar`

**Descripción:** Subir foto de perfil

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Request Body (FormData):**
```
avatar: <image_file> (max 5MB, jpg/png)
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Avatar actualizado exitosamente",
  "data": {
    "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg"
  }
}
```

---

### GET `/users/agents/:id`

**Descripción:** Obtener perfil público de un agente

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "agent": {
      "id": "uuid-123",
      "firstName": "John",
      "lastName": "Doe",
      "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg",
      "bio": "Experienced agent...",
      "ratingAverage": 4.8,
      "ratingCount": 25,
      "specializations": ["residential", "commercial"],
      "yearsExperience": 5,
      "licenseState": "CA",
      "verificationStatus": "verified"
    }
  }
}
```

---

## 4. Property Service API (`/properties`)

### POST `/properties`

**Descripción:** Crear nueva propiedad off-market

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "title": "Beautiful 3BR Home in Beverly Hills",
  "description": "Stunning property with mountain views...",
  "propertyType": "single_family",
  "price": 1250000,
  "location": {
    "address": "123 Sunset Blvd",
    "city": "Beverly Hills",
    "state": "CA",
    "zipCode": "90210",
    "coordinates": {
      "latitude": 34.0736,
      "longitude": -118.4004
    }
  },
  "bedrooms": 3,
  "bathrooms": 2.5,
  "sqft": 2100,
  "lotSize": 0.25,
  "yearBuilt": 1995,
  "features": ["pool", "garage", "renovated"],
  "source": "omx"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Propiedad creada exitosamente",
  "data": {
    "property": {
      "id": 12345,
      "title": "Beautiful 3BR Home in Beverly Hills",
      "price": 1250000,
      "status": "pending_verification",
      "createdAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

**Errors:**
- `400` - Datos inválidos
- `401` - No autenticado
- `403` - Agente no verificado

---

### GET `/properties/search`

**Descripción:** Búsqueda geoespacial de propiedades

**Query Parameters:**
- `lat` (required): Latitud
- `lon` (required): Longitud
- `radius` (optional): Radio en millas (default: 10, max: 100)
- `propertyType` (optional): land, single_family, multi_family, commercial
- `priceMin` (optional): Precio mínimo
- `priceMax` (optional): Precio máximo
- `bedrooms` (optional): Número mínimo de habitaciones
- `bathrooms` (optional): Número mínimo de baños
- `page` (optional): Número de página (default: 1)
- `limit` (optional): Resultados por página (default: 10, max: 50)

**Example Request:**
```
GET /properties/search?lat=34.0522&lon=-118.2437&radius=10&propertyType=single_family&priceMin=500000&priceMax=1500000&page=1&limit=20
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "id": 12345,
        "title": "Beautiful 3BR Home",
        "price": 1250000,
        "propertyType": "single_family",
        "address": "123 Sunset Blvd",
        "city": "Beverly Hills",
        "state": "CA",
        "bedrooms": 3,
        "bathrooms": 2.5,
        "sqft": 2100,
        "distanceMiles": 2.5,
        "media": [
          {
            "type": "image",
            "url": "https://cdn.omx.com/properties/12345/photo1.jpg",
            "isPrimary": true
          }
        ],
        "agent": {
          "firstName": "John",
          "lastName": "Doe",
          "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg",
          "rating": 4.8
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

---

### GET `/properties/:id`

**Descripción:** Obtener detalle completo de una propiedad

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "property": {
      "id": 12345,
      "title": "Beautiful 3BR Home in Beverly Hills",
      "description": "Stunning property with mountain views...",
      "propertyType": "single_family",
      "price": 1250000,
      "address": "123 Sunset Blvd",
      "city": "Beverly Hills",
      "state": "CA",
      "zipCode": "90210",
      "bedrooms": 3,
      "bathrooms": 2.5,
      "sqft": 2100,
      "lotSize": 0.25,
      "yearBuilt": 1995,
      "hoaFees": 250,
      "propertyTax": 15000,
      "features": ["pool", "garage", "renovated", "smart_home"],
      "media": [
        {
          "type": "image",
          "url": "https://cdn.omx.com/properties/12345/photo1.jpg",
          "order": 1,
          "isPrimary": true
        },
        {
          "type": "image",
          "url": "https://cdn.omx.com/properties/12345/photo2.jpg",
          "order": 2,
          "isPrimary": false
        }
      ],
      "reports": {
        "propertyPulseUrl": "https://cdn.omx.com/reports/12345/pulse.pdf",
        "compsAnalysis": {
          "estimatedValue": 1280000,
          "compsCount": 8,
          "generatedAt": "2025-10-23T10:00:00Z"
        }
      },
      "status": "active",
      "viewsCount": 127,
      "toursCount": 3,
      "onMarketDate": "2025-10-15",
      "agent": {
        "id": "uuid-123",
        "firstName": "John",
        "lastName": "Doe",
        "phone": "+1234567890",
        "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg",
        "ratingAverage": 4.8,
        "ratingCount": 25
      },
      "createdAt": "2025-10-15T09:00:00Z",
      "updatedAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

---

### PUT `/properties/:id`

**Descripción:** Actualizar propiedad (solo el propietario o admin)

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Updated Title",
  "price": 1300000,
  "description": "Updated description...",
  "features": ["pool", "garage", "renovated", "solar_panels"]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Propiedad actualizada exitosamente",
  "data": {
    "property": { /* updated property */ }
  }
}
```

---

### POST `/properties/:id/photos`

**Descripción:** Subir foto de propiedad

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Request Body (FormData):**
```
photo: <image_file> (max 5MB, jpg/png)
isPrimary: false
caption: "Beautiful living room"
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Foto subida exitosamente",
  "data": {
    "photo": {
      "id": 789,
      "url": "https://cdn.omx.com/properties/12345/photo3.jpg",
      "thumbnailUrl": "https://cdn.omx.com/properties/12345/thumb3.jpg",
      "isPrimary": false,
      "order": 3
    }
  }
}
```

---

### DELETE `/properties/:id`

**Descripción:** Archivar propiedad (soft delete)

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Propiedad archivada exitosamente"
}
```

---

### POST `/admin/properties/:id/moderate`

**Descripción:** Aprobar o rechazar propiedad (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Request Body:**
```json
{
  "action": "approve",
  "notes": "Property meets all requirements"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Propiedad aprobada exitosamente",
  "data": {
    "property": {
      "id": 12345,
      "status": "active"
    }
  }
}
```

---

### PUT `/properties/:id/reports`

**Descripción:** Adjuntar Property Pulse Report (desde AI Service)

**Headers:** `Authorization: Bearer <token>` (rol: system/ai_service)

**Request Body:**
```json
{
  "propertyPulseUrl": "https://cdn.omx.com/reports/12345/pulse.pdf",
  "compsAnalysis": {
    "estimatedValue": 1280000,
    "compsCount": 8,
    "comparables": [
      {
        "address": "125 Sunset Blvd",
        "price": 1300000,
        "sqft": 2150,
        "pricePerSqft": 605,
        "soldDate": "2025-09-15",
        "distanceMiles": 0.2
      }
    ]
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Reporte adjuntado exitosamente"
}
```

---

## 5. Compliance Service API (`/compliance`)

### POST `/verification/upload-documents`

**Descripción:** Subir documentos de verificación (licencia, ID)

**Headers:** 
- `Authorization: Bearer <token>` (rol: agent)
- `Content-Type: multipart/form-data`

**Request Body (FormData):**
```
license: <image_file>
governmentId: <image_file>
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Documentos subidos exitosamente",
  "data": {
    "documents": [
      {
        "id": 456,
        "type": "license",
        "url": "https://cdn.omx.com/documents/agent-uuid/license.jpg",
        "verificationStatus": "pending",
        "uploadedAt": "2025-10-23T14:00:00Z"
      },
      {
        "id": 457,
        "type": "government_id",
        "url": "https://cdn.omx.com/documents/agent-uuid/id.jpg",
        "verificationStatus": "pending",
        "uploadedAt": "2025-10-23T14:00:00Z"
      }
    ]
  }
}
```

---

### GET `/verification/status`

**Descripción:** Obtener estado de verificación del agente

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "verificationStatus": "verified",
    "documents": [
      {
        "type": "license",
        "status": "verified",
        "verifiedAt": "2025-10-20T10:00:00Z",
        "expiresAt": "2026-10-20"
      },
      {
        "type": "government_id",
        "status": "verified",
        "verifiedAt": "2025-10-20T10:00:00Z"
      }
    ],
    "canOperate": true
  }
}
```

---

### GET `/admin/verification/queue`

**Descripción:** Cola de agentes pendientes de verificación (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Query Parameters:**
- `status` (optional): pending, verified, rejected
- `page` (optional): default 1
- `limit` (optional): default 20

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "agents": [
      {
        "agentId": "uuid-456",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@example.com",
        "licenseNumber": "BRE789012",
        "licenseState": "TX",
        "documents": [
          {
            "type": "license",
            "url": "https://cdn.omx.com/documents/uuid-456/license.jpg",
            "extractedData": {
              "licenseNumber": "BRE789012",
              "state": "TX",
              "expiryDate": "2026-12-31"
            }
          }
        ],
        "uploadedAt": "2025-10-22T15:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

---

### POST `/admin/agents/:id/approve`

**Descripción:** Aprobar agente (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Request Body:**
```json
{
  "notes": "All documents verified successfully"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Agente aprobado exitosamente",
  "data": {
    "agent": {
      "id": "uuid-456",
      "verificationStatus": "verified",
      "verifiedAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

---

### POST `/admin/agents/:id/reject`

**Descripción:** Rechazar agente (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Request Body:**
```json
{
  "reason": "License document is not clear, please re-upload"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Agente rechazado",
  "data": {
    "agent": {
      "id": "uuid-456",
      "verificationStatus": "rejected",
      "rejectionReason": "License document is not clear, please re-upload"
    }
  }
}
```

---

### GET `/admin/broker-licenses`

**Descripción:** Listar licencias de correduría por estado (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "licenses": [
      {
        "id": 1,
        "state": "CA",
        "licenseNumber": "BRE00123456",
        "licenseHolderName": "OffMarketXchange, Inc.",
        "expiryDate": "2026-12-31",
        "status": "active",
        "daysUntilExpiry": 428
      },
      {
        "id": 2,
        "state": "TX",
        "licenseNumber": "TX9876543",
        "licenseHolderName": "OffMarketXchange, Inc.",
        "expiryDate": "2025-11-30",
        "status": "active",
        "daysUntilExpiry": 38
      }
    ]
  }
}
```

---

### POST `/admin/broker-licenses`

**Descripción:** Añadir nueva licencia de correduría (solo admin)

**Headers:** `Authorization: Bearer <token>` (rol: admin)

**Request Body:**
```json
{
  "state": "FL",
  "licenseNumber": "FL12345678",
  "licenseHolderName": "OffMarketXchange, Inc.",
  "issueDate": "2025-01-15",
  "expiryDate": "2027-01-15",
  "documentUrl": "https://cdn.omx.com/licenses/FL-license.pdf"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Licencia de correduría añadida exitosamente",
  "data": {
    "license": {
      "id": 3,
      "state": "FL",
      "status": "active"
    }
  }
}
```

---

## 6. Dispatch-GPS Service API (`/tours`)

### POST `/tours/request`

**Descripción:** Solicitar tour de propiedad

**Headers:** `Authorization: Bearer <token>` (rol: buyer)

**Request Body:**
```json
{
  "propertyId": 12345,
  "tourType": "instant",
  "scheduledTime": null,
  "message": "I'm interested in viewing this property today"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Solicitud de tour creada",
  "data": {
    "tour": {
      "id": "uuid-tour-123",
      "propertyId": 12345,
      "status": "pending",
      "estimatedWaitTime": "5-10 minutes",
      "nearbyAgentsCount": 3,
      "createdAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

---

### GET `/tours/:id`

**Descripción:** Obtener estado de un tour

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "tour": {
      "id": "uuid-tour-123",
      "propertyId": 12345,
      "property": {
        "title": "Beautiful 3BR Home",
        "address": "123 Sunset Blvd",
        "city": "Beverly Hills"
      },
      "buyer": {
        "id": "uuid-buyer",
        "firstName": "Sarah",
        "lastName": "Johnson"
      },
      "agent": {
        "id": "uuid-agent",
        "firstName": "John",
        "lastName": "Doe",
        "phone": "+1234567890",
        "avatarUrl": "https://cdn.omx.com/avatars/uuid-123.jpg",
        "currentLocation": {
          "latitude": 34.0722,
          "longitude": -118.3995
        },
        "eta": "8 minutes"
      },
      "status": "in_progress",
      "requestedTime": "2025-10-23T14:00:00Z",
      "acceptedAt": "2025-10-23T14:02:30Z",
      "startedAt": "2025-10-23T14:15:00Z"
    }
  }
}
```

---

### PUT `/tours/:id/accept`

**Descripción:** Agente acepta tour (desde app móvil)

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "estimatedArrivalMinutes": 8
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Tour aceptado exitosamente",
  "data": {
    "tour": {
      "id": "uuid-tour-123",
      "status": "matched",
      "agentId": "uuid-agent",
      "acceptedAt": "2025-10-23T14:02:30Z"
    }
  }
}
```

---

### PUT `/tours/:id/complete`

**Descripción:** Marcar tour como completado

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "notes": "Buyer showed strong interest, will follow up tomorrow",
  "durationMinutes": 45
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Tour completado exitosamente",
  "data": {
    "tour": {
      "id": "uuid-tour-123",
      "status": "completed",
      "completedAt": "2025-10-23T15:00:00Z",
      "durationMinutes": 45
    }
  }
}
```

---

### POST `/tours/:id/rate`

**Descripción:** Calificar tour (comprador califica agente)

**Headers:** `Authorization: Bearer <token>` (rol: buyer)

**Request Body:**
```json
{
  "rating": 5,
  "comment": "John was very professional and knowledgeable. Highly recommend!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Calificación enviada exitosamente"
}
```

---

### GET `/agents/nearby`

**Descripción:** Obtener agentes disponibles cerca de una ubicación

**Query Parameters:**
- `lat` (required): Latitud
- `lon` (required): Longitud
- `radius` (optional): Radio en millas (default: 10, max: 25)
- `limit` (optional): Máximo resultados (default: 10, max: 20)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "agents": [
      {
        "id": "uuid-agent-1",
        "firstName": "John",
        "lastName": "Doe",
        "avatarUrl": "https://cdn.omx.com/avatars/uuid-agent-1.jpg",
        "ratingAverage": 4.8,
        "ratingCount": 25,
        "distanceMiles": 2.3,
        "isAvailable": true,
        "specializations": ["residential", "commercial"]
      },
      {
        "id": "uuid-agent-2",
        "firstName": "Jane",
        "lastName": "Smith",
        "avatarUrl": "https://cdn.omx.com/avatars/uuid-agent-2.jpg",
        "ratingAverage": 4.9,
        "ratingCount": 42,
        "distanceMiles": 3.7,
        "isAvailable": true,
        "specializations": ["residential"]
      }
    ]
  }
}
```

---

## 7. WebSocket Events (Dispatch-GPS)

### Connection

**URL:** `wss://api.offmarketxchange.com/ws`

**Authentication:**
```javascript
socket.emit('authenticate', { token: 'jwt_token_here' });
```

---

### Events: Agent → Server

#### `agent:location_update`

**Payload:**
```json
{
  "latitude": 34.0722,
  "longitude": -118.3995,
  "accuracy": 5.2,
  "speed": 0,
  "timestamp": "2025-10-23T14:00:00Z"
}
```

---

#### `agent:availability`

**Payload:**
```json
{
  "isAvailable": true
}
```

---

#### `tour:accept`

**Payload:**
```json
{
  "tourId": "uuid-tour-123",
  "estimatedArrivalMinutes": 8
}
```

---

### Events: Server → Agent

#### `tour:request`

**Payload:**
```json
{
  "tourId": "uuid-tour-123",
  "property": {
    "id": 12345,
    "title": "Beautiful 3BR Home",
    "address": "123 Sunset Blvd",
    "city": "Beverly Hills",
    "primaryPhoto": "https://cdn.omx.com/properties/12345/photo1.jpg"
  },
  "buyer": {
    "firstName": "Sarah"
  },
  "distanceMiles": 2.5,
  "expiresAt": "2025-10-23T14:01:00Z"
}
```

---

#### `tour:accepted`

**Payload:**
```json
{
  "tourId": "uuid-tour-123",
  "acceptedBy": "another-agent-id",
  "message": "Tour was accepted by another agent"
}
```

---

### Events: Server → Buyer

#### `tour:matched`

**Payload:**
```json
{
  "tourId": "uuid-tour-123",
  "agent": {
    "id": "uuid-agent",
    "firstName": "John",
    "lastName": "Doe",
    "avatarUrl": "https://cdn.omx.com/avatars/uuid-agent.jpg",
    "phone": "+1234567890",
    "rating": 4.8
  },
  "estimatedArrivalMinutes": 8
}
```

---

#### `agent:location`

**Payload:**
```json
{
  "tourId": "uuid-tour-123",
  "location": {
    "latitude": 34.0725,
    "longitude": -118.3998
  },
  "eta": "7 minutes"
}
```

---

## 8. Notification Service API (`/notifications`)

### POST `/notifications/email`

**Descripción:** Enviar email (interno, usado por otros servicios)

**Headers:** `Authorization: Bearer <service_token>`

**Request Body:**
```json
{
  "to": "user@example.com",
  "templateName": "welcome_agent",
  "variables": {
    "firstName": "John",
    "verificationLink": "https://omx.com/verify?token=abc123"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messageId": "msg-uuid-123",
    "status": "sent"
  }
}
```

---

### POST `/notifications/sms`

**Descripción:** Enviar SMS

**Headers:** `Authorization: Bearer <service_token>`

**Request Body:**
```json
{
  "to": "+1234567890",
  "message": "Your tour request has been accepted! John Doe will arrive in 8 minutes."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "messageId": "sms-uuid-456",
    "status": "sent"
  }
}
```

---

### GET `/notifications/preferences`

**Descripción:** Obtener preferencias de notificación del usuario

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "preferences": {
      "emailEnabled": true,
      "smsEnabled": false,
      "pushEnabled": true,
      "frequency": "instant",
      "propertyAlerts": true,
      "tourAlerts": true,
      "marketingEmails": false
    }
  }
}
```

---

### PUT `/notifications/preferences`

**Descripción:** Actualizar preferencias de notificación

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "emailEnabled": true,
  "smsEnabled": true,
  "frequency": "daily"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Preferencias actualizadas exitosamente"
}
```

---

## 9. Payment Service API (`/payments`)

### POST `/payments/create-subscription`

**Descripción:** Crear suscripción de agente

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "paymentMethodId": "pm_stripe_id_here",
  "planName": "agent_monthly"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Suscripción creada exitosamente",
  "data": {
    "subscription": {
      "id": "sub-uuid-123",
      "stripeSubscriptionId": "sub_stripe_123",
      "status": "active",
      "amount": 49.99,
      "currency": "USD",
      "currentPeriodStart": "2025-10-23T00:00:00Z",
      "currentPeriodEnd": "2025-11-23T00:00:00Z"
    }
  }
}
```

---

### GET `/payments/subscription`

**Descripción:** Obtener estado de suscripción del usuario

**Headers:** `Authorization: Bearer <token>`

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "subscription": {
      "id": "sub-uuid-123",
      "status": "active",
      "amount": 49.99,
      "currency": "USD",
      "currentPeriodStart": "2025-10-23T00:00:00Z",
      "currentPeriodEnd": "2025-11-23T00:00:00Z",
      "cancelAtPeriodEnd": false
    }
  }
}
```

---

### POST `/payments/cancel-subscription`

**Descripción:** Cancelar suscripción

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "reason": "Too expensive",
  "cancelAtPeriodEnd": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Suscripción cancelada. El acceso continuará hasta el final del período actual.",
  "data": {
    "subscription": {
      "status": "active",
      "cancelAtPeriodEnd": true,
      "cancelledAt": "2025-10-23T14:00:00Z",
      "currentPeriodEnd": "2025-11-23T00:00:00Z"
    }
  }
}
```

---

### GET `/payments/invoices`

**Descripción:** Historial de facturas del usuario

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page` (optional): default 1
- `limit` (optional): default 10

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "invoices": [
      {
        "id": "inv-uuid-456",
        "stripeInvoiceId": "in_stripe_123",
        "amountDue": 49.99,
        "amountPaid": 49.99,
        "status": "paid",
        "invoicePdfUrl": "https://stripe.com/invoice.pdf",
        "paidAt": "2025-10-23T00:00:00Z",
        "createdAt": "2025-10-22T12:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5
    }
  }
}
```

---

## 10. AI Service API (`/ai`)

### POST `/ai/property-pulse`

**Descripción:** Generar Property Pulse Report

**Headers:** `Authorization: Bearer <service_token>`

**Request Body:**
```json
{
  "propertyId": 12345,
  "address": "123 Sunset Blvd, Beverly Hills, CA 90210",
  "price": 1250000,
  "propertyType": "single_family",
  "sqft": 2100,
  "bedrooms": 3,
  "bathrooms": 2.5
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "reportUrl": "https://cdn.omx.com/reports/12345/pulse.pdf",
    "estimatedValue": 1280000,
    "compsCount": 8,
    "marketAnalysis": {
      "averagePricePerSqft": 610,
      "medianDaysOnMarket": 25,
      "marketTrend": "increasing"
    },
    "generationTimeSeconds": 45.2
  }
}
```

---

### POST `/ai/match-properties`

**Descripción:** Matching inteligente de propiedades con preferencias

**Headers:** `Authorization: Bearer <service_token>`

**Request Body:**
```json
{
  "userId": "uuid-buyer-123",
  "preferences": {
    "propertyTypes": ["single_family", "multi_family"],
    "priceRange": {
      "min": 500000,
      "max": 1500000
    },
    "location": {
      "latitude": 34.0522,
      "longitude": -118.2437,
      "radius": 15
    },
    "bedrooms": 3,
    "bathrooms": 2
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "propertyId": 12345,
        "matchScore": 0.95,
        "reasons": [
          "Price within budget",
          "Matches bedroom requirement",
          "Close to preferred location",
          "Recently renovated (based on description)"
        ]
      },
      {
        "propertyId": 67890,
        "matchScore": 0.87,
        "reasons": [
          "Price within budget",
          "Matches property type",
          "Good school district (inferred from features)"
        ]
      }
    ]
  }
}
```

---

## 11. CRM Integration Service API (`/crm`)

### POST `/crm/connect`

**Descripción:** Conectar CRM del agente

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "crmType": "follow_up_boss",
  "apiKey": "fub_api_key_here"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "CRM conectado exitosamente",
  "data": {
    "connection": {
      "id": "conn-uuid-789",
      "crmType": "follow_up_boss",
      "status": "connected",
      "syncEnabled": true,
      "connectedAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

---

### POST `/crm/sync`

**Descripción:** Sincronizar lead/deal con CRM

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Request Body:**
```json
{
  "entityType": "lead",
  "entityId": "uuid-buyer-123",
  "crmType": "follow_up_boss"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Sincronización exitosa",
  "data": {
    "syncLog": {
      "id": "log-uuid-012",
      "entityType": "lead",
      "status": "success",
      "crmEntityId": "fub_lead_456",
      "syncedAt": "2025-10-23T14:00:00Z"
    }
  }
}
```

---

### GET `/crm/status`

**Descripción:** Estado de conexión CRM del agente

**Headers:** `Authorization: Bearer <token>` (rol: agent)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "connections": [
      {
        "crmType": "follow_up_boss",
        "status": "connected",
        "lastSync": "2025-10-23T13:00:00Z",
        "syncEnabled": true,
        "syncFrequency": "realtime"
      }
    ]
  }
}
```

---

## 12. Códigos de Error Comunes

| Código | Mensaje | Descripción |
|--------|---------|-------------|
| 400 | Bad Request | Datos de entrada inválidos |
| 401 | Unauthorized | Token no proporcionado o inválido |
| 403 | Forbidden | No tienes permisos para esta acción |
| 404 | Not Found | Recurso no encontrado |
| 409 | Conflict | Conflicto con estado actual (ej. email ya existe) |
| 422 | Unprocessable Entity | Validación fallida |
| 429 | Too Many Requests | Rate limit excedido |
| 500 | Internal Server Error | Error del servidor |
| 503 | Service Unavailable | Servicio temporalmente no disponible |

---

## 13. Rate Limiting

- **API Pública (sin autenticación):** 100 requests / 15 minutos por IP
- **API Autenticada:** 1,000 requests / 15 minutos por usuario
- **WebSocket:** 100 mensajes / minuto por conexión

**Headers de Rate Limit:**
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 995
X-RateLimit-Reset: 1698159600
```

---

## 14. Versionado de API

La API usa versionado en la URL:
- **Versión Actual:** `v1`
- **Base URL:** `https://api.offmarketxchange.com/v1`

**Política de Deprecación:**
- Cambios breaking requieren nueva versión (v2, v3, etc.)
- Versiones antiguas soportadas mínimo 6 meses después de deprecación
- Aviso de deprecación en headers: `X-API-Deprecated: true`

---

**Documento aprobado por:**
- [ ] API Architect
- [ ] Backend Lead
- [ ] Mobile Lead
- [ ] QA Lead

**Fecha de última actualización:** 23 de Octubre de 2025

