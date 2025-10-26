'use client'

import React, { useState } from 'react'

type ViewMode = 'grid' | 'map'

export default function ViewToggle() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  return (
    <div className="flex h-10 items-center justify-center rounded-lg bg-white border border-gray-200 p-1">
      <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-3 has-[:checked]:bg-[#2563EB] has-[:checked]:shadow-sm has-[:checked]:text-white text-gray-900 has-[:checked]:text-white text-sm font-medium leading-normal gap-2">
        <span className="material-symbols-outlined text-base">grid_view</span>
        <span className="truncate">Grid view</span>
        <input
          checked={viewMode === 'grid'}
          onChange={() => setViewMode('grid')}
          className="sr-only"
          name="view-toggle"
          type="radio"
        />
      </label>
      <label className="flex cursor-pointer h-full grow items-center justify-center overflow-hidden rounded-lg px-3 has-[:checked]:bg-[#2563EB] has-[:checked]:shadow-sm has-[:checked]:text-white text-gray-900 has-[:checked]:text-white text-sm font-medium leading-normal gap-2">
        <span className="material-symbols-outlined text-base">map</span>
        <span className="truncate">Map view</span>
        <input
          checked={viewMode === 'map'}
          onChange={() => setViewMode('map')}
          className="sr-only"
          name="view-toggle"
          type="radio"
        />
      </label>
    </div>
  )
}
