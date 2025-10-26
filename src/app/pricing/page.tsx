import React from 'react'
import Link from 'next/link'

export default function PricingPage() {
  return (
    <div className="w-full">
      <div className="flex flex-col w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

          {/* Hero Section */}
          <div className="text-center py-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Planes y Precios
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Encuentra el plan perfecto para tus necesidades de bienes raíces comerciales. 
              Acceso exclusivo a propiedades off-market y herramientas profesionales.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Basic Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Básico</h3>
                <p className="text-gray-600">Para compradores individuales</p>
              </div>
              
              <div className="text-center mb-6">
                <span className="text-4xl font-bold text-gray-900">Gratis</span>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Acceso a propiedades públicas</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Búsqueda básica</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Mapas interactivos</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Contacto con agentes</span>
                </li>
              </ul>

              <button className="w-full py-3 px-6 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                Comenzar Gratis
              </button>
            </div>

            {/* Professional Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border-2 border-[#2563EB] relative">
              {/* Popular Badge */}
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-[#2563EB] text-white px-4 py-1 rounded-full text-sm font-medium">
                  Más Popular
                </span>
              </div>

              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Profesional</h3>
                <p className="text-gray-600">Para agentes e inversores</p>
              </div>
              
              <div className="text-center mb-6">
                <span className="text-4xl font-bold text-gray-900">$49.99</span>
                <span className="text-gray-600">/mes</span>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Todo del plan Básico</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Propiedades off-market</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Tours inmediatos</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Análisis de mercado</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Soporte prioritario</span>
                </li>
              </ul>

              <button className="w-full py-3 px-6 bg-[#2563EB] text-white rounded-lg hover:bg-[#2563EB]/90 transition-colors font-medium">
                Empezar Prueba Gratis
              </button>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Empresarial</h3>
                <p className="text-gray-600">Para equipos y empresas</p>
              </div>
              
              <div className="text-center mb-6">
                <span className="text-4xl font-bold text-gray-900">$199</span>
                <span className="text-gray-600">/mes</span>
              </div>

              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Todo del plan Profesional</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Múltiples usuarios</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">API access</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Reportes personalizados</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[#10B981]">check</span>
                  <span className="text-gray-600">Soporte dedicado</span>
                </li>
              </ul>

              <button className="w-full py-3 px-6 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors font-medium">
                Contactar Ventas
              </button>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="bg-gray-50 rounded-xl p-8 mb-16">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
              Preguntas Frecuentes
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¿Qué son las propiedades off-market?
                </h3>
                <p className="text-gray-600">
                  Son propiedades que no están disponibles públicamente en MLS. Nuestros agentes tienen acceso exclusivo a estas oportunidades de inversión.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¿Cómo funcionan los tours inmediatos?
                </h3>
                <p className="text-gray-600">
                  Solicita un tour y nuestros agentes verificados cerca de la propiedad pueden mostrártela en cuestión de minutos.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¿Puedo cancelar mi suscripción?
                </h3>
                <p className="text-gray-600">
                  Sí, puedes cancelar tu suscripción en cualquier momento desde tu panel de control. No hay compromisos a largo plazo.
                </p>
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  ¿Hay descuentos para equipos?
                </h3>
                <p className="text-gray-600">
                  Ofrecemos descuentos para equipos de 5+ usuarios. Contacta a nuestro equipo de ventas para obtener una cotización personalizada.
                </p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center py-12 bg-[#2563EB] rounded-xl text-white">
            <h2 className="text-3xl font-bold mb-4">
              ¿Listo para comenzar?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Únete a miles de profesionales que confían en OffMarketXchange
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-8 py-3 bg-white text-[#2563EB] rounded-lg hover:bg-gray-100 transition-colors font-medium">
                Comenzar Prueba Gratis
              </button>
              <Link 
                href="/properties" 
                className="px-8 py-3 border border-white text-white rounded-lg hover:bg-white hover:text-[#2563EB] transition-colors font-medium"
              >
                Ver Propiedades
              </Link>
            </div>
          </div>
      </div>
    </div>
  )
}
