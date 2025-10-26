import { Property } from '@/types'
import { FilterState } from '@/contexts/FilterContext'

export function filterProperties(properties: Property[], filters: FilterState): Property[] {
  return properties.filter(property => {
    // Filter by price range (only if filters are meaningful - not full range)
    const hasPriceFilter = filters.priceRange.min > 0 || filters.priceRange.max < 10000000
    if (hasPriceFilter) {
      if (property.price < filters.priceRange.min || property.price > filters.priceRange.max) {
        return false
      }
    }

    // Filter by property types
    const activeTypes = Object.keys(filters.propertyTypes).filter(key => filters.propertyTypes[key])
    if (activeTypes.length > 0) {
      const propertyType = property.type?.toLowerCase()
      if (!activeTypes.includes(propertyType || '')) {
        return false
      }
    }

    // Filter by beds
    if (filters.beds !== 'Any') {
      if (filters.beds === '1+') {
        if (!property.beds || property.beds < 1) return false
      } else if (filters.beds === '2+') {
        if (!property.beds || property.beds < 2) return false
      } else if (filters.beds === '3+') {
        if (!property.beds || property.beds < 3) return false
      } else if (filters.beds === '4+') {
        if (!property.beds || property.beds < 4) return false
      }
    }

    // Filter by baths
    if (filters.baths !== 'Any') {
      if (filters.baths === '1+') {
        if (!property.baths || property.baths < 1) return false
      } else if (filters.baths === '2+') {
        if (!property.baths || property.baths < 2) return false
      } else if (filters.baths === '3+') {
        if (!property.baths || property.baths < 3) return false
      } else if (filters.baths === '4+') {
        if (!property.baths || property.baths < 4) return false
      }
    }

    // Filter by location
    if (filters.location.trim() !== '') {
      const locationLower = filters.location.toLowerCase()
      const matchesLocation =
        property.city.toLowerCase().includes(locationLower) ||
        property.state.toLowerCase().includes(locationLower) ||
        property.zipCode.toLowerCase().includes(locationLower) ||
        property.address.toLowerCase().includes(locationLower)

      if (!matchesLocation) {
        return false
      }
    }

    return true
  })
}
