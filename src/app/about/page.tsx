import React from 'react'

export default function AboutPage() {
  return (
    <div className="w-full">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Acerca de OffMarketXchange</h1>
          <p className="text-gray-500">Información sobre nuestra plataforma inmobiliaria</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900">Nuestra Plataforma</h2>
          <p className="text-gray-600 mb-6">
            OffMarketXchange es una plataforma de referencia para profesionales inmobiliarios que buscan oportunidades off-market.
            Este prototipo utiliza datos simulados para desarrollo y pruebas, con una UI moderna y responsive.
          </p>

          <h3 className="text-lg font-semibold mb-3 text-gray-900">Funcionalidades Destacadas</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[#2563EB] mt-1">check_circle</span>
              <div>
                <h4 className="font-medium text-gray-900">Listado de Propiedades</h4>
                <p className="text-sm text-gray-600">Sistema completo de propiedades desde datos JSON</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[#2563EB] mt-1">check_circle</span>
              <div>
                <h4 className="font-medium text-gray-900">Detalles de Propiedad</h4>
                <p className="text-sm text-gray-600">Información completa con imágenes y características</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[#2563EB] mt-1">check_circle</span>
              <div>
                <h4 className="font-medium text-gray-900">Filtros Avanzados</h4>
                <p className="text-sm text-gray-600">Filtrado por precio, tipo, ubicación y características</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[#2563EB] mt-1">check_circle</span>
              <div>
                <h4 className="font-medium text-gray-900">Navegación App Router</h4>
                <p className="text-sm text-gray-600">Arquitectura Next.js 15 con App Router</p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Componentes Modulares</h4>
            <p className="text-sm text-gray-600">
              La aplicación está construida con componentes reutilizables y datos dinámicos desde JSON,
              siguiendo las mejores prácticas de React y Next.js.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}


