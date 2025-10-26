import React from 'react'
import Link from 'next/link'
import { getProperties } from '@/lib/properties'
import { Property } from '@/types'

interface RelatedPropertiesProps {
  currentPropertyId: string
  maxItems?: number
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

function getPropertyTypeLabel(property: Property): string {
  if (property.type === 'commercial') {
    return 'Commercial'
  }
  if (property.type === 'residential') {
    return 'Residential'
  }
  if (property.type === 'industrial') {
    return 'Industrial'
  }
  if (property.type === 'multi-family') {
    return 'Multi-Family'
  }
  if (property.type === 'retail') {
    return 'Retail'
  }
  if (property.type === 'office') {
    return 'Office'
  }
  return 'Property'
}

export default function RelatedProperties({ currentPropertyId, maxItems = 3 }: RelatedPropertiesProps) {
  const allProperties = getProperties()
  const relatedProperties = allProperties
    .filter(property => property.id !== currentPropertyId)
    .slice(0, maxItems)

  const relatedPropertyData = [
    {
      id: '4',
      title: 'Bayfront Tech Hub',
      address: '456 Embarcadero',
      city: 'San Francisco',
      state: 'CA',
      price: 4800000,
      sqft: 4500,
      type: 'office',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop'
    },
    {
      id: '5',
      title: 'Mission Retail Gem',
      address: '789 Valencia St',
      city: 'San Francisco',
      state: 'CA',
      price: 3150000,
      sqft: 2800,
      type: 'retail',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop'
    },
    {
      id: '6',
      title: 'SOMA Industrial Loft',
      address: '101 Howard St',
      city: 'San Francisco',
      state: 'CA',
      price: 6500000,
      sqft: 8000,
      type: 'industrial',
      image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400&h=300&fit=crop'
    }
  ]

  return (
    <div className="mt-16">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Properties</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedPropertyData.map((property) => (
          <Link key={property.id} href={`/properties/${property.id}`}>
            <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 group cursor-pointer">
              <div className="w-full h-48 bg-cover bg-center" style={{ backgroundImage: `url(${property.image})` }}></div>
              <div className="p-4">
                <h4 className="font-bold text-lg text-gray-900 group-hover:text-[#2563EB] transition-colors">
                  {property.title}
                </h4>
                <p className="text-sm text-gray-500 mb-2">{property.address}, {property.city}</p>
                <p className="font-semibold text-[#2563EB]">{formatPrice(property.price)}</p>
                <div className="flex items-center text-sm text-gray-500 mt-2 gap-4">
                  <span>{property.sqft.toLocaleString()} sqft</span>
                  <span>•</span>
                  <span className="capitalize">{property.type}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
