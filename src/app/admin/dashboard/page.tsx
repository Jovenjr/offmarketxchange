import React from 'react'
import Link from 'next/link'

// Mock data para las métricas
const metrics = [
  {
    title: 'Total Active Users',
    value: '1,428',
    change: '+2.5%',
    changeType: 'positive' as const,
    icon: 'group'
  },
  {
    title: 'New User Signups (30d)',
    value: '76',
    change: '+15%',
    changeType: 'positive' as const,
    icon: 'person_add'
  },
  {
    title: 'Total Properties Listed',
    value: '3,102',
    change: '+1.2%',
    changeType: 'positive' as const,
    icon: 'apartment'
  },
  {
    title: 'Pending Moderation',
    value: '15',
    change: '+5',
    changeType: 'warning' as const,
    icon: 'pending'
  },
  {
    title: 'Agents Pending Verification',
    value: '8',
    change: '+2',
    changeType: 'warning' as const,
    icon: 'badge'
  },
  {
    title: 'Total Transactions',
    value: '459',
    change: '+8.1%',
    changeType: 'positive' as const,
    icon: 'receipt_long'
  }
]

// Mock data para agentes pendientes
const pendingAgents = [
  {
    id: 'a4',
    name: 'John Doe',
    dateSubmitted: '2023-10-26',
    status: 'Pending'
  },
  {
    id: 'a5',
    name: 'Jane Smith',
    dateSubmitted: '2023-10-25',
    status: 'Pending'
  },
  {
    id: 'a6',
    name: 'Robert Johnson',
    dateSubmitted: '2023-10-24',
    status: 'Pending'
  }
]

// Mock data para propiedades para revisar
const pendingProperties = [
  {
    id: 'p7',
    address: '123 Main St, Anytown',
    agent: 'Emily White',
    status: 'Pending'
  },
  {
    id: 'p8',
    address: '456 Oak Ave, Sometown',
    agent: 'Michael Brown',
    status: 'Pending'
  },
  {
    id: 'p9',
    address: '789 Pine Ln, Yourcity',
    agent: 'Sarah Green',
    status: 'Approved'
  }
]

function MetricCard({ title, value, change, changeType, icon }: typeof metrics[0]) {
  const changeColor = changeType === 'positive' ? 'text-green-600' : 
                     changeType === 'warning' ? 'text-orange-600' : 'text-red-600'
  
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <span className="material-symbols-outlined text-gray-400 text-2xl">{icon}</span>
      </div>
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold text-gray-900">{value}</span>
          <span className={`text-sm font-medium ${changeColor} flex items-center`}>
            <span className="material-symbols-outlined text-sm mr-1">
              {changeType === 'positive' ? 'trending_up' : 'trending_up'}
            </span>
            {change}
          </span>
        </div>
      </div>
    </div>
  )
}

function QuickActionButton({ 
  href, 
  icon, 
  label, 
  variant = 'default' 
}: { 
  href: string
  icon: string
  label: string
  variant?: 'default' | 'primary'
}) {
  const baseClasses = "flex items-center gap-2 px-4 py-3 rounded-lg font-medium transition-colors"
  const variantClasses = variant === 'primary' 
    ? "bg-[#2563EB] text-white hover:bg-[#2563EB]/90"
    : "bg-gray-100 text-gray-700 hover:bg-gray-200"

  return (
    <Link href={href} className={`${baseClasses} ${variantClasses}`}>
      <span className="material-symbols-outlined text-lg">{icon}</span>
      {label}
    </Link>
  )
}

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-orange-100 text-orange-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyles(status)}`}>
      {status}
    </span>
  )
}

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickActionButton
            href="/admin/users"
            icon="group"
            label="Manage Users"
          />
          <QuickActionButton
            href="/admin/properties"
            icon="apartment"
            label="Review Properties"
          />
          <QuickActionButton
            href="/admin/agents"
            icon="badge"
            label="Verify Agents"
          />
          <QuickActionButton
            href="/admin/properties/new"
            icon="add"
            label="Add New Listing"
            variant="primary"
          />
        </div>
      </div>

      {/* Tables Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Agent Verifications */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Pending Agent Verifications</h3>
              <Link href="/admin/agents" className="text-[#2563EB] hover:underline text-sm font-medium">
                View All
              </Link>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Agent Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Submitted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pendingAgents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{agent.dateSubmitted}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={agent.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        href={`/admin/agents/${agent.id}`}
                        className="text-[#2563EB] hover:underline text-sm font-medium"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Properties for Review */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Properties for Review</h3>
              <Link href="/admin/properties" className="text-[#2563EB] hover:underline text-sm font-medium">
                View All
              </Link>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Agent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pendingProperties.map((property) => (
                  <tr key={property.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{property.address}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{property.agent}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={property.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link
                        href={`/admin/properties/${property.id}`}
                        className="text-[#2563EB] hover:underline text-sm font-medium"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
