import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Candy, User, LogOut, ShoppingBag } from 'lucide-react'

const Header: React.FC = () => {
  const { user, logout, isAdmin } = useAuth()
  const location = useLocation()

  const handleLogout = () => {
    logout()
  }

  return (
    <header className="sticky top-0 z-50 bg-surface/95 backdrop-blur-xs border-b border-border">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-accent-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <Candy className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-display font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
              Sweet Haven
            </span>
          </Link>

          <nav className="flex items-center space-x-6">
            {user && (
              <>
                <Link
                  to="/dashboard"
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 ${
                    location.pathname === '/dashboard'
                      ? 'bg-primary-500 text-white'
                      : 'text-textSecondary hover:text-text hover:bg-surfaceLight'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all duration-200 ${
                      location.pathname === '/admin'
                        ? 'bg-accent-500 text-white'
                        : 'text-textSecondary hover:text-text hover:bg-surfaceLight'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}

                <div className="flex items-center space-x-3 pl-3 border-l border-border">
                  <span className="text-sm text-textSecondary">
                    Welcome, <span className="text-text font-medium">{user.username}</span>
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-textSecondary hover:text-error hover:bg-surfaceLight rounded-lg transition-all duration-200"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}

export default Header
