'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  X
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function DashboardLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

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

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
    router.push('/login')
  }

  const getNavItems = (userRole) => {
    const allItems = [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['Admin', 'Manager', 'User'] },
      { name: 'Projects', href: '/dashboard/projects', icon: FolderKanban, roles: ['Admin', 'Manager', 'User'] },
      { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare, roles: ['Admin', 'Manager', 'User'] },
      { name: 'Team', href: '/dashboard/team', icon: Users, roles: ['Admin', 'Manager'] },
      { name: 'Users', href: '/dashboard/users', icon: Users, roles: ['Admin'] },
      { name: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['Admin'] },
    ]
    
    if (!userRole) {
      return allItems.slice(0, 3) // Return basic items as fallback
    }
    
    return allItems.filter(item => item.roles.includes(userRole))
  }
  
  const navItems = getNavItems(user?.role) || []

  const isActive = (path) => {
    return pathname === path
  }

  return (
    <div className="flex h-screen bg-black">
      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:flex lg:flex-col transition-transform duration-300 ease-in-out ${
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
        } bg-gray-900 text-white`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center space-x-3"
              >
                <div className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center">
                  <span className="font-bold">M</span>
                </div>
                <div>
                  <h1 className="text-xl font-bold">ProjectHub Management</h1>
                  {user && (
                    <div className="flex flex-col">
                      <p className="text-xs text-gray-300">{user.name}</p>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'Admin' ? 'bg-red-600 text-white' :
                        user.role === 'Manager' ? 'bg-yellow-600 text-white' :
                        'bg-blue-600 text-white'
                      }`}>
                        {user.role}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            {sidebarCollapsed ? (
              <Menu className="h-5 w-5" />
            ) : (
              <X className="h-5 w-5" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center px-3 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="ml-3 font-medium"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-3 text-gray-300 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-200"
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            <AnimatePresence>
              {!sidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="ml-3 font-medium"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden bg-gray-900 border-b border-gray-700 p-4 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => {
                console.log('Menu clicked, opening sidebar')
                setSidebarOpen(true)
              }}
              className="p-2 rounded-md text-white hover:text-red-400 hover:bg-gray-800 z-50"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="ml-4">
              <h1 className="text-lg font-semibold text-white">Dashboard</h1>
              <p className="text-xs text-gray-400">
                {user?.role === 'Admin' && `Admin: ${user?.name}`}
                {user?.role === 'Manager' && `Manager: ${user?.name}`}
                {user?.role === 'User' && `User: ${user?.name}`}
              </p>
            </div>
          </div>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
            user?.role === 'Admin' ? 'bg-red-600 text-white' :
            user?.role === 'Manager' ? 'bg-yellow-600 text-white' :
            'bg-blue-600 text-white'
          }`}>
            {user?.role}
          </span>
        </header>

        {/* User info in desktop view */}
        <div className="hidden lg:flex items-center justify-between p-4 bg-gray-900 border-b border-gray-700">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-sm text-gray-400">
              {user && user.name && user.role ? (
                user.role === 'Admin' ? `Welcome Admin, ${user.name}` :
                user.role === 'Manager' ? `Welcome Manager, ${user.name}` :
                user.role === 'User' ? `Welcome User, ${user.name}` :
                `Welcome ${user.role}, ${user.name}`
              ) : 'Please login again'}
            </p>

          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{user?.name || 'User'}</p>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                user?.role === 'Admin' ? 'bg-red-600 text-white' :
                user?.role === 'Manager' ? 'bg-yellow-600 text-white' :
                'bg-blue-600 text-white'
              }`}>
                {user?.role || 'User'}
              </span>
            </div>
            <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-bold ${
              user?.role === 'Admin' ? 'bg-red-600' :
              user?.role === 'Manager' ? 'bg-yellow-600' :
              'bg-blue-600'
            }`}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-black">
          {children}
        </main>
      </div>
    </div>
  )
}