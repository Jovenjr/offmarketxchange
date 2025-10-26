import React from 'react'
import Link from 'next/link'
import { getPropertyById } from '@/lib/properties'
import { PropertyMap } from '@/components/properties'

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'new_listing':
      return <div className="absolute top-3 left-3 bg-[#2563EB] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">NEW LISTING</div>
    case 'verified':
      return <div className="absolute top-3 left-3 bg-[#10B981] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">VERIFIED</div>
    case 'under_offer':
      return <div className="absolute top-3 left-3 bg-[#F59E0B] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">UNDER OFFER</div>
    case 'under_contract':
      return <div className="absolute top-3 left-3 bg-[#F59E0B] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">UNDER CONTRACT</div>
    case 'sold':
      return <div className="absolute top-3 left-3 bg-[#EF4444] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">SOLD</div>
    case 'off_market':
      return <div className="absolute top-3 left-3 bg-[#6B7280] text-white text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">OFF MARKET</div>
    case 'active':
    default:
      return null
  }
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'new_listing':
      return <span className="material-symbols-outlined text-[#2563EB]">new_releases</span>
    case 'verified':
      return <span className="material-symbols-outlined text-[#10B981]">verified</span>
    case 'under_offer':
      return <span className="material-symbols-outlined text-[#F59E0B]">pending</span>
    case 'under_contract':
      return <span className="material-symbols-outlined text-[#F59E0B]">gavel</span>
    case 'sold':
      return <span className="material-symbols-outlined text-[#EF4444]">sold</span>
    case 'off_market':
      return <span className="material-symbols-outlined text-[#6B7280]">visibility_off</span>
    case 'active':
    default:
      return <span className="material-symbols-outlined text-[#10B981]">check_circle</span>
  }
}

export default async function PropertyDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const property = getPropertyById(id)

  if (!property) {
    return (
      <div className="w-full">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Property not found</h1>
            <Link href="/properties" className="text-[#2563EB] hover:underline">
              Back to properties
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex flex-col w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mt-4">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-3">
            <div className="flex flex-col gap-4">
              <div className="relative">
                <div className="w-full aspect-video rounded-xl bg-center bg-no-repeat bg-cover shadow-sm" style={{ backgroundImage: `url(${property.image})` }}></div>
                {getStatusBadge(property.status)}
              </div>
              {property.images && property.images.length > 1 && (
                <div className="grid grid-cols-5 gap-4">
                  {property.images.slice(1, 6).map((image, index) => (
                    <div
                      key={index}
                      className="w-full bg-center bg-no-repeat bg-cover aspect-square rounded-lg cursor-pointer opacity-60 hover:opacity-80 transition-opacity"
                      style={{ backgroundImage: `url(${image})` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Property Details */}
          <div className="lg:col-span-2">
            <div className="flex flex-col gap-8">
              {/* Basic Info */}
              <div className="p-6 bg-white rounded-xl shadow-sm">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(property.status)}
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {property.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-yellow-500 text-lg">star</span>
                    <span className="text-gray-900 font-medium">{property.rating}</span>
                  </div>
                </div>
                
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
                <p className="text-gray-600 mb-4">{property.address}, {property.city}, {property.state} {property.zipCode}</p>
                <div className="text-4xl font-black text-[#2563EB] mb-6">{formatPrice(property.price)}</div>

                {/* Property Features */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {property.beds && property.beds > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-gray-500">bed</span>
                      <span className="text-gray-900">{property.beds} Dormitorios</span>
                    </div>
                  )}
                  {property.baths && property.baths > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-gray-500">bathtub</span>
                      <span className="text-gray-900">{property.baths} Baños</span>
                    </div>
                  )}
                  {property.sqft && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-gray-500">square_foot</span>
                      <span className="text-gray-900">{property.sqft.toLocaleString()} sq ft</span>
                    </div>
                  )}
                  {property.type && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-gray-500">
                        {property.type === 'commercial' ? 'apartment' : 'home'}
                      </span>
                      <span className="text-gray-900 capitalize">{property.type.replace('-', ' ')}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {property.description && (
                <div className="p-6 bg-white rounded-xl shadow-sm">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Descripción</h2>
                  <p className="text-gray-600 leading-relaxed">{property.description}</p>
                </div>
              )}

              {/* Features */}
              {property.features && property.features.length > 0 && (
                <div className="p-6 bg-white rounded-xl shadow-sm">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Características</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {property.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[#10B981] text-sm">check_circle</span>
                        <span className="text-gray-700 text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Agent Section */}
              {property.agent && (
                <div className="p-6 bg-white rounded-xl shadow-sm">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Agente Responsable</h3>
                  <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <img
                      src={property.agent.avatar}
                      alt={property.agent.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-lg font-semibold text-gray-900">{property.agent.name}</h4>
                        <span className="material-symbols-outlined text-[#10B981]">verified</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{property.agent.title}</p>
                      <p className="text-sm text-[#2563EB] font-medium">{property.agent.company}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <span className="material-symbols-outlined text-yellow-500 text-sm">star</span>
                        <span className="text-sm font-medium text-gray-900">{property.agent.rating}</span>
                        <span className="text-sm text-gray-500">({property.agent.reviewCount} reseñas)</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Link
                        href={`/agents/${property.agent.id}`}
                        className="flex items-center gap-1 px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#2563EB]/90 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-lg">person</span>
                        Ver Perfil
                      </Link>
                      <a
                        href={`mailto:${property.agent.email}`}
                        className="flex items-center gap-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                      >
                        <span className="material-symbols-outlined text-lg">email</span>
                        Contactar
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Map Section */}
              <div className="p-6 bg-white rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Ubicación</h3>
                <PropertyMap
                  address={property.address}
                  city={property.city}
                  state={property.state}
                  zipCode={property.zipCode}
                  title={property.title}
                  price={property.price}
                />
                <div className="mt-4 flex gap-2">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address + ', ' + property.city + ', ' + property.state)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 bg-[#2563EB] text-white rounded-lg hover:bg-[#2563EB]/90 transition-colors text-sm"
                  >
                    <span className="material-symbols-outlined text-lg">map</span>
                    Ver en Google Maps
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(property.address + ', ' + property.city + ', ' + property.state)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                  >
                    <span className="material-symbols-outlined text-lg">directions</span>
                    Obtener direcciones
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}