'use client'
import { useRouter } from 'next/navigation'
import { ShieldX, ArrowLeft } from 'lucide-react'

export default function Forbidden() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <ShieldX className="h-24 w-24 text-red-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-2">403</h1>
          <h2 className="text-2xl font-semibold text-white mb-4">Access Forbidden</h2>
          <p className="text-white mb-8">
            You don't have permission to access this resource. Please contact your administrator if you believe this is an error.
          </p>
        </div>
        
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Go Back</span>
          </button>
          
          <button
            onClick={() => router.push('/dashboard')}
            className="w-full bg-gray-800 hover:bg-gray-700 text-white py-3 px-6 rounded-lg transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}