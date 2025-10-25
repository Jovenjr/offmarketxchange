# Especificaciones de Aplicaciones Móviles
## Agent On Call - iOS & Android

**Versión:** 1.0  
**Fecha:** 23 de Octubre de 2025  
**Stack:** React Native 0.72+

---

## 1. Visión General

**Agent On Call** consta de DOS aplicaciones móviles separadas:
1. **Agent App** - Para agentes de bienes raíces
2. **Buyer App** - Para compradores de propiedades

Ambas apps comparten componentes comunes pero tienen flujos de usuario completamente diferentes.

---

## 2. Requisitos Técnicos

### 2.1 Plataformas Soportadas

**iOS:**
- Versión mínima: iOS 14.0
- Dispositivos: iPhone 8 en adelante, iPad
- Arquitecturas: arm64

**Android:**
- Versión mínima: Android 10 (API Level 29)
- Dispositivos: Smartphones y tablets
- Arquitecturas: arm64-v8a, armeabi-v7a

---

### 2.2 Stack Tecnológico

**Framework:**
- React Native 0.72+
- TypeScript
- Expo (managed workflow)

**Librerías Principales:**

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-native": "0.72.6",
    "react-navigation": "^6.1.9",
    "@react-navigation/native-stack": "^6.9.17",
    "@react-navigation/bottom-tabs": "^6.5.11",
    
    "expo": "~49.0.15",
    "expo-location": "~16.1.0",
    "expo-notifications": "~0.20.1",
    "expo-secure-store": "~12.3.1",
    "expo-image-picker": "~14.3.2",
    
    "react-native-maps": "1.7.1",
    "react-native-maps-directions": "^1.9.0",
    
    "socket.io-client": "^4.5.4",
    "axios": "^1.6.0",
    
    "@react-native-firebase/app": "^18.6.1",
    "@react-native-firebase/messaging": "^18.6.1",
    
    "@stripe/stripe-react-native": "^0.35.0",
    
    "react-native-reanimated": "~3.3.0",
    "react-native-gesture-handler": "~2.12.0",
    
    "@reduxjs/toolkit": "^1.9.7",
    "react-redux": "^8.1.3"
  }
}
```

---

## 3. Agent App - Arquitectura

### 3.1 Estructura de Navegación

```
├── Auth Stack (si no está logueado)
│   ├── Welcome Screen
│   ├── Login Screen
│   ├── Register Screen
│   └── Verification Screen (subir docs)
│
└── Main Stack (si está logueado)
    ├── Home Tab
    │   ├── Dashboard Screen (toggle de disponibilidad)
    │   └── Map Screen (ver propiedades cerca)
    │
    ├── Tours Tab
    │   ├── Active Tours Screen
    │   ├── Tour Detail Screen
    │   └── Tour History Screen
    │
    ├── Profile Tab
    │   ├── Profile Screen
    │   ├── Edit Profile Screen
    │   ├── Subscription Screen
    │   └── Settings Screen
    │
    └── Notifications (modal/overlay)
        └── Tour Request Modal
```

---

### 3.2 Pantallas Principales

#### 3.2.1 Dashboard Screen (Home)

**Componentes:**
```jsx
<DashboardScreen>
  {/* Toggle de disponibilidad */}
  <AvailabilityToggle 
    isAvailable={isAvailable}
    onToggle={handleToggleAvailability}
  />
  
  {/* Estadísticas del día */}
  <StatsCard>
    <Stat label="Tours Hoy" value={3} />
    <Stat label="Ingresos Potenciales" value="$15,000" />
    <Stat label="Rating" value={4.8} />
  </StatsCard>
  
  {/* Tours activos */}
  <ActiveTours tours={activeTours} />
  
  {/* Mapa con ubicación actual */}
  <MapView 
    showsUserLocation={true}
    region={currentRegion}
  />
