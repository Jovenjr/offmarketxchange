import React from 'react'

interface PropertyFeaturesProps {
  features?: string[]
}

const FEATURE_ICONS: { [key: string]: string } = {
  'Central HVAC': 'hvac',
  'On-site Parking': 'local_parking',
  'Elevator Access': 'elevator',
  '24/7 Security': 'security',
  'Fiber Optic Internet': 'fiber_smart_record',
  'Conference Rooms': 'meeting_room',
  'Full Kitchenette': 'kitchen',
  'Private Balcony': 'balcony',
  'High-Visibility Frontage': 'storefront',
  'Pool': 'pool',
  'Gym': 'fitness_center',
  'Security': 'security',
  'Ocean View': 'waves',
  'Prime Location': 'location_on',
  'High Traffic': 'directions_car',
  'Modern Design': 'architecture',
  'Loading Docks': 'local_shipping',
  'High Ceilings': 'height',
  'Office Space': 'business',
  'Secure Parking': 'local_parking'
}

export default function PropertyFeatures({ features = [] }: PropertyFeaturesProps) {
  // Si no hay features específicas, usar un set por defecto
  const displayFeatures = features.length > 0 ? features : [
    'Central HVAC',
    'On-site Parking',
    'Elevator Access',
    '24/7 Security',
    'Fiber Optic Internet',
    'Conference Rooms',
    'Full Kitchenette',
    'Private Balcony',
    'High-Visibility Frontage'
  ]

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 mb-4">Features & Amenities</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {displayFeatures.map((feature, index) => {
          const iconName = FEATURE_ICONS[feature] || 'check_circle'
          return (
            <div key={index} className="flex items-center gap-2 text-gray-900">
              <span className="material-symbols-outlined text-[#2563EB]">{iconName}</span>
              <span>{feature}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
