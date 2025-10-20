
import React from 'react'
import { motion } from 'framer-motion'
import { FileText, CheckCircle, Clock, AlertCircle, Upload } from 'lucide-react'
import { Card } from '../common/ui/card'
import { Badge } from '../common/ui/badge'
import { Button } from '../common/ui/button'
import { type ResumeDetailsResponse } from '../../services/resumeApi'

interface ResumeStatsProps {
  resumes: ResumeDetailsResponse[]
  loading?: boolean
  onManageClick?: () => void
  className?: string
  compact?: boolean
}

export const ResumeStats: React.FC<ResumeStatsProps> = ({
  resumes,
  loading = false,
  onManageClick,
  className = '',
  compact = false
}) => {
  const completedResumes = resumes.filter(r => r.processing_status === 'completed')
  const processingResumes = resumes.filter(r => r.processing_status === 'processing')
  const failedResumes = resumes.filter(r => r.processing_status === 'failed')
  const pendingResumes = resumes.filter(r => r.processing_status === 'pending')

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle
      case 'processing': return Clock
      case 'failed': return AlertCircle
      case 'pending': return Upload
      default: return FileText
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100'
      case 'processing': return 'text-yellow-600 bg-yellow-100'
      case 'failed': return 'text-red-600 bg-red-100'
      case 'pending': return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <Card className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </Card>
    )
  }

  if (resumes.length === 0) {
    return (
      <Card className={`p-6 text-center ${className}`}>
        <div className="text-gray-400 text-4xl mb-4"></div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No resumes yet</h3>
        <p className="text-gray-600 mb-4">Upload your first resume to get started</p>
        {onManageClick && (
          <Button onClick={onManageClick} className="bg-primary-600 hover:bg-primary-700">
            Upload Resume
          </Button>
        )}
      </Card>
    )
  }

  if (compact) {
    return (
      <div className={`space-y-3 ${className}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-900">Resume Status</h3>
          {onManageClick && (
            <Button size="sm" variant="outline" onClick={onManageClick}>
              Manage
            </Button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{completedResumes.length}</div>
            <p className="text-xs text-gray-600">Completed</p>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-yellow-600">{processingResumes.length}</div>
            <p className="text-xs text-gray-600">Processing</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Card className={`p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Resume Overview</h3>
        {onManageClick && (
          <Button size="sm" onClick={onManageClick} className="bg-primary-600 hover:bg-primary-700">
            Manage Resumes
          </Button>
        )}
      </div>

      {}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900 mb-1">{resumes.length}</div>
          <p className="text-sm text-gray-600">Total</p>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600 mb-1">{completedResumes.length}</div>
          <p className="text-sm text-gray-600">Completed</p>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600 mb-1">{processingResumes.length}</div>
          <p className="text-sm text-gray-600">Processing</p>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600 mb-1">{failedResumes.length}</div>
          <p className="text-sm text-gray-600">Failed</p>
        </div>
      </div>

      {}
      <div>
        <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Resumes</h4>
        <div className="space-y-2">
          {resumes.slice(0, 3).map((resume, index) => {
            const StatusIcon = getStatusIcon(resume.processing_status)
            const statusColor = getStatusColor(resume.processing_status)
            
            return (
              <motion.div
                key={resume.resume_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg"
              >
                <div className={`p-2 rounded-lg ${statusColor}`}>
                  <StatusIcon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {resume.filename}
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(resume.created_at).toLocaleDateString()}
                  </p>
                </div>
                <Badge className={`text-xs ${
                  resume.processing_status === 'completed' ? 'bg-green-100 text-green-800' :
                  resume.processing_status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                  resume.processing_status === 'failed' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {resume.processing_status}
                </Badge>
              </motion.div>
            )
          })}
        </div>

        {resumes.length > 3 && (
          <div className="mt-3 text-center">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onManageClick}
              className="text-gray-600 hover:text-gray-800"
            >
              View all {resumes.length} resumes
            </Button>
          </div>
        )}
      </div>
    </Card>
  )
}

export default ResumeStats