</DashboardScreen>
```

**Lógica de Disponibilidad:**
```typescript
const handleToggleAvailability = async (newState: boolean) => {
  if (newState) {
    // Activar disponibilidad
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permisos Requeridos', 'Necesitamos acceso a tu ubicación...');
      return;
    }
    
    // Iniciar tracking GPS
    await Location.startLocationUpdatesAsync('gps-tracking', {
      accuracy: Location.Accuracy.High,
      timeInterval: 30000, // 30 segundos
      distanceInterval: 50 // 50 metros
    });
    
    // Conectar WebSocket
    socket.emit('agent:availability', { isAvailable: true });
    
    setIsAvailable(true);
  } else {
    // Desactivar disponibilidad
    await Location.stopLocationUpdatesAsync('gps-tracking');
    socket.emit('agent:availability', { isAvailable: false });
    setIsAvailable(false);
  }
};
```

---

#### 3.2.2 Tour Request Modal (Notification)

**Diseño:**
```jsx
<TourRequestModal visible={showModal}>
  <PropertyImage source={{ uri: property.photo }} />
  
  <PropertyInfo>
    <Text style={styles.title}>{property.address}</Text>
    <Text style={styles.subtitle}>{property.city}</Text>
  </PropertyInfo>
  
  <DistanceInfo>
    <Icon name="navigation" />
    <Text>{distanceMiles} millas de tu ubicación</Text>
    <Text>~{estimatedMinutes} minutos</Text>
  </DistanceInfo>
  
  <BuyerInfo>
    <Text>Comprador: {buyer.firstName}</Text>
  </BuyerInfo>
  
  <Timer>
    <Text>Tiempo para responder: {countdown}s</Text>
    <ProgressBar value={countdown / 60} />
  </Timer>
  
  <AcceptButton onPress={handleAcceptTour}>
    ACEPTAR TOUR
  </AcceptButton>
  
  <RejectButton onPress={handleRejectTour}>
    Rechazar
  </RejectButton>
</TourRequestModal>
```

**Lógica de Aceptación:**
```typescript
const handleAcceptTour = async () => {
  try {
    setLoading(true);
    
    const response = await api.put(`/tours/${tourId}/accept`, {
      estimatedArrivalMinutes: estimatedMinutes
    });
    
    if (response.data.success) {
      // Cerrar modal
      setShowModal(false);
      
      // Navegar a Tour Active Screen
      navigation.navigate('TourActive', { tourId });
      
      // Mostrar confirmación
      Alert.alert('¡Tour Aceptado!', 'Navega hacia la propiedad');
    }
  } catch (error) {
    if (error.response?.status === 409) {
      // Tour ya fue aceptado por otro agente
      Alert.alert('Tour No Disponible', 'Otro agente aceptó este tour');
    }
  } finally {
    setLoading(false);
  }
};
```

---

#### 3.2.3 Tour Active Screen

**Componentes:**
```jsx
<TourActiveScreen>
  {/* Mapa con ruta */}
  <MapView ref={mapRef}>
    <Marker coordinate={propertyLocation} title="Propiedad" />
    <Marker coordinate={agentLocation} title="Tú">
      <AgentPin />
    </Marker>
    <MapViewDirections 
      origin={agentLocation}
      destination={propertyLocation}
      apikey={GOOGLE_MAPS_API_KEY}
      strokeWidth={4}
      strokeColor="#007AFF"
    />
  </MapView>
  
  {/* ETA */}
  <ETACard>
    <Text>Llegando en {eta} minutos</Text>
  </ETACard>
  
  {/* Información del comprador */}
  <BuyerCard>
    <Text>{buyer.firstName} {buyer.lastName}</Text>
    <Text>{buyer.phone}</Text>
    <CallButton onPress={callBuyer} />
  </BuyerCard>
  
  {/* Chat */}
  <ChatButton onPress={openChat} badgeCount={unreadMessages} />
  
  {/* Acciones */}
  <ActionButtons>
    <Button onPress={openNavigation}>Abrir en Google Maps</Button>
    <Button onPress={markArrived}>He Llegado</Button>
    <Button onPress={completeTour}>Finalizar Tour</Button>
  </ActionButtons>
