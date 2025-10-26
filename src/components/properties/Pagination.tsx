'use client'

import React, { useState } from 'react'
import { useFilters } from '@/contexts/FilterContext'
import { getProperties } from '@/lib/properties'
import { filterProperties } from '@/lib/filters'

export default function Pagination() {
  const [currentPage] = useState(1)
  const { filters } = useFilters()
  const allProperties = getProperties()
  const filteredProperties = filterProperties(allProperties, filters)
  const totalPages = Math.ceil(filteredProperties.length / 12)

  // Don't show pagination if we have 12 or fewer properties
  if (filteredProperties.length <= 12) {
    return null
  }

  return (
    <div className="flex justify-center mt-10">
      <nav className="flex items-center gap-1">
        <button
          className="flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          disabled={currentPage === 1}
        >
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <button className="h-9 w-9 rounded-lg text-sm font-medium bg-[#2563EB] text-white">
          {currentPage}
        </button>
        {currentPage < totalPages - 2 && (
          <>
            <button className="h-9 w-9 rounded-lg text-sm font-medium text-gray-900 hover:bg-gray-100">
              {currentPage + 1}
            </button>
            <button className="h-9 w-9 rounded-lg text-sm font-medium text-gray-900 hover:bg-gray-100">
              {currentPage + 2}
            </button>
            {currentPage < totalPages - 3 && <span className="text-gray-500">...</span>}
          </>
        )}
        {currentPage < totalPages - 1 && (
          <button className="h-9 w-9 rounded-lg text-sm font-medium text-gray-900 hover:bg-gray-100">
            {totalPages}
          </button>
        )}
        <button
          className="flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          disabled={currentPage === totalPages}
        >
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </nav>
    </div>
  )
}
