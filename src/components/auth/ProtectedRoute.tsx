import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  redirectTo?: string
  requireOnboarding?: boolean
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
  redirectTo,
  requireOnboarding = false
}) => {
  const { user, userProfile, loading, isAuthenticated } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-slate-900">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Loader2 className="w-12 h-12 text-white animate-spin mx-auto mb-4" />
          <p className="text-white/80 text-lg">Loading...</p>
        </motion.div>
      </div>
    )
  }

  if (requireAuth) {
    if (!isAuthenticated) {
      return (
        <Navigate 
          to={redirectTo || "/auth/login"} 
          state={{ from: location.pathname }} 
          replace 
        />
      )
    }

    if (requireOnboarding && userProfile && !userProfile.onboarding_completed) {
      return (
        <Navigate 
          to="/onboarding" 
          state={{ from: location.pathname }} 
          replace 
        />
      )
    }
  }

  if (!requireAuth && isAuthenticated) {
    const redirectPath = redirectTo || '/dashboard'
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}

export const AuthenticatedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requireAuth={true}>
    {children}
  </ProtectedRoute>
)

export const OnboardedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requireAuth={true} requireOnboarding={true}>
    {children}
  </ProtectedRoute>
)

export const GuestRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ProtectedRoute requireAuth={false}>
    {children}
  </ProtectedRoute>
)