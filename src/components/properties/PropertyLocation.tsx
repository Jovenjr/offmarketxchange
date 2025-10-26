import React from 'react'

interface PropertyLocationProps {
  address: string
  city: string
  state: string
  zipCode: string
}

export default function PropertyLocation({ address, city, state, zipCode }: PropertyLocationProps) {
  const locationQuery = encodeURIComponent(`${address}, ${city}, ${state} ${zipCode}`)

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Location</h3>
      <div className="aspect-video w-full rounded-lg bg-cover bg-center relative overflow-hidden">
        <img
          src={`https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=400&fit=crop`}
          alt={`Map showing the location of ${address}, ${city}, ${state} ${zipCode}`}
          className="w-full h-full object-cover"
        />
        {/* Pin overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-[#2563EB] text-white p-2 rounded-full shadow-lg">
            <span className="material-symbols-outlined text-2xl">location_on</span>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <p className="text-gray-600">
          <strong>Address:</strong> {address}, {city}, {state} {zipCode}
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${locationQuery}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#2563EB] hover:underline text-sm mt-2 inline-block"
        >
          View on Google Maps →
        </a>
      </div>
    </div>
  )
}