</TourActiveScreen>
```

**Actualización de Ubicación en Tiempo Real:**
```typescript
useEffect(() => {
  // Enviar ubicación cada 30 segundos
  const locationInterval = setInterval(async () => {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High
    });
    
    socket.emit('agent:location_update', {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: new Date().toISOString()
    });
    
    setAgentLocation({
      latitude: location.coords.latitude,
      longitude: location.coords.longitude
    });
  }, 30000);
  
  return () => clearInterval(locationInterval);
}, []);
```

---

## 4. Buyer App - Arquitectura

### 4.1 Estructura de Navegación

```
├── Auth Stack
│   ├── Welcome Screen
│   ├── Login Screen
│   └── Register Screen
│
└── Main Stack
    ├── Explore Tab
    │   ├── Map Screen (principal)
    │   ├── Property Detail Screen
    │   └── Search Filters Screen
    │
    ├── Tours Tab
    │   ├── Active Tour Screen
    │   ├── Upcoming Tours Screen
    │   └── Tour History Screen
    │
    ├── Favorites Tab
    │   └── Saved Properties Screen
    │
    └── Profile Tab
        ├── Profile Screen
        ├── Preferences Screen
        └── Settings Screen
```

---

### 4.2 Pantallas Principales

#### 4.2.1 Map Screen (Explore)

**Componentes:**
```jsx
<MapScreen>
  {/* Mapa con propiedades */}
  <MapView 
    initialRegion={currentRegion}
    showsUserLocation={true}
    onRegionChangeComplete={handleRegionChange}
  >
    {properties.map(property => (
      <Marker
        key={property.id}
        coordinate={{
          latitude: property.location.latitude,
          longitude: property.location.longitude
        }}
        onPress={() => handlePropertyPress(property)}
      >
        <PropertyPin 
          price={property.price}
          type={property.propertyType}
        />
      </Marker>
    ))}
  </MapView>
  
  {/* Filtros flotantes */}
  <FilterBar>
    <FilterChip label="Tipo" value={selectedType} />
    <FilterChip label="Precio" value={priceRange} />
    <FilterChip label="Habitaciones" value={bedrooms} />
  </FilterBar>
  
  {/* Search bar */}
  <SearchBar 
    placeholder="Buscar por dirección o código postal"
    onSearch={handleSearch}
  />
  
  {/* Property card (bottom sheet) */}
  {selectedProperty && (
    <BottomSheet>
      <PropertyCard property={selectedProperty} />
      <Button onPress={viewDetails}>Ver Detalles</Button>
    </BottomSheet>
  )}
</MapScreen>
```

**Carga de Propiedades:**
```typescript
const loadProperties = async () => {
  try {
    const region = await mapRef.current.getMapBoundaries();
    
    const { latitude, longitude } = region.center;
    const radius = calculateRadius(region); // en millas
    
    const response = await api.get('/properties/search', {
      params: {
        lat: latitude,
        lon: longitude,
        radius: radius,
        propertyType: selectedType,
        priceMin: priceRange.min,
        priceMax: priceRange.max
      }
    });
    
    setProperties(response.data.data.properties);
  } catch (error) {
    console.error('Error loading properties:', error);
  }
};

// Recargar cuando el usuario mueve el mapa
const handleRegionChange = useDebouncedCallback((region) => {
  loadProperties();
}, 500);
```

---

#### 4.2.2 Property Detail Screen

**Componentes:**
```jsx
<PropertyDetailScreen>
  {/* Galería de fotos */}
  <ImageGallery 
    images={property.media}
    height={300}
  />
  
  {/* Precio */}
  <PriceTag>${formatPrice(property.price)}</PriceTag>
  
  {/* Especificaciones */}
  <SpecsGrid>
    <Spec icon="bed" value={property.bedrooms} label="Habitaciones" />
    <Spec icon="bath" value={property.bathrooms} label="Baños" />
    <Spec icon="ruler" value={property.sqft} label="sqft" />
    <Spec icon="calendar" value={property.yearBuilt} label="Año" />
  </SpecsGrid>
  
  {/* Descripción */}
  <Description text={property.description} />
  
  {/* Features */}
  <Features items={property.features} />
  
  {/* Mapa de ubicación */}
  <LocationMap 
    coordinate={property.location}
    address={property.address}
  />
  
  {/* Agente */}
  <AgentCard agent={property.agent} />
  
  {/* Botón principal */}
  <TourButton onPress={requestTour}>
    TOUR AHORA
  </TourButton>
  
  {/* Botones secundarios */}
  <ActionBar>
    <IconButton icon="heart" onPress={saveFavorite} />
    <IconButton icon="share" onPress={shareProperty} />
    <IconButton icon="calendar" onPress={scheduleTour} />
  </ActionBar>
