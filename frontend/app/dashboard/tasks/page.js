'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, CheckSquare, Clock, AlertCircle, User, Edit, Trash2, X } from 'lucide-react'

export default function DashboardTasksPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    projectId: '',
    priority: 'Medium',
    status: 'To Do'
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/login')
      return
    }
    const parsedUser = JSON.parse(userData)
    const userObj = parsedUser.user || parsedUser
    setUser(userObj)
    
    fetchTasks()
    fetchProjects()
  }, [router])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8000/api/tasks', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const result = await response.json()
      console.log('Fetch tasks API response:', result)
      
      if (result.success) {
        const tasksData = result.data?.data || result.data || []
        console.log('Tasks data:', tasksData)
        setTasks(tasksData)
      } else {
        toast.error(result.message || 'Failed to fetch tasks')
      }
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  const fetchProjects = async () => {
    try {
      console.log('Fetching projects for task dropdown...')
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:8000/api/projects', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const result = await response.json()
      console.log('Projects API response:', result)

      if (result.success) {
        const projectsData = result.data?.data || result.data || []
        console.log('Projects for dropdown:', projectsData)
        console.log('Projects length:', projectsData.length)
        console.log('First project:', projectsData[0])
        setProjects(projectsData)
      }
    } catch (error) {
      console.error('Error fetching projects:', error)
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.title.trim()) {
      newErrors.title = 'Please enter task title.'
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Please enter task description.'
    }
    
    if (!formData.projectId) {
      newErrors.projectId = 'Please select a project.'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    
    console.log('Task form submitted')
    console.log('Task form data:', formData)
    console.log('Projects available:', projects)
    
    if (!validateForm()) {
      console.log('Task validation failed')
      return
    }
    
    console.log('Task validation passed, creating task...')
    setIsSubmitting(true)
    
    try {
      const token = localStorage.getItem('token')
      const url = showEditModal
        ? `http://localhost:8000/api/tasks/${selectedTask._id}`
        : 'http://localhost:8000/api/tasks'
      
      const method = showEditModal ? 'PUT' : 'POST'
      
      console.log('Task API request:', {
        url,
        method,
        data: formData
      })
      
      const taskData = {
        ...formData,
        projectId: formData.projectId
      }
      delete taskData.project
      
      console.log('Sending task data:', taskData)
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(taskData)
      })
      
      const result = await response.json()
      console.log('Task API response:', result)
      
      if (result.success) {
        console.log('Task created successfully:', result)
        toast.success(showEditModal ? 'Task updated successfully!' : 'Task created successfully!')
        resetForm()
        fetchTasks()
      } else {
        console.error('Task creation failed:', result)
        console.error('Error details:', result.message)
        toast.error(result.message || 'Operation failed')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Operation failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedTask) return
    
    setIsSubmitting(true)
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:8000/api/tasks/${selectedTask._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast.success('Task deleted successfully!')
        setShowDeleteModal(false)
        setSelectedTask(null)
        fetchTasks()
      } else {
        toast.error(result.message || 'Failed to delete task')
      }
    } catch (error) {
      console.error('Error deleting task:', error)
      toast.error('Failed to delete task')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setFormData({ title: '', description: '', projectId: '', priority: 'Medium', status: 'To Do' })
    setErrors({})
    setShowCreateModal(false)
    setShowEditModal(false)
    setSelectedTask(null)
  }

  const openEditModal = (task) => {
    setSelectedTask(task)
    setFormData({
      title: task.title,
      description: task.description,
      projectId: task.projectId || '',
      priority: task.priority || 'medium',
      status: task.status || 'pending'
    })
    setErrors({})
    setShowEditModal(true)
  }

  const openDeleteModal = (task) => {
    setSelectedTask(task)
    setShowDeleteModal(true)
  }

  const isFormValid = () => {
    const valid = Boolean(formData.title.trim() && formData.description.trim() && formData.projectId)
    console.log('Task form valid:', valid, formData)
    return valid
  }

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'bg-red-600'
      case 'medium': return 'bg-yellow-600'
      case 'low': return 'bg-green-600'
      default: return 'bg-gray-600'
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'bg-green-600'
      case 'in-progress': return 'bg-blue-600'
      case 'pending': return 'bg-yellow-600'
      default: return 'bg-gray-600'
    }
  }

  const filteredTasks = (Array.isArray(tasks) ? tasks : []).filter(task =>
    task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Task Management</h1>
          <p className="text-gray-400">Create and manage all your tasks</p>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault()
            setShowCreateModal(true)
          }}
          className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          <Plus size={20} />
          <span>New Task</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl p-6 border border-white/20">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-600 mr-4">
              <CheckSquare className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">Total Tasks</p>
              <p className="text-2xl font-bold text-white">{Array.isArray(tasks) ? tasks.length : 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl p-6 border border-white/20">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-600 mr-4">
              <CheckSquare className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">Completed</p>
              <p className="text-2xl font-bold text-white">
                {Array.isArray(tasks) ? tasks.filter(t => t.status === 'Completed').length : 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl p-6 border border-white/20">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-600 mr-4">
              <Clock className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">In Progress</p>
              <p className="text-2xl font-bold text-white">
                {Array.isArray(tasks) ? tasks.filter(t => t.status === 'In Progress').length : 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl p-6 border border-white/20">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-600 mr-4">
              <AlertCircle className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-300">To Do</p>
              <p className="text-2xl font-bold text-white">
                {Array.isArray(tasks) ? tasks.filter(t => t.status === 'To Do').length : 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((task) => (
          <div key={task._id} className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl border border-white/20 p-6 hover:bg-white/15 transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center">
                <CheckSquare className="h-6 w-6 text-white" />
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    openEditModal(task)
                  }}
                  className="text-blue-400 hover:text-blue-300 p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    openDeleteModal(task)
                  }}
                  className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-white mb-2">{task.title}</h3>
            <p className="text-gray-300 text-sm mb-4 line-clamp-2">{task.description}</p>
            
            <div className="flex items-center justify-between mb-3">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${getPriorityColor(task.priority)}`}>
                {task.priority || 'Medium'}
              </span>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full text-white ${getStatusColor(task.status)}`}>
                {task.status || 'Pending'}
              </span>
            </div>
            
            <div className="text-sm text-gray-400">
              Created: {new Date(task.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-16">
          <CheckSquare className="h-16 w-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">No tasks found</h3>
          <p className="text-gray-400 mb-4">Create your first task to get started</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Create Task
          </button>
        </div>
      )}

      {/* Create/Edit Task Modal */}
      <AnimatePresence>
        {(showCreateModal || showEditModal) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={(e) => {
              e.preventDefault()
              if (e.target === e.currentTarget) resetForm()
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl border border-white/20 p-6 w-full max-w-md"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  {showEditModal ? 'Edit Task' : 'Create New Task'}
                </h2>
                <button
                  onClick={resetForm}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Task Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
                    placeholder="Enter task title"
                  />
                  {errors.title && <p className="text-red-400 text-sm mt-1">{errors.title}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
                    rows="3"
                    placeholder="Enter task description"
                  />
                  {errors.description && <p className="text-red-400 text-sm mt-1">{errors.description}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Project</label>
                  <select
                    value={formData.projectId}
                    onChange={(e) => {
                      console.log('Project selected:', e.target.value)
                      setFormData({...formData, projectId: e.target.value})
                    }}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
                  >
                    <option value="" style={{backgroundColor: '#1f2937', color: 'white'}}>Select Project</option>
                    {Array.isArray(projects) && projects.length > 0 ? (
                      projects.map(project => {
                        console.log('Rendering project:', project)
                        return (
                          <option 
                            key={project._id} 
                            value={project._id} 
                            style={{backgroundColor: '#1f2937', color: 'white'}}
                          >
                            {project.name}
                          </option>
                        )
                      })
                    ) : (
                      <option value="" style={{backgroundColor: '#1f2937', color: 'white'}}>No projects available</option>
                    )}
                  </select>
                  {errors.projectId && <p className="text-red-400 text-sm mt-1">{errors.projectId}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Priority</label>
                    <select
                      value={formData.priority}
                      onChange={(e) => setFormData({...formData, priority: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
                    >
                      <option value="Low" style={{backgroundColor: '#1f2937', color: 'white'}}>Low</option>
                      <option value="Medium" style={{backgroundColor: '#1f2937', color: 'white'}}>Medium</option>
                      <option value="High" style={{backgroundColor: '#1f2937', color: 'white'}}>High</option>
                      <option value="Critical" style={{backgroundColor: '#1f2937', color: 'white'}}>Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:ring-2 focus:ring-red-500 focus:border-red-500 backdrop-blur-sm"
                    >
                      <option value="To Do" style={{backgroundColor: '#1f2937', color: 'white'}}>To Do</option>
                      <option value="In Progress" style={{backgroundColor: '#1f2937', color: 'white'}}>In Progress</option>
                      <option value="Review" style={{backgroundColor: '#1f2937', color: 'white'}}>Review</option>
                      <option value="Completed" style={{backgroundColor: '#1f2937', color: 'white'}}>Completed</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    disabled={!isFormValid() || isSubmitting}
                    onClick={handleSubmit}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-all duration-200"
                  >
                    {isSubmitting ? 'Processing...' : (showEditModal ? 'Update Task' : 'Create Task')}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={(e) => {
              e.preventDefault()
              if (e.target === e.currentTarget) setShowDeleteModal(false)
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white/10 backdrop-blur-md rounded-xl shadow-xl border border-white/20 p-6 w-full max-w-md"
            >
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-600 mb-4">
                  <Trash2 className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">Delete Task</h3>
                <p className="text-gray-300 mb-6">
                  Are you sure you want to delete <strong>{selectedTask?.title}</strong>? This action cannot be undone.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isSubmitting}
                    className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-medium transition-colors"
                  >
                    {isSubmitting ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}