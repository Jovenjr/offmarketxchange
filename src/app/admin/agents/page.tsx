import React from 'react'
import Link from 'next/link'

// Mock data para agentes
const agents = [
  {
    id: 'a1',
    name: 'Alexandria Thompson',
    email: 'alexandria@apexrealty.com',
    company: 'Apex Realty',
    licenseNumber: 'CA-12345678',
    state: 'CA',
    status: 'verified',
    dateSubmitted: '2023-10-20',
    lastActivity: '2023-10-26',
    properties: 12,
    rating: 4.8,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'
  },
  {
    id: 'a2',
    name: 'Michael Brown',
    email: 'mbrown@urbanrealty.com',
    company: 'Urban Realty Group',
    licenseNumber: 'NY-87654321',
    state: 'NY',
    status: 'verified',
    dateSubmitted: '2023-10-19',
    lastActivity: '2023-10-25',
    properties: 8,
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
  },
  {
    id: 'a3',
    name: 'Sarah Green',
    email: 'sgreen@commercialpartners.com',
    company: 'Commercial Partners',
    licenseNumber: 'TX-11223344',
    state: 'TX',
    status: 'verified',
    dateSubmitted: '2023-10-18',
    lastActivity: '2023-10-24',
    properties: 15,
    rating: 4.7,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400'
  },
  {
    id: 'a4',
    name: 'John Doe',
    email: 'john.doe@example.com',
    company: 'Doe Real Estate',
    licenseNumber: 'FL-99887766',
    state: 'FL',
    status: 'pending',
    dateSubmitted: '2023-10-26',
    lastActivity: '2023-10-26',
    properties: 0,
    rating: 0,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400'
  },
  {
    id: 'a5',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    company: 'Smith Properties',
    licenseNumber: 'AZ-55443322',
    state: 'AZ',
    status: 'pending',
    dateSubmitted: '2023-10-25',
    lastActivity: '2023-10-25',
    properties: 0,
    rating: 0,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400'
  },
  {
    id: 'a6',
    name: 'Robert Johnson',
    email: 'robert.johnson@example.com',
    company: 'Johnson Realty',
    licenseNumber: 'WA-66778899',
    state: 'WA',
    status: 'pending',
    dateSubmitted: '2023-10-24',
    lastActivity: '2023-10-24',
    properties: 0,
    rating: 0,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400'
  }
]

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-orange-100 text-orange-800'
      case 'verified':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      case 'suspended':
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

export default function AgentsPage() {
  const pendingCount = agents.filter(agent => agent.status === 'pending').length
  const verifiedCount = agents.filter(agent => agent.status === 'verified').length
  const totalCount = agents.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agents Management</h1>
          <p className="text-gray-600 mt-1">Manage agent verifications and licenses</p>
        </div>
        <button className="bg-[#2563EB] text-white px-4 py-2 rounded-lg hover:bg-[#2563EB]/90 transition-colors">
          Export Report
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-[#2563EB]">group</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Agents</p>
              <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-green-600">verified</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Verified</p>
              <p className="text-2xl font-bold text-gray-900">{verifiedCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-orange-600">pending</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending</p>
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
              <p className="text-2xl font-bold text-gray-900">0</p>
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
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">State:</label>
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All States</option>
              <option value="CA">California</option>
              <option value="NY">New York</option>
              <option value="TX">Texas</option>
              <option value="FL">Florida</option>
            </select>
          </div>

          <div className="flex-1">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">search</span>
              <input
                type="text"
                placeholder="Search agents..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Agents Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Agent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  License
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Properties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rating
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {agents.map((agent) => (
                <tr key={agent.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img 
                        src={agent.avatar} 
                        alt={agent.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                        <div className="text-sm text-gray-500">{agent.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.company}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.licenseNumber}</div>
                    <div className="text-sm text-gray-500">{agent.state}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={agent.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{agent.properties}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {agent.rating > 0 ? (
                        <>
                          <span className="material-symbols-outlined text-yellow-500 text-sm mr-1">star</span>
                          <span className="text-sm text-gray-900">{agent.rating}</span>
                        </>
                      ) : (
                        <span className="text-sm text-gray-500">No rating</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{agent.lastActivity}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/agents/${agent.id}`}
                        className="text-[#2563EB] hover:underline"
                      >
                        View
                      </Link>
                      {agent.status === 'pending' && (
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
            Showing <span className="font-medium">1</span> to <span className="font-medium">{agents.length}</span> of{' '}
            <span className="font-medium">{agents.length}</span> results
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
