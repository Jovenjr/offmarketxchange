'use client'

import React from 'react'
import Link from 'next/link'
import { Property } from '@/types'

interface PropertyCardProps {
  property: Property
}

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

function getTypeIcon(type: string | undefined) {
  if (type === 'commercial') {
    return <span className="material-symbols-outlined !text-xl">apartment</span>
  }
  return <span className="material-symbols-outlined !text-xl">bed</span>
}

export default function PropertyCard({ property }: PropertyCardProps) {
  return (
    <Link href={`/properties/${property.id}`} className="block group">
      <div className="bg-white rounded-xl overflow-hidden border border-gray-200 flex flex-col group transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <div className="relative">
          <img className="h-56 w-full object-cover" src={property.image} alt={property.title}/>
          {getStatusBadge(property.status)}
        </div>
        <div className="p-5 flex flex-col flex-1">
          <p className="text-lg font-bold text-gray-900 group-hover:text-[#2563EB] transition-colors">{property.title}</p>
          <p className="text-sm text-gray-600 mb-3">
            {property.address}, {property.city}, {property.state} {property.zipCode}
          </p>
          <div className="flex justify-between items-center mt-auto">
            <p className="text-2xl font-black text-[#2563EB]">{formatPrice(property.price)}</p>
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-yellow-500 !text-xl">star</span>
              <span className="text-gray-900 font-medium">{property.rating}</span>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-4 pt-3 flex items-center text-gray-600 text-sm gap-4">
            {property.beds && property.beds > 0 ? (
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined !text-xl">bed</span>
                <span>{property.beds} Beds</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                {getTypeIcon(property.type)}
                <span>{property.type}</span>
              </div>
            )}
            {property.baths && property.baths > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined !text-xl">bathtub</span>
                <span>{property.baths} Baths</span>
              </div>
            )}
          </div>
          
          {/* Agent Info */}
          {property.agent && (
            <div className="border-t border-gray-200 mt-3 pt-3">
              <Link 
                href={`/agents/${property.agent.id}`}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#2563EB] transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <img 
                  src={property.agent.avatar} 
                  alt={property.agent.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
                <span className="font-medium">{property.agent.name}</span>
                <span className="material-symbols-outlined text-[#10B981] text-sm">verified</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
