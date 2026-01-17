'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { usePathname } from 'next/navigation'
import Loader from './Loader'

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthorized, setIsAuthorized] = useState(false)

  useEffect(() => {
    const checkAuth = () => {
      // Skip auth check for auth pages
      const publicPaths = ['/auth/login', '/auth/signup', '/auth/login-modern', '/auth/forgot-password', '/auth/reset-password']
      if (publicPaths.some(path => pathname.startsWith(path))) {
        setIsLoading(false)
        setIsAuthorized(true)
        return
      }

      // Check if user is logged in
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('user') || 'null') : null

      if (!token || !user) {
        // Redirect to login if not authenticated
        router.push('/auth/login-modern')
        setIsLoading(false)
        setIsAuthorized(false)
        return
      }

      // Check role authorization if allowedRoles is specified
      if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
        // Redirect to unauthorized page or dashboard based on user role
        router.push('/dashboard')
        setIsLoading(false)
        setIsAuthorized(false)
        return
      }

      setIsLoading(false)
      setIsAuthorized(true)
    }

    checkAuth()
  }, [pathname, router, allowedRoles])

  if (isLoading) {
    return <Loader />
  }

  return isAuthorized ? children : null
}