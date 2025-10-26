import React from 'react'
import Link from 'next/link'
import { getAgentById, getPropertiesByAgentId } from '@/lib/properties'
import { PropertyCard } from '@/components/properties'

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

export default async function AgentProfile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const agent = getAgentById(id)
  const agentProperties = getPropertiesByAgentId(id)

  if (!agent) {
    return (
      <div className="w-full">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Link href="/properties" className="text-gray-500 hover:text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined">arrow_back</span>
              Volver al listado de propiedades
            </Link>
          </div>
          <div className="text-center py-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Agente no encontrado</h1>
            <Link href="/properties" className="text-[#2563EB] hover:underline">
              Volver al listado de propiedades
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="flex flex-col w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-4">
          {/* Left Column: Agent Info */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 flex flex-col gap-6 bg-white p-6 rounded-xl shadow-sm">
              <div className="flex flex-col items-center text-center gap-4">
                <div className="relative">
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-[#2563EB]"
                  />
                  <span className="material-symbols-outlined text-[#10B981] absolute bottom-0 right-0 bg-white rounded-full p-1 text-3xl shadow-md">verified</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h1 className="text-3xl font-black leading-tight tracking-[-0.033em] text-gray-900">
                    {agent.name}
                  </h1>
                  <p className="text-gray-600 text-base font-normal leading-normal">{agent.title}</p>
                  <p className="text-[#2563EB] text-lg font-semibold">{agent.company}</p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-yellow-500 !text-xl">star</span>
                  <span className="text-gray-900 font-medium">{agent.rating}</span>
                  <span className="text-gray-500">({agent.reviewCount} reseñas)</span>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-gray-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900">Contacto</h3>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="material-symbols-outlined text-lg text-[#2563EB]">email</span>
                  <a href={`mailto:${agent.email}`} className="hover:underline">{agent.email}</a>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="material-symbols-outlined text-lg text-[#2563EB]">phone</span>
                  <a href={`tel:${agent.phone}`} className="hover:underline">{agent.phone}</a>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-gray-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900">Acerca de mí</h3>
                <p className="text-gray-600 text-base leading-relaxed">{agent.bio}</p>
              </div>

              <div className="flex flex-col gap-3 border-t border-gray-200 pt-6">
                <h3 className="text-lg font-bold text-gray-900">Especialidades</h3>
                <div className="flex flex-wrap gap-2">
                  {agent.specialties.map((specialty, index) => (
                    <span key={index} className="bg-[#E0F2FE] text-[#2563EB] text-xs font-medium px-2.5 py-1 rounded-full">
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Agent's Properties */}
          <div className="lg:col-span-2">
            <div className="flex flex-col gap-8">
              <div className="p-6 bg-white rounded-xl shadow-sm">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Propiedades de {agent.name}</h3>
                <p className="text-gray-600 mb-6">
                  Actualmente gestiona **{agentProperties.length} propiedades** en nuestra plataforma.
                </p>
                {agentProperties.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {agentProperties.map((property) => (
                      <PropertyCard key={property.id} property={property} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-gray-500 mb-4">
                      <span className="material-symbols-outlined text-4xl">home_work</span>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No hay propiedades listadas</h3>
                    <p className="text-gray-500">Este agente aún no ha listado propiedades en OffMarketXchange.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}