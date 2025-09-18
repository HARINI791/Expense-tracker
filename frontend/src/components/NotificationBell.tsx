import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'

type Notification = {
  id: string
  type: 'reminder' | 'alert' | 'achievement'
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const { user } = useAuth()

  useEffect(() => {
    // Generate sample notifications for demo
    const sampleNotifications: Notification[] = [
      {
        id: '1',
        type: 'reminder',
        title: 'Bill Due Soon',
        message: 'Your electricity bill is due in 3 days',
        isRead: false,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        type: 'alert',
        title: 'Budget Alert',
        message: 'You\'ve spent 80% of your dining budget this month',
        isRead: false,
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        type: 'achievement',
        title: 'Goal Achieved!',
        message: 'Congratulations! You\'ve reached your savings goal',
        isRead: true,
        createdAt: new Date().toISOString()
      }
    ]
    
    setNotifications(sampleNotifications)
    setUnreadCount(sampleNotifications.filter(n => !n.isRead).length)
  }, [])

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, isRead: true } : n)
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'reminder': return '⏰'
      case 'alert': return '⚠️'
      case 'achievement': return '🎉'
      default: return '📢'
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'reminder': return 'text-blue-600'
      case 'alert': return 'text-orange-600'
      case 'achievement': return 'text-green-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white transition-colors duration-200"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Notifications ({unreadCount} unread)
            </h3>
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                No notifications
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 ${
                    !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{getNotificationIcon(notification.type)}</span>
                    <div className="flex-1">
                      <h4 className={`font-semibold text-sm ${getNotificationColor(notification.type)}`}>
                        {notification.title}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                        {new Date(notification.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {!notification.isRead && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:underline">
              Mark all as read
            </button>
          </div>
        </div>
      )}
    </div>
  )
} 