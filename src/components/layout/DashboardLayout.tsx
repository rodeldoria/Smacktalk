import { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Header } from './Header'
import { BookOpen, Trophy, Users, Settings, Plus } from 'lucide-react'

interface DashboardLayoutProps {
  children: ReactNode
}

const sidebarLinks = [
  { href: '/dashboard', label: 'My Books', icon: BookOpen },
  { href: '/leagues', label: 'Leagues', icon: Trophy },
  { href: '/members', label: 'Members', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <div className="flex-1 flex">
        <aside className="hidden md:flex w-64 flex-col border-r bg-muted/30">
          <div className="p-4">
            <Link
              to="/create"
              className="flex items-center justify-center gap-2 w-full h-10 px-4 py-2 rounded-md bg-gradient-to-r from-amber-500 to-orange-600 text-white font-medium hover:from-amber-600 hover:to-orange-700 transition-colors"
            >
              <Plus className="h-4 w-4" />
              Create Shame Book
            </Link>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            {sidebarLinks.map((link) => {
              const isActive = location.pathname === link.href
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </aside>
        <main className="flex-1 overflow-auto">
          <div className="container py-8">{children}</div>
        </main>
      </div>
    </div>
  )
}
