import './globals.css'
import Toast from '../components/Toast'
import ProtectedRoute from '../components/ProtectedRoute'

export const metadata = {
  title: 'ProjectHub Management',
  description: 'Professional project management solution',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen font-sans">
        <ProtectedRoute>
          {children}
          <Toast />
        </ProtectedRoute>
      </body>
    </html>
  )
}