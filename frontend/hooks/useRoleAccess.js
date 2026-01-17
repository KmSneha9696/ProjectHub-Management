import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export const useRoleAccess = (allowedRoles = []) => {
  const [user, setUser] = useState(null)
  const [hasAccess, setHasAccess] = useState(false)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true
    
    const checkAccess = () => {
      try {
        const userData = localStorage.getItem('user')
        
        if (!userData || userData === 'undefined') {
          if (isMounted) {
            setLoading(false)
            router.push('/login')
          }
          return
        }

        const parsedData = JSON.parse(userData)
        const userObj = parsedData.user || parsedData
        
        if (!userObj || !userObj.role) {
          if (isMounted) {
            setLoading(false)
            router.push('/login')
          }
          return
        }

        const userHasAccess = allowedRoles.length === 0 || allowedRoles.includes(userObj.role)
        
        if (isMounted) {
          setUser(userObj)
          setHasAccess(userHasAccess)
          
          if (!userHasAccess) {
            setLoading(false)
            router.push('/403')
            return
          }
          
          setLoading(false)
        }
      } catch (error) {
        if (isMounted) {
          setLoading(false)
          router.push('/login')
        }
      }
    }

    checkAccess()
    
    return () => {
      isMounted = false
    }
  }, [])

  return { user, hasAccess, loading }
}

export const checkRoleAccess = (userRole, allowedRoles) => {
  return allowedRoles.includes(userRole)
}