</PropertyDetailScreen>
```

---

#### 4.2.3 Tour Waiting Screen (Comprador)

**Componentes:**
```jsx
<TourWaitingScreen>
  {/* Animación de búsqueda */}
  <LottieView 
    source={require('./animations/searching.json')}
    autoPlay
    loop
  />
  
  <Text>Buscando agente disponible cerca...</Text>
  
  {/* Progreso */}
  <StepIndicator 
    steps={[
      'Buscando agentes',
      'Agente encontrado',
      'Confirmando tour'
    ]}
    currentStep={currentStep}
  />
  
  {/* Propiedad */}
  <PropertySummary>
    <Image source={{ uri: property.photo }} />
    <Text>{property.address}</Text>
  </PropertySummary>
  
  {/* Cancelar */}
  <CancelButton onPress={cancelRequest}>
    Cancelar Solicitud
  </CancelButton>
</TourWaitingScreen>
```

**Lógica de Estados:**
```typescript
enum TourStatus {
  SEARCHING = 'searching',
  MATCHED = 'matched',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

const [tourStatus, setTourStatus] = useState<TourStatus>(TourStatus.SEARCHING);

useEffect(() => {
  // Escuchar evento de match
  socket.on('tour:matched', (data) => {
    setTourStatus(TourStatus.MATCHED);
    setAgent(data.agent);
    
    // Mostrar notificación local
    showNotification({
      title: '¡Tour Confirmado!',
      body: `${data.agent.firstName} llegará en ${data.eta} minutos`
    });
    
    // Navegar a Tour Active Screen
    navigation.replace('TourActive', { tourId: data.tourId });
  });
  
  // Timeout de 5 minutos
  const timeout = setTimeout(() => {
    if (tourStatus === TourStatus.SEARCHING) {
      Alert.alert(
        'No hay agentes disponibles',
        '¿Quieres programar el tour para más tarde?',
        [
          { text: 'Cancelar', onPress: () => navigation.goBack() },
          { text: 'Programar', onPress: () => navigation.navigate('ScheduleTour') }
        ]
      );
    }
  }, 300000); // 5 minutos
  
  return () => {
    clearTimeout(timeout);
    socket.off('tour:matched');
  };
}, []);
```

---

#### 4.2.4 Tour Active Screen (Comprador)

**Componentes:**
```jsx
<TourActiveScreen>
  {/* Mapa con tracking del agente */}
  <MapView ref={mapRef}>
    <Marker coordinate={propertyLocation} title="Propiedad">
      <PropertyMarker />
    </Marker>
    
    <Marker coordinate={agentLocation} title={agent.firstName}>
      <AgentMarker />
    </Marker>
    
    {/* Ruta del agente */}
    <Polyline 
      coordinates={route}
      strokeColor="#007AFF"
      strokeWidth={4}
    />
  </MapView>
  
  {/* ETA Card */}
  <ETACard>
    <Avatar source={{ uri: agent.avatarUrl }} />
    <View>
      <Text>{agent.firstName} está en camino</Text>
      <Text style={styles.eta}>Llegando en {eta} minutos</Text>
    </View>
    <Rating value={agent.rating} />
  </ETACard>
  
  {/* Chat flotante */}
  <ChatBubble 
    unreadCount={unreadMessages}
    onPress={openChat}
  />
  
