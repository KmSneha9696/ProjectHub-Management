import { Clock, Plus, Users, CheckCircle } from 'lucide-react'

export default function ActivityFeed({ activities = [] }) {
  const getIcon = (type) => {
    switch (type) {
      case 'project_created': return Plus
      case 'task_completed': return CheckCircle
      case 'member_added': return Users
      default: return Clock
    }
  }

  const getColor = (type) => {
    switch (type) {
      case 'project_created': return 'text-blue-600 bg-blue-100'
      case 'task_completed': return 'text-green-600 bg-green-100'
      case 'member_added': return 'text-purple-600 bg-purple-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
      <div className="space-y-4">
        {activities.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No recent activity</p>
        ) : (
          activities.map((activity, index) => {
            const Icon = getIcon(activity.type)
            const colorClass = getColor(activity.type)
            
            return (
              <div key={index} className="flex items-start space-x-3">
                <div className={`p-2 rounded-full ${colorClass}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-sm text-gray-500">{activity.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}