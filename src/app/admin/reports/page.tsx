import React from 'react'

export default function ReportsPage() {
  // Mock data para reportes
  const monthlyData = [
    { month: 'Jan', users: 120, properties: 45, tours: 89, revenue: 12500 },
    { month: 'Feb', users: 145, properties: 52, tours: 103, revenue: 15200 },
    { month: 'Mar', users: 178, properties: 61, tours: 124, revenue: 18900 },
    { month: 'Apr', users: 210, properties: 78, tours: 156, revenue: 22100 },
    { month: 'May', users: 245, properties: 89, tours: 189, revenue: 26800 },
    { month: 'Jun', users: 289, properties: 102, tours: 234, revenue: 31200 }
  ]

  const topAgents = [
    { name: 'Alexandria Thompson', tours: 45, revenue: 8900, rating: 4.8 },
    { name: 'Michael Brown', tours: 38, revenue: 7200, rating: 4.9 },
    { name: 'Sarah Green', tours: 32, revenue: 6100, rating: 4.7 },
    { name: 'David Wilson', tours: 28, revenue: 5400, rating: 4.6 },
    { name: 'Emily Johnson', tours: 24, revenue: 4800, rating: 4.5 }
  ]

  const performanceMetrics = [
    { 
      title: 'Total Revenue', 
      value: '$156,700', 
      change: '+12.5%', 
      changeType: 'positive' as const,
      icon: 'attach_money'
    },
    { 
      title: 'Active Tours', 
      value: '1,234', 
      change: '+8.2%', 
      changeType: 'positive' as const,
      icon: 'tour'
    },
    { 
      title: 'Conversion Rate', 
      value: '24.8%', 
      change: '+3.1%', 
      changeType: 'positive' as const,
      icon: 'trending_up'
    },
    { 
      title: 'Avg Response Time', 
      value: '2.4 min', 
      change: '-0.8 min', 
      changeType: 'positive' as const,
      icon: 'schedule'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
        <p className="text-gray-600 mt-1">Platform performance insights and metrics</p>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {performanceMetrics.map((metric, index) => (
          <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <span className={`material-symbols-outlined text-2xl text-[#2563EB]`}>
                {metric.icon}
              </span>
              <span className={`text-sm font-medium ${metric.changeType === 'positive' ? 'text-green-600' : 'text-red-600'} flex items-center`}>
                <span className="material-symbols-outlined text-sm mr-1">
                  {metric.changeType === 'positive' ? 'trending_up' : 'trending_down'}
                </span>
                {metric.change}
              </span>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
              <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Growth Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Growth</h2>
          <div className="space-y-4">
            {monthlyData.slice(-3).map((data, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 bg-[#2563EB] rounded-full"></div>
                  <span className="text-sm font-medium text-gray-900">{data.month}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">{data.users} users</div>
                  <div className="text-xs text-gray-500">{data.properties} properties</div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Simple Bar Chart Visualization */}
          <div className="mt-6 flex items-end gap-2 h-32">
            {monthlyData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-[#2563EB] rounded-t"
                  style={{ 
                    height: `${(data.users / Math.max(...monthlyData.map(d => d.users))) * 100}%`,
                    minHeight: '10px'
                  }}
                ></div>
                <span className="text-xs text-gray-500 mt-2">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend</h2>
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-2xl font-bold text-gray-900">$156,700</div>
              <div className="text-sm text-gray-600">Total Revenue (6 months)</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold text-green-600">+12.5%</div>
              <div className="text-sm text-gray-600">vs last period</div>
            </div>
          </div>
          
          {/* Revenue Bar Chart */}
          <div className="flex items-end gap-2 h-32">
            {monthlyData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-green-500 rounded-t"
                  style={{ 
                    height: `${(data.revenue / Math.max(...monthlyData.map(d => d.revenue))) * 100}%`,
                    minHeight: '10px'
                  }}
                ></div>
                <span className="text-xs text-gray-500 mt-2">{data.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Agents */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Performing Agents</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {topAgents.map((agent, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                      <div className="text-xs text-gray-500">{agent.tours} tours completed</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-900">${agent.revenue.toLocaleString()}</div>
                    <div className="flex items-center text-xs text-gray-500">
                      <span className="material-symbols-outlined text-yellow-500 text-sm mr-1">star</span>
                      {agent.rating}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Property Categories */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Property Categories</h2>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm text-gray-900">Commercial</span>
                </div>
                <div className="text-sm font-medium text-gray-900">45%</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded"></div>
                  <span className="text-sm text-gray-900">Residential</span>
                </div>
                <div className="text-sm font-medium text-gray-900">32%</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-purple-500 rounded"></div>
                  <span className="text-sm text-gray-900">Industrial</span>
                </div>
                <div className="text-sm font-medium text-gray-900">15%</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-orange-500 rounded"></div>
                  <span className="text-sm text-gray-900">Retail</span>
                </div>
                <div className="text-sm font-medium text-gray-900">8%</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Export Reports</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="material-symbols-outlined text-green-600">description</span>
            <div className="text-left">
              <div className="text-sm font-medium text-gray-900">User Activity Report</div>
              <div className="text-xs text-gray-500">CSV format</div>
            </div>
          </button>
          
          <button className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="material-symbols-outlined text-blue-600">analytics</span>
            <div className="text-left">
              <div className="text-sm font-medium text-gray-900">Financial Report</div>
              <div className="text-xs text-gray-500">PDF format</div>
            </div>
          </button>
          
          <button className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="material-symbols-outlined text-purple-600">apartment</span>
            <div className="text-left">
              <div className="text-sm font-medium text-gray-900">Property Performance</div>
              <div className="text-xs text-gray-500">Excel format</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
