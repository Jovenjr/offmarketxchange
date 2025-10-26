import React from 'react'
import Link from 'next/link'

// Mock data para usuarios
const users = [
  {
    id: 'u1',
    name: 'Emily Johnson',
    email: 'emily.johnson@example.com',
    role: 'buyer',
    status: 'active',
    joinDate: '2023-10-15',
    lastActive: '2023-10-26',
    properties: 5,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400'
  },
  {
    id: 'u2',
    name: 'David Wilson',
    email: 'david.wilson@example.com',
    role: 'buyer',
    status: 'active',
    joinDate: '2023-10-12',
    lastActive: '2023-10-25',
    properties: 3,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
  },
  {
    id: 'u3',
    name: 'Sarah Chen',
    email: 'sarah.chen@example.com',
    role: 'investor',
    status: 'active',
    joinDate: '2023-10-10',
    lastActive: '2023-10-26',
    properties: 12,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400'
  },
  {
    id: 'u4',
    name: 'Michael Rodriguez',
    email: 'michael.rodriguez@example.com',
    role: 'buyer',
    status: 'inactive',
    joinDate: '2023-09-28',
    lastActive: '2023-10-20',
    properties: 1,
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400'
  },
  {
    id: 'u5',
    name: 'Lisa Thompson',
    email: 'lisa.thompson@example.com',
    role: 'investor',
    status: 'active',
    joinDate: '2023-09-25',
    lastActive: '2023-10-24',
    properties: 8,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400'
  }
]

function StatusBadge({ status }: { status: string }) {
  const getStatusStyles = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'suspended':
        return 'bg-red-100 text-red-800'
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

function RoleBadge({ role }: { role: string }) {
  const getRoleStyles = (role: string) => {
    switch (role.toLowerCase()) {
      case 'buyer':
        return 'bg-blue-100 text-blue-800'
      case 'investor':
        return 'bg-purple-100 text-purple-800'
      case 'agent':
        return 'bg-orange-100 text-orange-800'
      case 'admin':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleStyles(role)}`}>
      {role.charAt(0).toUpperCase() + role.slice(1)}
    </span>
  )
}

export default function UsersPage() {
  const activeCount = users.filter(user => user.status === 'active').length
  const inactiveCount = users.filter(user => user.status === 'inactive').length
  const buyersCount = users.filter(user => user.role === 'buyer').length
  const investorsCount = users.filter(user => user.role === 'investor').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users Management</h1>
          <p className="text-gray-600 mt-1">Manage platform users and their access</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-[#2563EB] text-white px-4 py-2 rounded-lg hover:bg-[#2563EB]/90 transition-colors">
            Add User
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
              <span className="material-symbols-outlined text-2xl text-[#2563EB]">group</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-green-600">check_circle</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">{activeCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-blue-600">shopping_cart</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Buyers</p>
              <p className="text-2xl font-bold text-gray-900">{buyersCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <span className="material-symbols-outlined text-2xl text-purple-600">trending_up</span>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Investors</p>
              <p className="text-2xl font-bold text-gray-900">{investorsCount}</p>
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Role:</label>
            <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option value="">All Roles</option>
              <option value="buyer">Buyer</option>
              <option value="investor">Investor</option>
              <option value="agent">Agent</option>
            </select>
          </div>

          <div className="flex-1">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">search</span>
              <input
                type="text"
                placeholder="Search users..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Properties
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Join Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Active
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img 
                        src={user.avatar} 
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={user.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.properties}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{user.joinDate}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">{user.lastActive}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="text-[#2563EB] hover:underline"
                      >
                        View
                      </Link>
                      <span className="text-gray-300">|</span>
                      <button className="text-gray-600 hover:underline">
                        Edit
                      </button>
                      {user.status === 'active' ? (
                        <>
                          <span className="text-gray-300">|</span>
                          <button className="text-red-600 hover:underline">
                            Suspend
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-gray-300">|</span>
                          <button className="text-green-600 hover:underline">
                            Activate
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
            Showing <span className="font-medium">1</span> to <span className="font-medium">{users.length}</span> of{' '}
            <span className="font-medium">{users.length}</span> results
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