  {/* Acciones */}
  <ActionButton onPress={callAgent}>
    <Icon name="phone" />
    Llamar a {agent.firstName}
  </ActionButton>
</TourActiveScreen>
```

**Tracking en Tiempo Real:**
```typescript
useEffect(() => {
  // Escuchar ubicación del agente
  socket.on('agent:location', (data) => {
    setAgentLocation({
      latitude: data.location.latitude,
      longitude: data.location.longitude
    });
    
    setEta(data.eta); // "7 minutes"
    
    // Actualizar mapa
    mapRef.current?.animateToRegion({
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01
    });
  });
  
  // Notificar cuando agente esté cerca
  if (eta && parseInt(eta) <= 2) {
    showNotification({
      title: 'Agente cerca',
      body: `${agent.firstName} llegará en ${eta} minutos`
    });
  }
  
  return () => socket.off('agent:location');
}, [eta]);
```

---

### 4.3 Notificaciones Push

#### 4.3.1 Configuración Firebase

**iOS (APNs via Firebase):**
```javascript
// app.json
{
  "expo": {
    "ios": {
      "googleServicesFile": "./GoogleService-Info.plist",
      "bundleIdentifier": "com.omx.agentonCall.agent"
    }
  }
}
```

**Android (FCM):**
```javascript
// app.json
{
  "expo": {
    "android": {
      "googleServicesFile": "./google-services.json",
      "package": "com.omx.agentonCall.agent"
    }
  }
}
```

---

#### 4.3.2 Tipos de Notificaciones

**Agent App:**
1. **Tour Request** (crítica, alta prioridad)
2. **Tour Cancelled** (info)
3. **Payment Due** (warning)
4. **Verification Approved** (info)
5. **New Property Match** (info)

**Buyer App:**
1. **Tour Matched** (crítica)
2. **Agent Arriving** (info)
3. **New Property Alert** (info)
4. **Tour Reminder** (1 hora antes)

**Implementación:**
```typescript
import * as Notifications from 'expo-notifications';

// Configurar handler de notificaciones
Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const { type } = notification.request.content.data;
    
    return {
      shouldShowAlert: true,
      shouldPlaySound: type === 'tour_request' || type === 'tour_matched',
      shouldSetBadge: true,
      priority: type === 'tour_request' ? 'high' : 'default'
    };
  }
});

// Enviar notificación local
async function showLocalNotification(title: string, body: string, data: any) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      sound: 'default',
      badge: 1
    },
    trigger: null // inmediatamente
  });
}

// Escuchar notificaciones recibidas
Notifications.addNotificationReceivedListener((notification) => {
  const { type, tourId } = notification.request.content.data;
  
  if (type === 'tour_request') {
    // Mostrar modal de tour request
    setCurrentTourRequest(notification.request.content.data);
    setShowTourModal(true);
  }
});

// Escuchar cuando usuario toca notificación
Notifications.addNotificationResponseReceivedListener((response) => {
  const { type, tourId } = response.notification.request.content.data;
  
  if (type === 'tour_matched') {
    navigation.navigate('TourActive', { tourId });
  }
});
```

---

### 4.4 GPS y Tracking en Background

#### 4.4.1 Permisos

**iOS (Info.plist):**
```xml
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Necesitamos tu ubicación para conectarte con compradores cercanos, incluso cuando la app está en segundo plano.</string>

<key>NSLocationWhenInUseUsageDescription</key>
<string>Necesitamos tu ubicación para mostrarte propiedades cercanas.</string>

<key>UIBackgroundModes</key>
<array>
  <string>location</string>
</array>
```

**Android (AndroidManifest.xml):**
```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" />

<service android:name=".LocationService" 
         android:foregroundServiceType="location" />
```

---

#### 4.4.2 Background Task (Agent App)

**Implementación:**
```typescript
import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

const GPS_TRACKING_TASK = 'gps-tracking';

// Definir tarea de background
TaskManager.defineTask(GPS_TRACKING_TASK, async ({ data, error }) => {
  if (error) {
    console.error('Background location error:', error);
    return;
  }
  
  if (data) {
    const { locations } = data as any;
    const location = locations[0];
    
    // Enviar ubicación al servidor via WebSocket o API
    try {
      await fetch('https://api.omx.com/v1/agents/location', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp
        })
      });
    } catch (error) {
      console.error('Failed to send location:', error);
    }
  }
});

// Iniciar tracking cuando agente se marca disponible
async function startGPSTracking() {
  await Location.startLocationUpdatesAsync(GPS_TRACKING_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 30000, // 30 segundos
    distanceInterval: 50, // 50 metros
    foregroundService: {
      notificationTitle: 'Agent On Call',
      notificationBody: 'Estás disponible para recibir tours',
      notificationColor: '#007AFF'
    }
  });
}

// Detener tracking
async function stopGPSTracking() {
  await Location.stopLocationUpdatesAsync(GPS_TRACKING_TASK);
}
```

---

### 4.5 Chat In-App

**Componentes:**
```jsx
import { GiftedChat } from 'react-native-gifted-chat';

