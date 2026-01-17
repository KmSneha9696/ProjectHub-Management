'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import Loader from '../../../components/Loader'

export default function TaskDetailsPage() {
  const params = useParams()
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Since we don't have a direct get task by ID endpoint,
    // this is a placeholder implementation
    setLoading(false)
    setTask({
      _id: params.id,
      title: 'Sample Task',
      description: 'This is a sample task description',
      status: 'Pending',
      assignedTo: ['user@example.com'],
      createdAt: new Date().toISOString()
    })
  }, [params.id])

  if (loading) return <Loader />

  if (error) {
    return (
      <div className="text-center">
        <p className="text-red-600 mb-4">{error}</p>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="text-center">
        <p className="text-gray-600">Task not found</p>
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800'
      case 'In Progress': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/projects" className="text-blue-600 hover:text-blue-800">
          ← Back to Projects
        </Link>
      </div>

      <div className="card">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{task.title}</h1>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
            {task.status}
          </span>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
          <p className="text-gray-600">{task.description || 'No description provided'}</p>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Assigned To</h2>
          {task.assignedTo && task.assignedTo.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {task.assignedTo.map((email, index) => (
                <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                  {email}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Not assigned</p>
          )}
        </div>

        <div className="text-sm text-gray-500">
          <p>Created: {new Date(task.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  )
}