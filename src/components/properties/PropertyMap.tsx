'use client'

import React, { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix para los iconos de Leaflet en Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
})

interface PropertyMapProps {
  address: string
  city: string
  state: string
  zipCode: string
  title: string
  price: number
}

interface Coordinates {
  lat: number
  lng: number
}

// Función para geocodificar dirección usando Nominatim (gratuito)
async function geocodeAddress(fullAddress: string): Promise<Coordinates | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`
    )
    const data = await response.json()
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      }
    }
    return null
  } catch (error) {
    console.error('Error geocoding address:', error)
    return null
  }
}

// Coordenadas por defecto para ciudades principales
const cityDefaults: { [key: string]: Coordinates } = {
  'San Francisco': { lat: 37.7749, lng: -122.4194 },
  'Palo Alto': { lat: 37.4419, lng: -122.1430 },
  'Miami': { lat: 25.7617, lng: -80.1918 },
  'Austin': { lat: 30.2672, lng: -97.7431 },
  'New York': { lat: 40.7128, lng: -74.0060 },
  'Malibu': { lat: 34.0259, lng: -118.7798 }
}

export default function PropertyMap({ address, city, state, zipCode, title, price }: PropertyMapProps) {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fullAddress = `${address}, ${city}, ${state} ${zipCode}`
    
    // Primero intentar geocodificación
    geocodeAddress(fullAddress).then(coords => {
      if (coords) {
        setCoordinates(coords)
      } else {
        // Si falla, usar coordenadas por defecto de la ciudad
        const defaultCoords = cityDefaults[city]
        if (defaultCoords) {
          setCoordinates(defaultCoords)
        } else {
          // Coordenadas por defecto (San Francisco)
          setCoordinates({ lat: 37.7749, lng: -122.4194 })
        }
      }
      setLoading(false)
    })
  }, [address, city, state, zipCode])

  if (loading) {
    return (
      <div className="aspect-video w-full rounded-lg bg-gray-100 flex items-center justify-center">
        <div className="flex items-center gap-2 text-gray-500">
          <div className="animate-spin w-5 h-5 border-2 border-[#2563EB] border-t-transparent rounded-full"></div>
          Cargando mapa...
        </div>
      </div>
    )
  }

  if (!coordinates) {
    return (
      <div className="aspect-video w-full rounded-lg bg-gray-100 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <span className="material-symbols-outlined text-4xl mb-2 block">location_off</span>
          No se pudo cargar el mapa
        </div>
      </div>
    )
  }

  // Icono personalizado para el marcador
  const customIcon = new L.Icon({
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  })

  const formatPrice = (amount: number): string => {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD', 
      maximumFractionDigits: 0 
    }).format(amount)
  }

  return (
    <div className="aspect-video w-full rounded-lg overflow-hidden shadow-sm">
      <MapContainer
        center={[coordinates.lat, coordinates.lng]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[coordinates.lat, coordinates.lng]} icon={customIcon}>
          <Popup>
            <div className="min-w-[200px] p-2">
              <h4 className="font-bold text-gray-900 mb-1">{title}</h4>
              <p className="text-sm text-gray-600 mb-2">
                {address}<br />
                {city}, {state} {zipCode}
              </p>
              <p className="text-lg font-bold text-[#2563EB]">
                {formatPrice(price)}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  )
}