<ChatScreen>
  <GiftedChat
    messages={messages}
    onSend={handleSendMessage}
    user={{
      _id: currentUser.id,
      name: currentUser.name,
      avatar: currentUser.avatarUrl
    }}
    renderBubble={(props) => (
      <Bubble
        {...props}
        wrapperStyle={{
          right: { backgroundColor: '#007AFF' },
          left: { backgroundColor: '#E5E5EA' }
        }}
      />
    )}
    renderInputToolbar={(props) => (
      <InputToolbar {...props} containerStyle={styles.inputToolbar} />
    )}
  />
</ChatScreen>
```

**Lógica de Mensajes:**
```typescript
const [messages, setMessages] = useState([]);

useEffect(() => {
  // Cargar historial de mensajes
  loadChatHistory();
  
  // Escuchar nuevos mensajes por WebSocket
  socket.on('chat:message', (message) => {
    setMessages(previousMessages => 
      GiftedChat.append(previousMessages, [message])
    );
    
    // Marcar como leído
    socket.emit('chat:read', { messageId: message._id });
  });
  
  return () => socket.off('chat:message');
}, []);

const handleSendMessage = (newMessages) => {
  const message = newMessages[0];
  
  socket.emit('chat:send', {
    tourId,
    content: message.text,
    timestamp: new Date().toISOString()
  });
  
  setMessages(previousMessages => 
    GiftedChat.append(previousMessages, newMessages)
  );
};
```

---

## 5. Estado Global (Redux)

### 5.1 Store Structure

```typescript
interface RootState {
  auth: {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
  };
  agent: {
    isAvailable: boolean;
    currentLocation: Location | null;
    activeTours: Tour[];
    rating: number;
  };
  tours: {
    active: Tour | null;
    upcoming: Tour[];
    history: Tour[];
  };
  properties: {
    nearby: Property[];
    favorites: Property[];
    selectedProperty: Property | null;
  };
  notifications: {
    unreadCount: number;
    preferences: NotificationPreferences;
  };
}
```

---

### 5.2 Slices Principales

**Auth Slice:**
```typescript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: LoginCredentials) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(login.rejected, (state) => {
        state.loading = false;
      });
  }
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
```

---

## 6. Performance y Optimización

### 6.1 Image Optimization

**Lazy Loading:**
```jsx
import FastImage from 'react-native-fast-image';

<FastImage
  source={{
    uri: property.photoUrl,
    priority: FastImage.priority.normal,
    cache: FastImage.cacheControl.immutable
  }}
  resizeMode={FastImage.resizeMode.cover}
  style={styles.image}
/>
```

**Progressive Loading:**
```jsx
<Image
  source={{ uri: property.thumbnailUrl }} // baja resolución
  defaultSource={require('./placeholder.jpg')}
  style={styles.image}
/>
```

---

### 6.2 Data Caching

**Estrategia:**
- Cache de propiedades en AsyncStorage (30 minutos)
- Cache de imágenes con FastImage
- Offline-first para datos críticos

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

const CACHE_EXPIRY = 30 * 60 * 1000; // 30 minutos

async function getCachedProperties(cacheKey: string) {
  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    const isExpired = Date.now() - timestamp > CACHE_EXPIRY;
    
    return isExpired ? null : data;
  } catch {
    return null;
  }
}

async function setCachedProperties(cacheKey: string, data: any) {
  const cacheData = {
    data,
    timestamp: Date.now()
  };
  await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheData));
}
```

---

### 6.3 Batch Requests

**Optimización de API calls:**
```typescript
// En lugar de múltiples requests individuales
const property1 = await api.get('/properties/1');
const property2 = await api.get('/properties/2');
const property3 = await api.get('/properties/3');

// Usar batch request
const properties = await api.post('/properties/batch', {
  ids: [1, 2, 3]
});
```

---

## 7. Testing

### 7.1 Unit Tests (Jest)

