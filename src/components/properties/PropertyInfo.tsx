import React from 'react'
import Link from 'next/link'
import { Property } from '@/types'

interface PropertyInfoProps {
  property: Property
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

function getStatusIcon(status: string) {
  switch (status) {
    case 'new_listing':
      return <span className="material-symbols-outlined text-lg text-[#2563EB]">new_releases</span>
    case 'verified':
      return <span className="material-symbols-outlined text-lg text-[#10B981]">verified</span>
    case 'under_offer':
      return <span className="material-symbols-outlined text-lg text-[#F59E0B]">schedule</span>
    case 'active':
    default:
      return <span className="material-symbols-outlined text-lg text-[#2563EB]">check_circle</span>
  }
}

export default function PropertyInfo({ property }: PropertyInfoProps) {
  return (
    <div className="sticky top-24">
      <div className="flex flex-col gap-6 bg-white p-6 rounded-xl shadow-sm">
        {/* Título y precio */}
        <div className="flex flex-col gap-2">
          <p className="text-3xl font-black leading-tight tracking-[-0.033em] text-gray-900">
            {property.title}
          </p>
          <p className="text-gray-500 text-base font-normal leading-normal">
            {property.address}, {property.city}, {property.state} {property.zipCode}
          </p>
          <h1 className="text-[#2563EB] tracking-light text-4xl font-bold leading-tight pt-2">
            {formatPrice(property.price)}
          </h1>
        </div>

        {/* Características */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-y border-gray-200 py-4">
          <div className="flex flex-col items-start gap-1">
            <span className="text-xs text-gray-500">Beds</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-[#2563EB]">bed</span>
              <span className="text-sm font-semibold">{property.beds || 0}</span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1">
            <span className="text-xs text-gray-500">Baths</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-[#2563EB]">bathtub</span>
              <span className="text-sm font-semibold">{property.baths || 0}</span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1">
            <span className="text-xs text-gray-500">Sq. Ft.</span>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg text-[#2563EB]">square_foot</span>
              <span className="text-sm font-semibold">{property.sqft?.toLocaleString() || 'N/A'}</span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1">
            <span className="text-xs text-gray-500">Status</span>
            <div className="flex items-center gap-2">
              {getStatusIcon(property.status)}
              <span className="text-sm font-semibold capitalize">
                {property.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-[#2563EB] text-white text-base font-bold tracking-wide hover:bg-[#2563EB]/90 transition-colors">
            Contact Broker
          </button>
          <button className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-12 px-6 bg-gray-100 text-gray-900 text-base font-bold tracking-wide hover:bg-gray-100/80 transition-colors">
            Request Tour
          </button>
        </div>
      </div>
    </div>
  )
}
