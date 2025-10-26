'use client'

import React from 'react'
import { getProperties, getTotalProperties } from '@/lib/properties'
import { useFilters } from '@/contexts/FilterContext'
import { filterProperties } from '@/lib/filters'

export default function ResultsCounter() {
  const { filters } = useFilters()
  const allProperties = getProperties()
  const totalProperties = getTotalProperties()
  const filteredProperties = filterProperties(allProperties, filters)

  return (
    <p className="text-gray-500 text-base font-normal leading-normal mt-1">
      Showing {filteredProperties.length} of {totalProperties.toLocaleString()} properties
    </p>
  )
}