```typescript
// __tests__/components/PropertyCard.test.tsx
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PropertyCard from '../PropertyCard';

describe('PropertyCard', () => {
  const mockProperty = {
    id: 1,
    title: 'Test Property',
    price: 500000,
    address: '123 Test St'
  };
  
  it('renders property details correctly', () => {
    const { getByText } = render(<PropertyCard property={mockProperty} />);
    
    expect(getByText('Test Property')).toBeTruthy();
    expect(getByText('$500,000')).toBeTruthy();
  });
  
  it('calls onPress when card is tapped', () => {
    const mockOnPress = jest.fn();
    const { getByTestId } = render(
      <PropertyCard property={mockProperty} onPress={mockOnPress} />
    );
    
    fireEvent.press(getByTestId('property-card'));
    expect(mockOnPress).toHaveBeenCalledWith(mockProperty);
  });
});
```

---

### 7.2 E2E Tests (Detox)

```typescript
// e2e/tour-flow.test.ts
describe('Tour Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });
  
  it('should complete tour request flow', async () => {
    // Login
    await element(by.id('email-input')).typeText('buyer@test.com');
    await element(by.id('password-input')).typeText('Password123!');
    await element(by.id('login-button')).tap();
    
    // Wait for map to load
    await waitFor(element(by.id('map-view')))
      .toBeVisible()
      .withTimeout(5000);
    
    // Tap on property
    await element(by.id('property-marker-1')).tap();
    
    // Request tour
    await element(by.id('request-tour-button')).tap();
    
    // Verify waiting screen
    await expect(element(by.text('Buscando agente disponible cerca...')))
      .toBeVisible();
  });
});
```

---

## 8. Build y Release

### 8.1 Build Variants

**iOS:**
- **Development:** `com.omx.agentoncall.dev`
- **Staging:** `com.omx.agentoncall.staging`
- **Production:** `com.omx.agentoncall`

**Android:**
- **Development:** `com.omx.agentoncall.dev`
- **Staging:** `com.omx.agentoncall.staging`
- **Production:** `com.omx.agentoncall`

---

### 8.2 CI/CD Pipeline (EAS Build)

```yaml
# eas.json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "API_URL": "https://dev-api.omx.com"
      }
    },
    "staging": {
      "distribution": "internal",
      "env": {
        "API_URL": "https://staging-api.omx.com"
      }
    },
    "production": {
      "distribution": "store",
      "env": {
        "API_URL": "https://api.omx.com"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@omx.com",
        "ascAppId": "1234567890"
      },
      "android": {
        "serviceAccountKeyPath": "./google-play-service-account.json",
        "track": "production"
      }
    }
  }
}
```

**GitHub Actions Workflow:**
```yaml
name: Build and Deploy Mobile

on:
  push:
    branches: [main]
    paths:
      - 'mobile/**'

jobs:
  build-ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install EAS CLI
        run: npm install -g eas-cli
      
      - name: Build iOS
        run: |
          cd mobile/agent-app
          eas build --platform ios --profile production --non-interactive
  
  build-android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Build Android
        run: |
          cd mobile/agent-app
          eas build --platform android --profile production --non-interactive
```

---

### 8.3 Over-The-Air (OTA) Updates

**Expo Updates:**
```javascript
import * as Updates from 'expo-updates';

// Verificar updates al iniciar app
useEffect(() => {
  async function checkForUpdates() {
    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        await Updates.fetchUpdateAsync();
        Alert.alert(
          'Update Available',
          'Nueva versión descargada. Reinicia la app para aplicar.',
          [{ text: 'Reiniciar', onPress: () => Updates.reloadAsync() }]
        );
      }
    } catch (error) {
      console.error('Error checking for updates:', error);
    }
  }
  
  checkForUpdates();
}, []);
```

---

## 9. Analytics y Tracking

### 9.1 Eventos a Trackear

**Agent App:**
- `agent_registered`
- `agent_verified`
- `subscription_created`
- `availability_toggled`
- `tour_request_received`
- `tour_accepted`
- `tour_rejected`
- `tour_completed`
- `navigation_opened`

**Buyer App:**
- `buyer_registered`
- `property_viewed`
- `property_favorited`
- `tour_requested`
- `tour_cancelled`
- `agent_rated`
- `lender_referral_clicked`

---

### 9.2 Implementación (Firebase Analytics)

