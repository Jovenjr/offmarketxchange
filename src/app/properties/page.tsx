import React from 'react'
import { getTotalProperties } from '@/lib/properties'
import {
  FilterSidebar,
  PropertyGrid,
  ViewToggle,
  Pagination,
  ResultsCounter
} from '@/components/properties'

export default function PropertiesPage() {
  const totalProperties = getTotalProperties()

  return (
    <div className="w-full">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex w-full flex-col lg:flex-row gap-8 py-8">
          <FilterSidebar />

          <div className="flex-1">
            <div className="flex flex-col sm:flex-row flex-wrap justify-between items-start sm:items-center gap-4 mb-6">
              <div className="flex min-w-72 flex-col">
                <p className="text-gray-900 text-3xl sm:text-4xl font-black leading-tight tracking-[-0.033em]">
                  Property Listings
                </p>
                <ResultsCounter />
              </div>
              <ViewToggle />
            </div>

            <PropertyGrid />
            <Pagination />
          </div>
        </div>
      </div>
    </div>
  )
}


