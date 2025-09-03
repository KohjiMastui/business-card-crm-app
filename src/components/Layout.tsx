'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const navigation = [
    { name: 'ダッシュボード', href: '/dashboard', icon: '📊' },
    { name: '名刺管理', href: '/business-cards', icon: '📇' },
    { name: '顧客管理', href: '/companies', icon: '🏢' },
    { name: '商談管理', href: '/opportunities', icon: '💼' },
  ]

  const quickActions = [
    { name: '顧客を追加', href: '/companies/new', icon: '🏢', color: 'bg-green-50 hover:bg-green-100 border-green-200 text-green-800' },
    { name: '商談を作成', href: '/opportunities/new', icon: '💼', color: 'bg-yellow-50 hover:bg-yellow-100 border-yellow-200 text-yellow-800' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:h-screen md:left-0 md:top-0 md:z-30">
        <div className="flex flex-col h-full bg-white shadow-lg">
          {/* Logo */}
          <div className="flex items-center h-16 flex-shrink-0 px-4 bg-indigo-600">
            <h1 className="text-white font-bold text-lg">Business Card CRM</h1>
          </div>

          {/* Navigation */}
          <div className="flex-1 flex flex-col min-h-0">
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`${
                    pathname === item.href
                      ? 'bg-indigo-100 text-indigo-900'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Quick Actions */}
            <div className="px-2 py-3 border-t border-gray-200 flex-shrink-0">
              <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                クイックアクション
              </h3>
              <div className="mt-2 space-y-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.name}
                    href={action.href}
                    className={`${action.color} group flex items-center px-2 py-2 text-sm font-medium rounded-md border transition-colors`}
                  >
                    <span className="mr-3 text-lg">{action.icon}</span>
                    {action.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* User Menu */}
            <div className="px-2 py-3 border-t border-gray-200 flex-shrink-0">
              <button
                onClick={handleLogout}
                className="group flex items-center px-2 py-2 text-sm font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900 w-full"
              >
                <span className="mr-3 text-lg">🚪</span>
                ログアウト
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden md:ml-64">
        {/* Mobile menu button - for responsive design */}
        <div className="md:hidden">
          <div className="flex items-center justify-between h-16 bg-white shadow px-4">
            <h1 className="text-xl font-semibold text-gray-900">Business Card CRM</h1>
            <button
              onClick={handleLogout}
              className="bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded text-sm"
            >
              ログアウト
            </button>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}