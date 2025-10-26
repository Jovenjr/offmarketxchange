'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

export interface FilterState {
  priceRange: { min: number; max: number }
  propertyTypes: { [key: string]: boolean }
  beds: string
  baths: string
  location: string
}

interface FilterContextType {
  filters: FilterState
  setFilters: (filters: FilterState) => void
  applyFilters: () => void
  resetFilters: () => void
  hasActiveFilters: boolean
}

const FilterContext = createContext<FilterContextType | undefined>(undefined)

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<FilterState>({
    priceRange: { min: 500000, max: 3000000 },
    propertyTypes: {
      commercial: false,
      residential: false,
      industrial: false,
      'multi-family': false,
      retail: false,
      office: false
    },
    beds: 'Any',
    baths: 'Any',
    location: ''
  })

  const applyFilters = () => {
    // Los filtros se aplican automáticamente cuando cambian
    console.log('Applying filters:', filters)
  }

  const resetFilters = () => {
    setFilters({
      priceRange: { min: 0, max: 10000000 },
      propertyTypes: {
        commercial: false,
        residential: false,
        industrial: false,
        'multi-family': false,
        retail: false,
        office: false
      },
      beds: 'Any',
      baths: 'Any',
      location: ''
    })
  }

  const hasActiveFilters = filters.beds !== 'Any' ||
    filters.baths !== 'Any' ||
    filters.location !== '' ||
    Object.values(filters.propertyTypes).some(Boolean) ||
    filters.priceRange.min > 0 ||
    filters.priceRange.max < 10000000

  return (
    <FilterContext.Provider value={{
      filters,
      setFilters,
      applyFilters,
      resetFilters,
      hasActiveFilters
    }}>
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters() {
  const context = useContext(FilterContext)
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider')
  }
  return context
}