```typescript
import analytics from '@react-native-firebase/analytics';

// Trackear evento
await analytics().logEvent('tour_request', {
  property_id: propertyId,
  property_type: property.type,
  price: property.price,
  buyer_id: currentUser.id
});

// Setear propiedades de usuario
await analytics().setUserProperties({
  role: 'agent',
  subscription_tier: 'pro',
  license_state: 'CA'
});

// Trackear screen views
await analytics().logScreenView({
  screen_name: 'PropertyDetail',
  screen_class: 'PropertyDetailScreen'
});
```

---

## 10. Especificaciones de Diseño (UI/UX)

### 10.1 Design System

**Colores:**
```javascript
const colors = {
  primary: '#007AFF', // Azul (iOS style)
  secondary: '#5856D6', // Púrpura
  success: '#34C759', // Verde
  warning: '#FF9500', // Naranja
  error: '#FF3B30', // Rojo
  
  background: '#FFFFFF',
  backgroundSecondary: '#F2F2F7',
  
  text: '#000000',
  textSecondary: '#8E8E93',
  
  border: '#C7C7CC',
  separator: '#E5E5EA'
};
```

**Tipografía:**
```javascript
const typography = {
  h1: {
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 41
  },
  h2: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34
  },
  body: {
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16
  }
};
```

**Spacing:**
```javascript
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48
};
```

---

### 10.2 Componentes Reutilizables

#### Button
```jsx
<Button
  variant="primary" // primary, secondary, outline, text
  size="large" // small, medium, large
  onPress={handlePress}
  loading={isLoading}
  disabled={isDisabled}
>
  Aceptar Tour
</Button>
```

#### Card
```jsx
<Card elevation={2} padding="md">
  <CardContent>
    {children}
  </CardContent>
</Card>
```

#### Avatar
```jsx
<Avatar
  size="large" // small, medium, large, xlarge
  source={{ uri: user.avatarUrl }}
  badge={isOnline ? 'online' : null}
/>
```

---

### 10.3 Animaciones

**Micro-interactions:**
```jsx
import Animated, { 
  useSharedValue, 
  useAnimatedStyle,
  withSpring 
} from 'react-native-reanimated';

function AcceptButton({ onPress }) {
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));
  
  const handlePressIn = () => {
    scale.value = withSpring(0.95);
  };
  
  const handlePressOut = () => {
    scale.value = withSpring(1);
    onPress();
  };
  
  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity 
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Text>ACEPTAR TOUR</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
```

---

## 11. Accesibilidad

### 11.1 Requisitos WCAG 2.1 AA

- Contraste de color mínimo 4.5:1 para texto normal
- Contraste 3:1 para texto grande (18pt+)
- Touch targets mínimo 44x44 puntos
- Labels descriptivos para lectores de pantalla

**Implementación:**
```jsx
<TouchableOpacity 
  accessible={true}
  accessibilityLabel="Solicitar tour de esta propiedad"
  accessibilityHint="Abre pantalla de confirmación de tour"
  accessibilityRole="button"
>
  <Text>TOUR AHORA</Text>
</TouchableOpacity>
```

---

## 12. Checklist de Lanzamiento

### Pre-Launch
- [ ] Todas las pantallas principales implementadas
- [ ] Flujo de tour completo funcional
- [ ] Notificaciones push configuradas y probadas
- [ ] GPS tracking en background funcional
- [ ] Chat in-app funcional
- [ ] Integración con backend completada
- [ ] Tests E2E pasando
- [ ] Performance: app inicia en < 3 segundos
- [ ] Crash-free rate > 99.5%

### App Store Submission
- [ ] Screenshots preparados (todos los tamaños)
- [ ] App icon (1024x1024)
- [ ] Privacy Policy URL
- [ ] Terms of Service URL
- [ ] App description optimizada (ASO)
- [ ] Keywords seleccionados
- [ ] Compliance con App Store Guidelines
- [ ] Categoría: Business / Productivity

### Google Play Submission
- [ ] Feature graphic (1024x500)
- [ ] Screenshots (phone + tablet)
- [ ] Short description (80 chars)
- [ ] Full description (4000 chars)
- [ ] Content rating completado
- [ ] Target audience: 18+
- [ ] Data safety form completado

---

**Documento aprobado por:**
- [ ] Mobile Lead
- [ ] UX Lead
- [ ] QA Lead
- [ ] Product Owner

**Fecha de última actualización:** 23 de Octubre de 2025

