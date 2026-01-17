'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import { projectsAPI } from '../../lib/api'
import { projectValidation } from '../../lib/validation'

export default function CreateProjectPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      name: '',
      description: '',
      ownerEmail: ''
    }
  })

  const onSubmit = async (data) => {
    try {
      setLoading(true)
      await projectsAPI.create(data)
      toast.success('Project created successfully!')
      reset()
      setTimeout(() => {
        router.push('/projects')
      }, 1500)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project')
      console.error('Error creating project:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Project</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="card">
        <div className="mb-6">
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Project Name *
          </label>
          <input
            type="text"
            id="name"
            {...register('name', { validate: projectValidation.name })}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter project name"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            id="description"
            {...register('description', { validate: projectValidation.description })}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.description ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter project description"
          />
          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
        </div>

        <div className="mb-6">
          <label htmlFor="ownerEmail" className="block text-sm font-medium text-gray-700 mb-2">
            Owner Email *
          </label>
          <input
            type="email"
            id="ownerEmail"
            {...register('ownerEmail', { validate: projectValidation.ownerEmail })}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.ownerEmail ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter owner email"
          />
          {errors.ownerEmail && <p className="text-red-500 text-sm mt-1">{errors.ownerEmail.message}</p>}
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading || !isValid}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Project'}
          </button>

          <button
            type="button"
            onClick={() => router.push('/projects')}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
