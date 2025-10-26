'use client'

import React from 'react'
import { getProperties } from '@/lib/properties'
import { useFilters } from '@/contexts/FilterContext'
import { filterProperties } from '@/lib/filters'
import PropertyCard from './PropertyCard'

interface PropertyGridProps {
  showResultsCount?: boolean
}

export default function PropertyGrid({ showResultsCount = false }: PropertyGridProps) {
  const { filters } = useFilters()
  const allProperties = getProperties()
  const filteredProperties = filterProperties(allProperties, filters)

  if (filteredProperties.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 mb-4">
          <span className="material-symbols-outlined text-4xl">search_off</span>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
        <p className="text-gray-500">Try adjusting your filters to see more results.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {filteredProperties.slice(0, 12).map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  )
}
