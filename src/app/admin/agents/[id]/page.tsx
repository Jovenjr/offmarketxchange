import React from 'react'
import Link from 'next/link'

// Mock function para obtener agente por ID
function getAgentById(id: string) {
  const agents = [
    {
      id: 'a4',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '(555) 123-4567',
      company: 'Doe Real Estate',
      licenseNumber: 'FL-99887766',
      state: 'FL',
      licenseExpiry: '2025-12-31',
      status: 'pending',
      dateSubmitted: '2023-10-26',
      lastActivity: '2023-10-26',
      properties: 0,
      rating: 0,
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
      bio: 'Experienced real estate agent with 10+ years in Florida market. Specializing in commercial and residential properties.',
      specialties: ['Commercial', 'Residential', 'Investment Properties'],
      documents: {
        license: 'https://example.com/license.jpg',
        id: 'https://example.com/id.jpg'
      },
      address: {
        street: '123 Business Ave',
        city: 'Miami',
        state: 'FL',
        zipCode: '33101'
      },
      verificationNotes: '',
      submissionDetails: {
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0...',
        timestamp: '2023-10-26T10:30:00Z'
      }
    }
  ]
  
  return agents.find(agent => agent.id === id) || null
}

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-orange-100 text-orange-800'
      case 'verified':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusStyles(status)}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

export default async function AgentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const agent = getAgentById(id)

  if (!agent) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Agent not found</h1>
        <Link href="/admin/agents" className="text-[#2563EB] hover:underline">
          Back to Agents
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link 
            href="/admin/agents"
            className="text-gray-500 hover:text-gray-700"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Agent Verification</h1>
            <p className="text-gray-600">Review and verify agent documentation</p>
          </div>
        </div>
        <StatusBadge status={agent.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Agent Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            
            <div className="flex items-start gap-6 mb-6">
              <img 
                src={agent.avatar} 
                alt={agent.name}
                className="w-24 h-24 rounded-full object-cover"
              />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{agent.name}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Email:</span>
                    <p className="text-gray-900">{agent.email}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Phone:</span>
                    <p className="text-gray-900">{agent.phone}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Company:</span>
                    <p className="text-gray-900">{agent.company}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">License:</span>
                    <p className="text-gray-900">{agent.licenseNumber}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-700 mb-2">Bio</h4>
              <p className="text-gray-900">{agent.bio}</p>
            </div>

            <div className="border-t pt-4 mt-4">
              <h4 className="font-medium text-gray-700 mb-2">Specialties</h4>
              <div className="flex flex-wrap gap-2">
                {agent.specialties.map((specialty, index) => (
                  <span 
                    key={index}
                    className="px-3 py-1 bg-[#2563EB] text-white text-sm rounded-full"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Address</h2>
            <div className="text-gray-900">
              <p>{agent.address.street}</p>
              <p>{agent.address.city}, {agent.address.state} {agent.address.zipCode}</p>
            </div>
          </div>

          {/* Documents */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Submitted Documents</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* License Document */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">Real Estate License</h3>
                <div className="aspect-video bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-gray-400">description</span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><span className="font-medium">License #:</span> {agent.licenseNumber}</p>
                  <p><span className="font-medium">State:</span> {agent.state}</p>
                  <p><span className="font-medium">Expires:</span> {agent.licenseExpiry}</p>
                </div>
                <button className="mt-3 text-[#2563EB] hover:underline text-sm">
                  View Full Document
                </button>
              </div>

              {/* ID Document */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-2">Government ID</h3>
                <div className="aspect-video bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-gray-400">badge</span>
                </div>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><span className="font-medium">Type:</span> Driver's License</p>
                  <p><span className="font-medium">State:</span> {agent.state}</p>
                  <p><span className="font-medium">Status:</span> Valid</p>
                </div>
                <button className="mt-3 text-[#2563EB] hover:underline text-sm">
                  View Full Document
                </button>
              </div>
            </div>
          </div>

          {/* Verification Notes */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Verification Notes</h2>
            <textarea
              className="w-full h-24 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              placeholder="Add verification notes here..."
              defaultValue={agent.verificationNotes}
            />
          </div>
        </div>

        {/* Right Column - Actions & Details */}
        <div className="space-y-6">
          {/* Actions */}
          {agent.status === 'pending' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
              <div className="space-y-3">
                <button className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium">
                  <span className="material-symbols-outlined mr-2">check</span>
                  Approve Agent
                </button>
                <button className="w-full bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium">
                  <span className="material-symbols-outlined mr-2">close</span>
                  Reject Agent
                </button>
                <button className="w-full bg-orange-600 text-white py-3 px-4 rounded-lg hover:bg-orange-700 transition-colors font-medium">
                  <span className="material-symbols-outlined mr-2">schedule</span>
                  Request More Info
                </button>
              </div>
            </div>
          )}

          {/* Submission Details */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Submission Details</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="font-medium text-gray-700">Submitted:</span>
                <p className="text-gray-900">{agent.dateSubmitted}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Last Activity:</span>
                <p className="text-gray-900">{agent.lastActivity}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">IP Address:</span>
                <p className="text-gray-900 font-mono">{agent.submissionDetails.ipAddress}</p>
              </div>
            </div>
          </div>

          {/* License Verification */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">License Verification</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">State Database Check</span>
                <span className="text-green-600 font-medium">✓ Valid</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">License Status</span>
                <span className="text-green-600 font-medium">✓ Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Expiration Check</span>
                <span className="text-green-600 font-medium">✓ Valid</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Sanctions Check</span>
                <span className="text-green-600 font-medium">✓ Clear</span>
              </div>
            </div>
            
            <button className="w-full mt-4 bg-[#2563EB] text-white py-2 px-4 rounded-lg hover:bg-[#2563EB]/90 transition-colors text-sm">
              Re-run Verification
            </button>
          </div>

          {/* Activity Log */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Activity Log</h2>
            <div className="space-y-3">
              <div className="border-l-2 border-[#2563EB] pl-3">
                <p className="text-sm font-medium text-gray-900">Application Submitted</p>
                <p className="text-xs text-gray-500">{agent.dateSubmitted} at 10:30 AM</p>
              </div>
              <div className="border-l-2 border-gray-300 pl-3">
                <p className="text-sm font-medium text-gray-900">Documents Uploaded</p>
                <p className="text-xs text-gray-500">{agent.dateSubmitted} at 10:32 AM</p>
              </div>
              <div className="border-l-2 border-gray-300 pl-3">
                <p className="text-sm font-medium text-gray-900">Auto-verification Started</p>
                <p className="text-xs text-gray-500">{agent.dateSubmitted} at 10:35 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
