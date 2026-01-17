'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FolderKanban, 
  CheckSquare, 
  Users, 
  Calendar,
  TrendingUp,
  BarChart3
} from 'lucide-react'

export default function DashboardPage() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Get user from localStorage
    const userData = typeof window !== 'undefined' ? localStorage.getItem('user') : null
    if (userData && userData !== 'undefined') {
      try {
        const parsedData = JSON.parse(userData)
        // Handle nested user object structure
        const userObj = parsedData.user || parsedData
        if (userObj && userObj.name && userObj.role) {
          setUser(userObj)
        }
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('user')
      }
    }
  }, [])

  const stats = [
    {
      name: 'Total Projects',
      value: '12',
      change: '+2 from last month',
      icon: FolderKanban,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Tasks',
      value: '24',
      change: '+4 from last week',
      icon: CheckSquare,
      color: 'bg-green-500',
    },
    {
      name: 'Team Members',
      value: '8',
      change: '+1 new member',
      icon: Users,
      color: 'bg-purple-500',
    },
    {
      name: 'Upcoming Deadlines',
      value: '3',
      change: 'This week',
      icon: Calendar,
      color: 'bg-orange-500',
    },
  ]

  return (
    <div className="min-h-screen bg-black p-6 space-y-6">
      <div>
        <motion.h1 
          className="text-2xl md:text-3xl font-bold text-white"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          Dashboard
        </motion.h1>
        <motion.div 
          className="mt-2 flex items-center space-x-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <p className="text-white">
            {user?.role === 'Admin' && `Welcome back Admin ${user?.name}! Here's what's happening with your projects today.`}
            {user?.role === 'Manager' && `Welcome back Manager ${user?.name}! Here's what's happening with your projects today.`}
            {user?.role === 'User' && `Welcome back ${user?.name}! Here's what's happening with your projects today.`}
          </p>
          {user && (
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
              user.role === 'Admin' ? 'bg-red-600 text-white' :
              user.role === 'Manager' ? 'bg-yellow-600 text-white' :
              'bg-blue-600 text-white'
            }`}>
              {user.role}
            </span>
          )}
        </motion.div>
      </div>

      {/* Stats Cards */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.name}
              className="bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-700 hover:shadow-xl transition-all duration-300"
              whileHover={{ y: -5 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 * index }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{stat.name}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
                </div>
                <div className="bg-red-600 p-3 rounded-lg">
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Progress Chart */}
        <motion.div 
          className="bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-700"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Project Progress</h2>
            <BarChart3 className="h-5 w-5 text-white" />
          </div>
          <div className="h-64 flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-gray-400 mx-auto" />
              <p className="mt-2 text-white">Project progress chart will appear here</p>
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          className="bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-700"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="h-8 w-8 rounded-full bg-red-600 flex items-center justify-center">
                    <div className="h-2 w-2 rounded-full bg-white"></div>
                  </div>
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-white">Project Update</p>
                  <p className="text-sm text-white">John completed the design phase</p>
                  <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Projects Overview */}
      <motion.div 
        className="bg-gray-900 rounded-2xl shadow-lg p-6 border border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Your Projects</h2>
          <FolderKanban className="h-5 w-5 text-white" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((project) => (
            <div key={project} className="border border-gray-700 bg-gray-800 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-white">Project {project}</h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-600 text-white">
                  Active
                </span>
              </div>
              <p className="mt-2 text-sm text-white">Project description goes here</p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white">Progress</span>
                  <span className="font-medium text-white">65%</span>
                </div>
                <div className="mt-1 w-full bg-gray-700 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
