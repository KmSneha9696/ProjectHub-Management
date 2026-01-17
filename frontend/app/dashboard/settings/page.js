'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { motion } from 'framer-motion'
import { User, Lock, Save, Eye, EyeOff } from 'lucide-react'

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    name: '',
    email: ''
  })
  const [profileErrors, setProfileErrors] = useState({})
  const [profileSubmitting, setProfileSubmitting] = useState(false)
  
  // Password form state
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordSubmitting, setPasswordSubmitting] = useState(false)
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false
  })

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    const userObj = parsedUser.user || parsedUser
    setUser(userObj)
    
    fetchProfile()
  }, [router])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8000/api/users/profile', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const result = await response.json()
      
      if (result.success) {
        const userData = result.data.user
        setProfileData({
          name: userData.name,
          email: userData.email
        })
      } else {
        toast.error(result.message || 'Failed to fetch profile')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      toast.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  // Profile validation
  const validateProfileField = (name, value) => {
    let error = ''
    
    switch(name) {
      case 'name':
        if (!value.trim()) {
          error = 'Please enter your name.'
        }
        break
      case 'email':
        if (!value.trim()) {
          error = 'Please enter your email.'
        } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(value)) {
          error = 'Please enter a valid email address.'
        }
        break
    }
    
    setProfileErrors(prev => ({...prev, [name]: error}))
    return error === ''
  }

  // Password validation
  const validatePasswordField = (name, value) => {
    let error = ''
    
    switch(name) {
      case 'oldPassword':
        if (!value) {
          error = 'Please enter your old password.'
        }
        break
      case 'newPassword':
        if (!value) {
          error = 'Please enter your new password.'
        } else if (value.length < 7 || value.length > 15) {
          error = 'Password must be between 7–15 characters.'
        }
        break
      case 'confirmPassword':
        if (!value) {
          error = 'Please confirm your password.'
        } else if (value !== passwordData.newPassword) {
          error = 'Passwords do not match.'
        }
        break
    }
    
    setPasswordErrors(prev => ({...prev, [name]: error}))
    return error === ''
  }

  const isProfileValid = () => {
    const hasNoErrors = !profileErrors.name && !profileErrors.email
    const hasRequiredFields = profileData.name.trim() && 
                             profileData.email.trim() && 
                             /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(profileData.email)
    return hasNoErrors && hasRequiredFields
  }

  const isPasswordValid = () => {
    const hasNoErrors = !passwordErrors.oldPassword && !passwordErrors.newPassword && !passwordErrors.confirmPassword
    const hasRequiredFields = passwordData.oldPassword && 
                             passwordData.newPassword && 
                             passwordData.confirmPassword &&
                             passwordData.newPassword === passwordData.confirmPassword &&
                             passwordData.newPassword.length >= 7 && 
                             passwordData.newPassword.length <= 15
    return hasNoErrors && hasRequiredFields
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    
    if (!isProfileValid()) return
    
    setProfileSubmitting(true)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8000/api/users/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      })
      
      const result = await response.json()
      
      if (result.success) {
        // Update localStorage with new user data
        const currentUser = JSON.parse(localStorage.getItem('user'))
        const updatedUser = { ...currentUser, ...result.data.user }
        localStorage.setItem('user', JSON.stringify(updatedUser))
        
        toast.success('Profile updated successfully!')
      } else {
        toast.error(result.message || 'Failed to update profile')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update profile')
    } finally {
      setProfileSubmitting(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (!isPasswordValid()) return
    
    setPasswordSubmitting(true)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8000/api/users/change-password', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        setPasswordData({
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
        setPasswordErrors({})
        toast.success('Password changed successfully!')
      } else {
        if (result.message === 'Old password is incorrect') {
          toast.error('Old password is incorrect.')
        } else {
          toast.error(result.message || 'Failed to change password')
        }
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Failed to change password')
    } finally {
      setPasswordSubmitting(false)
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400">Manage your profile and account preferences</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Information Card */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/20"
        >
          <div className="flex items-center mb-6">
            <div className="p-3 rounded-full bg-red-600 mr-4">
              <User className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Profile Information</h2>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">Name</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => {
                  setProfileData({...profileData, name: e.target.value})
                  validateProfileField('name', e.target.value)
                }}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm transition-all duration-300"
                placeholder="Enter your name"
              />
              {profileErrors.name && <p className="text-red-400 text-sm mt-1">{profileErrors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">Email</label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => {
                  setProfileData({...profileData, email: e.target.value})
                  validateProfileField('email', e.target.value)
                }}
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm transition-all duration-300"
                placeholder="Enter your email"
              />
              {profileErrors.email && <p className="text-red-400 text-sm mt-1">{profileErrors.email}</p>}
            </div>

            <motion.button
              type="submit"
              disabled={!isProfileValid() || profileSubmitting}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 px-6 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <Save className="h-5 w-5 mr-2" />
              {profileSubmitting ? 'Updating...' : 'Update Profile'}
            </motion.button>
          </form>
        </motion.div>

        {/* Change Password Card */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/20"
        >
          <div className="flex items-center mb-6">
            <div className="p-3 rounded-full bg-red-600 mr-4">
              <Lock className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Change Password</h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">Old Password</label>
              <div className="relative">
                <input
                  type={showPasswords.old ? 'text' : 'password'}
                  value={passwordData.oldPassword}
                  onChange={(e) => {
                    setPasswordData({...passwordData, oldPassword: e.target.value})
                    validatePasswordField('oldPassword', e.target.value)
                  }}
                  className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm transition-all duration-300"
                  placeholder="Enter your old password"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({...showPasswords, old: !showPasswords.old})}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                >
                  {showPasswords.old ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {passwordErrors.oldPassword && <p className="text-red-400 text-sm mt-1">{passwordErrors.oldPassword}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">New Password</label>
              <div className="relative">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  value={passwordData.newPassword}
                  onChange={(e) => {
                    setPasswordData({...passwordData, newPassword: e.target.value})
                    validatePasswordField('newPassword', e.target.value)
                    // Re-validate confirm password if it exists
                    if (passwordData.confirmPassword) {
                      validatePasswordField('confirmPassword', passwordData.confirmPassword)
                    }
                  }}
                  className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm transition-all duration-300"
                  placeholder="Enter your new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                >
                  {showPasswords.new ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {passwordErrors.newPassword && <p className="text-red-400 text-sm mt-1">{passwordErrors.newPassword}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-white/90 mb-2">Confirm Password</label>
              <div className="relative">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  value={passwordData.confirmPassword}
                  onChange={(e) => {
                    setPasswordData({...passwordData, confirmPassword: e.target.value})
                    validatePasswordField('confirmPassword', e.target.value)
                  }}
                  className="w-full px-4 py-3 pr-12 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm transition-all duration-300"
                  placeholder="Confirm your new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70 hover:text-white"
                >
                  {showPasswords.confirm ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {passwordErrors.confirmPassword && <p className="text-red-400 text-sm mt-1">{passwordErrors.confirmPassword}</p>}
            </div>

            <motion.button
              type="submit"
              disabled={!isPasswordValid() || passwordSubmitting}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 px-6 font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300 flex items-center justify-center"
            >
              <Lock className="h-5 w-5 mr-2" />
              {passwordSubmitting ? 'Changing...' : 'Change Password'}
            </motion.button>
          </form>
        </motion.div>
      </div>

      {/* User Info Display */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="mt-8 bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/20"
      >
        <h3 className="text-xl font-bold text-white mb-4">Account Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-white/80">
          <div>
            <p className="text-sm text-white/60">Role</p>
            <p className="font-medium">{user?.role}</p>
          </div>
          <div>
            <p className="text-sm text-white/60">Member Since</p>
            <p className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-white/60">Last Login</p>
            <p className="font-medium">{user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}