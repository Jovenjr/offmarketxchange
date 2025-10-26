import React from 'react'
import Link from 'next/link'

interface PropertyBreadcrumbsProps {
  propertyTitle: string
}

export default function PropertyBreadcrumbs({ propertyTitle }: PropertyBreadcrumbsProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      <Link className="text-gray-500 text-sm font-medium leading-normal hover:text-[#2563EB] transition-colors" href="/">
        Home
      </Link>
      <span className="text-gray-500 text-sm font-medium leading-normal">/</span>
      <Link className="text-gray-500 text-sm font-medium leading-normal hover:text-[#2563EB] transition-colors" href="/properties">
        Listings
      </Link>
      <span className="text-gray-500 text-sm font-medium leading-normal">/</span>
      <span className="text-gray-900 text-sm font-medium leading-normal">{propertyTitle}</span>
    </div>
  )
}
