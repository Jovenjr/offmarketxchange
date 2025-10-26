'use client'

import React from 'react'
import { getFilters } from '@/lib/properties'
import { useFilters } from '@/contexts/FilterContext'

export default function FilterSidebar() {
  const filters = getFilters()
  const { filters: activeFilters, setFilters, applyFilters, resetFilters } = useFilters()

  const handlePropertyTypeChange = (type: string, checked: boolean) => {
    setFilters({
      ...activeFilters,
      propertyTypes: {
        ...activeFilters.propertyTypes,
        [type]: checked
      }
    })
  }

  const handleBedsChange = (beds: string) => {
    setFilters({
      ...activeFilters,
      beds
    })
  }

  const handleBathsChange = (baths: string) => {
    setFilters({
      ...activeFilters,
      baths
    })
  }

  const handleLocationChange = (location: string) => {
    setFilters({
      ...activeFilters,
      location
    })
  }

  return (
    <aside className="w-full lg:w-72 xl:w-80 flex-shrink-0">
      <div className="p-6 bg-white border border-gray-200 rounded-xl space-y-6">
        {/* Price Range Slider */}
        <div>
          <p className="text-gray-900 text-base font-medium leading-normal mb-3">Price Range</p>

          {/* Range inputs */}
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>${activeFilters.priceRange.min.toLocaleString()}</span>
              <span>${activeFilters.priceRange.max.toLocaleString()}</span>
            </div>

            <div className="relative">
              <input
                type="range"
                min="0"
                max="10000000"
                step="100000"
                value={activeFilters.priceRange.min}
                onChange={(e) => {
                  const newMin = parseInt(e.target.value)
                  if (newMin <= activeFilters.priceRange.max - 100000) { // Mínimo 100k de diferencia
                    setFilters({
                      ...activeFilters,
                      priceRange: {
                        ...activeFilters.priceRange,
                        min: newMin
                      }
                    })
                  }
                }}
                className="absolute w-full h-1 bg-transparent appearance-none cursor-pointer slider-min z-20"
              />

              <input
                type="range"
                min="0"
                max="10000000"
                step="100000"
                value={activeFilters.priceRange.max}
                onChange={(e) => {
                  const newMax = parseInt(e.target.value)
                  if (newMax >= activeFilters.priceRange.min + 100000) { // Mínimo 100k de diferencia
                    setFilters({
                      ...activeFilters,
                      priceRange: {
                        ...activeFilters.priceRange,
                        max: newMax
                      }
                    })
                  }
                }}
                className="absolute w-full h-1 bg-transparent appearance-none cursor-pointer slider-max z-10"
              />

              {/* Visual track */}
              <div className="h-1 bg-gray-200 rounded-sm relative">
                <div
                  className="absolute top-0 h-1 bg-[#2563EB] rounded-sm"
                  style={{
                    left: `${(activeFilters.priceRange.min / 10000000) * 100}%`,
                    width: `${((activeFilters.priceRange.max - activeFilters.priceRange.min) / 10000000) * 100}%`
                  }}
                />
              </div>
            </div>
          </div>

          {/* Min/Max inputs */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Min</label>
              <input
                type="number"
                value={activeFilters.priceRange.min}
                onChange={(e) => {
                  const newMin = parseInt(e.target.value) || 0
                  if (newMin <= activeFilters.priceRange.max - 100000 && newMin >= 0) {
                    setFilters({
                      ...activeFilters,
                      priceRange: {
                        ...activeFilters.priceRange,
                        min: newMin
                      }
                    })
                  }
                }}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                min="0"
                max={activeFilters.priceRange.max - 100000}
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Max</label>
              <input
                type="number"
                value={activeFilters.priceRange.max}
                onChange={(e) => {
                  const newMax = parseInt(e.target.value) || 10000000
                  if (newMax >= activeFilters.priceRange.min + 100000 && newMax <= 10000000) {
                    setFilters({
                      ...activeFilters,
                      priceRange: {
                        ...activeFilters.priceRange,
                        max: newMax
                      }
                    })
                  }
                }}
                className="w-full px-2 py-1 text-sm border border-gray-300 rounded"
                min={activeFilters.priceRange.min + 100000}
                max="10000000"
              />
            </div>
          </div>
        </div>

        {/* Property Type Checkboxes */}
        <div className="border-t border-gray-200 pt-4 space-y-2">
          <p className="text-gray-900 text-base font-medium leading-normal mb-2">Property Type</p>
          {filters.propertyTypes.map((type) => (
            <label key={type} className="flex gap-x-3 py-1.5 flex-row items-center cursor-pointer">
              <input
                checked={activeFilters.propertyTypes[type] || false}
                onChange={(e) => handlePropertyTypeChange(type, e.target.checked)}
                className="h-5 w-5 rounded border-gray-300 bg-transparent text-[#2563EB] checked:bg-[#2563EB] checked:border-[#2563EB] focus:ring-0 focus:ring-offset-0"
                type="checkbox"
              />
              <p className="text-gray-900 text-sm font-normal leading-normal capitalize">{type}</p>
            </label>
          ))}
        </div>

        {/* Beds and Baths */}
        <div className="border-t border-gray-200 pt-4 space-y-4">
          <p className="text-gray-900 text-base font-medium leading-normal">Beds & Baths</p>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">Beds</p>
            <div className="flex w-full items-center gap-2">
              {filters.bedsOptions.map((option) => (
                <button
                  key={option}
                  className={`flex-1 rounded-md py-1.5 px-3 text-sm font-medium ${
                    activeFilters.beds === option
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                  onClick={() => handleBedsChange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-gray-500">Baths</p>
            <div className="flex w-full items-center gap-2">
              {filters.bathsOptions.map((option) => (
                <button
                  key={option}
                  className={`flex-1 rounded-md py-1.5 px-3 text-sm font-medium ${
                    activeFilters.baths === option
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                  onClick={() => handleBathsChange(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="border-t border-gray-200 pt-4">
          <p className="text-gray-900 text-base font-medium leading-normal mb-2">Location</p>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <span className="material-symbols-outlined text-gray-500">search</span>
            </div>
            <input
              value={activeFilters.location}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="form-input block w-full rounded-lg border-gray-300 bg-white pl-10 text-sm"
              placeholder="City, Zip Code..."
              type="text"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="border-t border-gray-200 pt-4 flex flex-col gap-3">
          <button
            onClick={applyFilters}
            className="w-full flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-[#2563EB] text-white text-sm font-bold leading-normal tracking-[0.015em]"
          >
            <span className="truncate">Apply Filters</span>
          </button>
          <button
            onClick={resetFilters}
            className="w-full flex min-w-[84px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 bg-transparent text-gray-500 text-sm font-medium leading-normal tracking-[0.015em] border border-gray-300 hover:bg-gray-100"
          >
            <span className="truncate">Reset</span>
          </button>
        </div>
      </div>
    </aside>
  )
}
