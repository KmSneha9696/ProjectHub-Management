'use client'
import { useState } from 'react'
import { Clock, User, Users, CheckCircle, AlertCircle, Circle } from 'lucide-react'
import { teamAPI } from '../lib/api'

export default function TaskCard({ task, teamMembers = [], isAdmin = false, onTaskUpdate }) {
  const [showAssign, setShowAssign] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState(task.assignedTo?.map(member => member._id) || [])
  const [loading, setLoading] = useState(false)

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return CheckCircle
      case 'in-progress': return AlertCircle
      default: return Circle
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200'
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-green-100 text-green-800'
    }
  }

  const handleAssignTask = async () => {
    setLoading(true)
    try {
      await teamAPI.assignTask({
        taskId: task._id,
        userIds: selectedMembers
      })
      setShowAssign(false)
      onTaskUpdate && onTaskUpdate()
    } catch (err) {
      console.error('Failed to assign task:', err)
    } finally {
      setLoading(false)
    }
  }

  const StatusIcon = getStatusIcon(task.status)

  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            <StatusIcon 
              size={20} 
              className={task.status === 'completed' ? 'text-green-600' : task.status === 'in-progress' ? 'text-yellow-600' : 'text-gray-400'}
            />
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(task.status)}`}>
              {task.status.replace('-', ' ')}
            </span>
          </div>
          {task.priority && (
            <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(task.priority)}`}>
              {task.priority}
            </span>
          )}
        </div>
        
        <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
          {task.title}
        </h3>
        <p className="text-gray-600 mb-4 line-clamp-2 text-sm leading-relaxed">
          {task.description || 'No description provided'}
        </p>
        
        {task.dueDate && (
          <div className="flex items-center space-x-1 text-sm text-gray-500 mb-4">
            <Clock size={14} />
            <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
        )}
        
        {task.assignedTo && task.assignedTo.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 mb-2 flex items-center">
              <Users size={12} className="mr-1" />
              Assigned to:
            </p>
            <div className="flex flex-wrap gap-1">
              {task.assignedTo.slice(0, 3).map((member, index) => (
                <div key={index} className="flex items-center space-x-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs">
                  <User size={10} />
                  <span>{member.name || member.email || member}</span>
                </div>
              ))}
              {task.assignedTo.length > 3 && (
                <span className="text-xs text-gray-500 px-2 py-1">
                  +{task.assignedTo.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}
        
        {isAdmin && (
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={(e) => {
                e.preventDefault()
                setShowAssign(!showAssign)
              }}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
            >
              {showAssign ? 'Cancel Assignment' : 'Assign Members'}
            </button>
            
            {showAssign && (
              <div className="mt-3 p-3 bg-gray-50 rounded-lg" onClick={(e) => e.preventDefault()}>
                <div className="space-y-2 max-h-32 overflow-y-auto mb-3">
                  {teamMembers.map((member) => (
                    <label key={member._id} className="flex items-center text-sm cursor-pointer hover:bg-white p-1 rounded">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(member._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMembers([...selectedMembers, member._id])
                          } else {
                            setSelectedMembers(selectedMembers.filter(id => id !== member._id))
                          }
                        }}
                        className="mr-2 text-blue-600 rounded"
                      />
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-xs">
                          {member.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <span>{member.name}</span>
                      </div>
                    </label>
                  ))}
                </div>
                <button
                  onClick={handleAssignTask}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {loading ? 'Assigning...' : 'Assign Selected'}
                </button>
              </div>
            )}
          </div>
        )}
        
        <div className="text-xs text-gray-500 mt-4 pt-4 border-t border-gray-100">
          Created: {new Date(task.createdAt).toLocaleDateString()}
        </div>
      </div>
    </div>
  )
}