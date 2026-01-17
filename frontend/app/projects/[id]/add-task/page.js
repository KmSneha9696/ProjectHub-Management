'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { tasksAPI, projectsAPI } from '../../../../lib/api'
import Loader from '../../../../components/Loader'

export default function AddTaskPage() {
  const params = useParams()
  const router = useRouter()
  const [project, setProject] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'Pending',
    assignedTo: ''
  })
  const [loading, setLoading] = useState(false)
  const [projectLoading, setProjectLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchProject()
    }
  }, [params.id])

  const fetchProject = async () => {
    try {
      setProjectLoading(true)
      const response = await projectsAPI.getById(params.id)
      setProject(response.data.data)
    } catch (err) {
      setError('Failed to fetch project details')
      console.error('Error fetching project:', err)
    } finally {
      setProjectLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.title) {
      setError('Task title is required')
      return
    }

    try {
      setLoading(true)
      setError(null)
      setSuccess(false)
      
      // Convert assignedTo string to array
      const assignedToArray = formData.assignedTo 
        ? formData.assignedTo.split(',').map(email => email.trim()).filter(email => email)
        : []

      const taskData = {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        project: params.id,
        assignedTo: assignedToArray
      }
      
      await tasksAPI.create(taskData)
      setSuccess(true)
      
      setTimeout(() => {
        router.push(`/projects/${params.id}`)
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task')
      console.error('Error creating task:', err)
    } finally {
      setLoading(false)
    }
  }

  if (projectLoading) return <Loader />

  if (!project) {
    return (
      <div className="text-center">
        <p className="text-red-600 mb-4">Project not found</p>
        <Link href="/projects" className="btn-primary">
          Back to Projects
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/projects/${params.id}`} className="text-blue-600 hover:text-blue-800">
          ← Back to {project.name}
        </Link>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Add New Task</h1>
      
      <form onSubmit={handleSubmit} className="card">
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        {success && (
          <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
            Task created successfully! Redirecting...
          </div>
        )}
        
        <div className="mb-6">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
            Task Title *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter task title"
            required
          />
        </div>

        <div className="mb-6">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter task description"
          />
        </div>

        <div className="mb-6">
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="mb-6">
          <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-2">
            Assign To (Email addresses, comma separated)
          </label>
          <input
            type="text"
            id="assignedTo"
            name="assignedTo"
            value={formData.assignedTo}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="user1@example.com, user2@example.com"
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter email addresses separated by commas
          </p>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Task'}
          </button>
          
          <Link href={`/projects/${params.id}`} className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}