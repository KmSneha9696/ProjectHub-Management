import Link from 'next/link'
import { Calendar, Users, FolderOpen } from 'lucide-react'

export default function ProjectCard({ project, onClick }) {
  const teamCount = project.teamMembersEmails?.length || 0
  const taskCount = project.taskCount || 0
  
  const handleClick = (e) => {
    if (onClick) {
      e.preventDefault()
      onClick(project)
    }
  }

  return (
    <Link 
      href={`/projects/${project._id}`} 
      className="group bg-gray-900 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-700 overflow-hidden"
      onClick={handleClick}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-red-600 rounded-lg group-hover:scale-110 transition-transform duration-200">
            <FolderOpen className="text-white" size={24} />
          </div>
          <span className="text-xs bg-red-600 text-white px-2 py-1 rounded-full font-medium">
            Active
          </span>
        </div>
        
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-red-400 transition-colors">
          {project.name}
        </h3>
        <p className="text-white mb-4 line-clamp-2 text-sm leading-relaxed">
          {project.description}
        </p>
        
        <div className="flex items-center justify-between text-sm text-white mb-4">
          <div className="flex items-center space-x-1">
            <Calendar size={14} />
            <span>{new Date(project.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users size={14} />
            <span>{teamCount} members</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div className="text-xs text-white">
            Owner: <span className="font-medium text-white">{project.ownerEmail}</span>
          </div>
          <div className="text-xs bg-red-600 text-white px-2 py-1 rounded">
            {taskCount} tasks
          </div>
        </div>
      </div>
    </Link>
  )
}