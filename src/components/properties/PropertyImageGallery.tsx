'use client'

import React, { useState } from 'react'

interface PropertyImageGalleryProps {
  images: string[]
  title: string
}

export default function PropertyImageGallery({ images, title }: PropertyImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(0)

  // Si no hay imágenes, usar una imagen por defecto o placeholder
  const displayImages = images.length > 0 ? images : [
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop',
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=400&h=300&fit=crop'
  ]

  const mainImage = displayImages[selectedImage]
  const thumbnails = displayImages.slice(1, 6) // Mostrar 5 miniaturas

  return (
    <div className="flex flex-col gap-4">
      {/* Imagen principal */}
      <div className="w-full aspect-video rounded-xl bg-center bg-no-repeat bg-cover shadow-sm" style={{ backgroundImage: `url(${mainImage})` }}></div>

      {/* Miniaturas */}
      <div className="grid grid-cols-5 gap-4">
        {thumbnails.map((image, index) => (
          <div
            key={index}
            className={`w-full bg-center bg-no-repeat bg-cover aspect-square rounded-lg cursor-pointer transition-all duration-200 ${
              selectedImage === index + 1
                ? 'ring-2 ring-[#2563EB] opacity-100'
                : 'opacity-60 hover:opacity-80'
            }`}
            style={{ backgroundImage: `url(${image})` }}
            onClick={() => setSelectedImage(index + 1)}
          ></div>
        ))}

        {/* +12 más (si hay más imágenes) */}
        {displayImages.length > 6 && (
          <div
            className="w-full bg-center bg-no-repeat bg-cover aspect-square rounded-lg cursor-pointer opacity-60 hover:opacity-80 flex items-center justify-center bg-gray-100 text-gray-900 font-bold text-lg"
            style={{ backgroundImage: `url(${displayImages[6]})` }}
          >
            +{displayImages.length - 6}
          </div>
        )}
      </div>
    </div>
  )
}
