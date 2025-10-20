
import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, Eye, RotateCcw, Play, Trash2, FileText, X } from 'lucide-react'
import { Card } from '../common/ui/card'
import { Button } from '../common/ui/button'
import { Badge } from '../common/ui/badge'
import { resumeAPI, type ResumeDetailsResponse } from '../../services/resumeApi'

interface ResumeListProps {
  userId: string
  onResumeSelect?: (resume: ResumeDetailsResponse) => void
  onResumeDelete?: (resumeId: string) => void
  onResumeUpdate?: (resume: ResumeDetailsResponse) => void
  refreshTrigger?: number
  className?: string
}

export const ResumeList: React.FC<ResumeListProps> = ({
  userId,
  onResumeSelect,
  onResumeDelete,
  onResumeUpdate,
  refreshTrigger = 0,
  className = ''
}) => {
  const [resumes, setResumes] = useState<ResumeDetailsResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())

  const loadResumes = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await resumeAPI.listUserResumes(userId)
      setResumes(response.resumes)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load resumes'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (userId) {
      loadResumes()
    }
  }, [userId, refreshTrigger])

  const handleDelete = async (resumeId: string) => {
    if (!confirm('Are you sure you want to delete this resume?')) {
      return
    }

    try {
      setDeletingIds(prev => new Set([...prev, resumeId]))
      await resumeAPI.deleteResume(resumeId, userId)
      setResumes(prev => prev.filter(resume => resume.resume_id !== resumeId))
      onResumeDelete?.(resumeId)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete resume'
      alert(errorMessage)
    } finally {
      setDeletingIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(resumeId)
        return newSet
      })
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Bytes'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case 'processing':
        return <Badge className="bg-yellow-100 text-yellow-800">Processing</Badge>
      case 'pending':
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>
    }
  }

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return 'PDF'
    if (fileType.includes('image')) return 'IMG'
    return 'FILE'
  }

  if (loading) {
    return (
      <Card className={`p-4 sm:p-6 ${className}`}>
        <div className="animate-pulse space-y-3 sm:space-y-4">
          <div className="h-3 sm:h-4 bg-gray-200 rounded w-1/3 sm:w-1/4"></div>
          <div className="space-y-2 sm:space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 sm:h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={`p-4 sm:p-6 ${className}`}>
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <X className="w-12 h-12 sm:w-16 sm:h-16 mx-auto" />
          </div>
          <h3 className="text-base sm:text-lg font-medium text-red-900 mb-2">Error loading resumes</h3>
          <p className="text-sm sm:text-base text-red-600 mb-4 break-words">{error}</p>
          <Button onClick={loadResumes} className="bg-red-600 hover:bg-red-700 text-sm sm:text-base py-2 sm:py-3">
            Try Again
          </Button>
        </div>
      </Card>
    )
  }

  if (resumes.length === 0) {
    return (
      <Card className={`p-4 sm:p-6 text-center ${className}`}>
        <div className="text-gray-400 mb-4">
          <FileText className="w-12 h-12 sm:w-16 sm:h-16 mx-auto" />
        </div>
        <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No resumes uploaded</h3>
        <p className="text-sm sm:text-base text-gray-600 break-words">Upload your first resume to get started with AI-powered parsing.</p>
      </Card>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={`p-4 sm:p-6 bg-white/80 backdrop-blur-xl border-0 shadow-xl ${className}`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
          <h3 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Your Resumes ({resumes.length})
          </h3>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={loadResumes}
              size="sm"
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 shadow-lg text-xs sm:text-sm py-2 px-3 w-full sm:w-auto"
            >
              <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
              Refresh
            </Button>
          </motion.div>
        </div>

        <div className="space-y-3 sm:space-y-4 max-h-64 sm:max-h-80 lg:max-h-96 overflow-y-auto smooth-scroll">
          {resumes.map((resume, index) => (
            <motion.div
              key={resume.resume_id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-xl p-4 sm:p-6 hover:bg-white/80 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <div className="flex-shrink-0 text-lg sm:text-xl">
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-2 mb-2">
                      <h4 className="font-medium text-gray-900 break-words text-sm sm:text-base">
                        {resume.filename}
                      </h4>
                      {getStatusBadge(resume.processing_status)}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-1 sm:space-y-0 text-xs sm:text-sm text-gray-600">
                      <span>{formatFileSize(0)}</span>
                      <span className="break-words">Uploaded {formatDate(resume.created_at)}</span>
                      {resume.structured_data?.name && (
                        <span className="text-blue-600 font-medium break-words">
                          {resume.structured_data.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 sm:ml-4 w-full sm:w-auto">
                  {resume.processing_status === 'completed' && (
                    <>
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
                        <Button
                          size="sm"
                          onClick={() => onResumeSelect?.(resume)}
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white border-0 shadow-md text-xs sm:text-sm w-full sm:w-auto py-1.5 px-2 sm:py-2 sm:px-3"
                        >
                          <Eye className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          View
                        </Button>
                      </motion.div>
                      
                      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
                        <Button
                          size="sm"
                          onClick={() => onResumeUpdate?.(resume)}
                          className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-0 shadow-md text-xs sm:text-sm w-full sm:w-auto py-1.5 px-2 sm:py-2 sm:px-3"
                        >
                          <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                          Update
                        </Button>
                      </motion.div>
                    </>
                  )}
                  
                  {resume.processing_status === 'pending' && (
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex-1 sm:flex-none">
                      <Button
                        size="sm"
                        onClick={() => resumeAPI.processFullPipeline(resume.resume_id, userId)}
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white border-0 shadow-md text-xs sm:text-sm w-full sm:w-auto py-1.5 px-2 sm:py-2 sm:px-3"
                      >
                        <Play className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        Process
                      </Button>
                    </motion.div>
                  )}
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      size="sm"
                      onClick={() => handleDelete(resume.resume_id)}
                      disabled={deletingIds.has(resume.resume_id)}
                      className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 shadow-md text-xs sm:text-sm py-1.5 px-2 sm:py-2 sm:px-3"
                    >
                      {deletingIds.has(resume.resume_id) ? (
                        <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      )}
                    </Button>
                  </motion.div>
                </div>
              </div>

              {}
              {resume.processing_status === 'completed' && resume.structured_data && (
                <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600">
                    {resume.structured_data.experience?.length > 0 && (
                      <div className="flex items-center space-x-1 bg-blue-50 px-2 py-1 rounded-lg">
                        <span className="font-medium">{resume.structured_data.experience.length}</span>
                        <span>jobs</span>
                      </div>
                    )}
                    {resume.structured_data.education?.length > 0 && (
                      <div className="flex items-center space-x-1 bg-green-50 px-2 py-1 rounded-lg">
                        <span className="font-medium">{resume.structured_data.education.length}</span>
                        <span>degrees</span>
                      </div>
                    )}
                    {resume.structured_data.skills && resume.structured_data.skills.length > 0 && (
                      <div className="flex items-center space-x-1 bg-purple-50 px-2 py-1 rounded-lg">
                        <span className="font-medium">{resume.structured_data.skills.length}</span>
                        <span>skills</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </Card>
    </motion.div>
  )
}

export default ResumeList