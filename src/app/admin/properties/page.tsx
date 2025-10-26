import React from 'react'
import Link from 'next/link'

// Mock data para propiedades en el admin
const properties = [
  {
    id: '1',
    title: '123 Market Street',
    address: '123 Market Street, San Francisco, CA',
    agent: 'Alexandria Thompson',
    agentId: 'a1',
    price: 1250000,
    type: 'commercial',
    status: 'approved',
    dateSubmitted: '2023-10-20',
    lastModified: '2023-10-21',
    views: 145,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB8Xh9HKw8jWCLuOUw1RaRdUyG3EUShH3rw1pUCyO2DY75WmtEx4bcHrRxORr1Zi9fW63Acu-SC7OjlVa6v7mbFmwOr-T2Gm97xZMdHqz5M1Fbkwx7Yzpi6WCnvTLvkETURTm45_UZt6KnjkiMCLpptDR18gxxG5qA2ARXkzfeeOYLzCwRjF75VI6fcE52nVASW5cOiJ9Mw7wb28_BcMyj0UgQPf-2vtk1wgG4q9h-r4wDuI7rTLSl5jywKZFMBQUm_oZ6KZcKj48c'
  },
  {
    id: '2',
    title: '456 Oak Avenue',
    address: '456 Oak Avenue, Palo Alto, CA',
    agent: 'Michael Brown',
    agentId: 'a2',
    price: 2800000,
    type: 'residential',
    status: 'approved',
    dateSubmitted: '2023-10-19',
    lastModified: '2023-10-20',
    views: 89,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCb_P53TRcSqYj0TKmf00DkVSLO_zGeGp4DOu2wk_6aGiJkikJAhVJ1O5yQ0_XZjP1O8R6-vA25wKd10iZNB5iQPojWoPY_LDIs9APJhpvKjO7pRfdjPsoyh8uZ4aL2mB6iUyZcV_ZvFvYWGHaAScGXd3z6PTMmOh37JuIL1FOKmMazJ4tFkWaiPpBsv3nTr6I7nlWToqQxdnOBIzna48CoTZQXVOX3M2Zw0g0Nm6voaLLwLF_QHS8DchxwcLfMxA7OZDb5rJOKNYw'
  },
  {
    id: 'p7',
    title: '123 Main St',
    address: '123 Main St, Anytown, FL',
    agent: 'Emily White',
    agentId: 'a4',
    price: 1850000,
    type: 'commercial',
    status: 'pending',
    dateSubmitted: '2023-10-26',
    lastModified: '2023-10-26',
    views: 12,
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400'
  },
  {
    id: 'p8',
    title: '456 Oak Ave',
    address: '456 Oak Ave, Sometown, TX',
    agent: 'Michael Brown',
    agentId: 'a2',
    price: 995000,
    type: 'retail',
    status: 'pending',
    dateSubmitted: '2023-10-25',
    lastModified: '2023-10-25',
    views: 8,
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'
  },
  {
    id: 'p9',
    title: '789 Pine Ln',
    address: '789 Pine Ln, Yourcity, WA',
    agent: 'Sarah Green',
    agentId: 'a3',
    price: 3200000,
    type: 'industrial',
    status: 'approved',
    dateSubmitted: '2023-10-24',
    lastModified: '2023-10-24',
    views: 67,
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=400'
  },
  {
    id: 'p10',
    title: '321 Business Blvd',
    address: '321 Business Blvd, Commerce City, CO',
    agent: 'Robert Johnson',
    agentId: 'a6',
    price: 4500000,
    type: 'office',
    status: 'rejected',
    dateSubmitted: '2023-10-23',
    lastModified: '2023-10-23',
    views: 3,
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=400'
  }
]

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-orange-100 text-orange-800'
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusStyles(status)}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

function TypeBadge({ type }: { type: string }) {
  const getTypeStyles = (type: string) => {
    switch (type.toLowerCase()) {
      case 'commercial':
        return 'bg-blue-100 text-blue-800'
      case 'residential':
        return 'bg-green-100 text-green-800'
      case 'industrial':
        return 'bg-gray-100 text-gray-800'
      case 'retail':
        return 'bg-purple-100 text-purple-800'
      case 'office':
        return 'bg-indigo-100 text-indigo-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeStyles(type)}`}>
      {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  )
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount)
}

export default function PropertiesPage() {
  const pendingCount = properties.filter(prop => prop.status === 'pending').length
  const approvedCount = properties.filter(prop => prop.status === 'approved').length
  const rejectedCount = properties.filter(prop => prop.status === 'rejected').length
  const totalCount = properties.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties Management</h1>
          <p className="text-gray-600 mt-1">Review and moderate property listings</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-[#2563EB] text-white px-4 py-2 rounded-lg hover:bg-[#2563EB]/90 transition-colors">
            Add Property
          </button>
          <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            Export Data
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-[#2563EB]">apartment</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Properties</p>
              <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-green-600">check_circle</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-900">{approvedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-orange-600">pending</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending Review</p>
              <p className="text-2xl font-bold text-gray-900">{pendingCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-red-600">cancel</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">{rejectedCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Status:</label>
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Type:</label>
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All Types</option>
              <option value="commercial">Commercial</option>
              <option value="residential">Residential</option>
              <option value="industrial">Industrial</option>
              <option value="retail">Retail</option>
              <option value="office">Office</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Agent:</label>
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All Agents</option>
              <option value="a1">Alexandria Thompson</option>
              <option value="a2">Michael Brown</option>
              <option value="a3">Sarah Green</option>
            </select>
          </div>

          <div className="flex-1">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">search</span>
              <input
                type="text"
                placeholder="Search properties..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Properties Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Property
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Views
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date Submitted
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {properties.map((property) => (
                <tr key={property.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img 
                        src={property.image} 
                        alt={property.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{property.title}</div>
                        <div className="text-sm text-gray-500">{property.address}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link 
                      href={`/admin/agents/${property.agentId}`}
                      className="text-sm text-[#2563EB] hover:underline"
                    >
                      {property.agent}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{formatPrice(property.price)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <TypeBadge type={property.type} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={property.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{property.views}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{property.dateSubmitted}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/properties/${property.id}`}
                        target="_blank"
                        className="text-[#2563EB] hover:underline"
                      >
                        View
                      </Link>
                      <span className="text-gray-300">|</span>
                      <Link
                        href={`/admin/properties/${property.id}`}
                        className="text-gray-600 hover:underline"
                      >
                        Review
                      </Link>
                      {property.status === 'pending' && (
                        <>
                          <span className="text-gray-300">|</span>
                          <button className="text-green-600 hover:underline">
                            Approve
                          </button>
                          <span className="text-gray-300">|</span>
                          <button className="text-red-600 hover:underline">
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="bg-white px-4 py-3 border border-gray-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{properties.length}</span> of{' '}
            <span className="font-medium">{properties.length}</span> results
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
              Previous
            </button>
            <button className="px-3 py-2 text-sm font-medium text-white bg-[#2563EB] border border-transparent rounded-md">
              1
            </button>
            <button className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
