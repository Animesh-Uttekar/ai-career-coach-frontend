
import React from 'react'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../common/ui/dialog'
import { Badge } from '../common/ui/badge'
import { Button } from '../common/ui/button'
import { 
  MapPin, 
  DollarSign, 
  Calendar, 
  ExternalLink, 
  Building2,
  Clock,
  Briefcase,
  Target,
  TrendingUp,
  Zap,
  Star,
  CheckCircle,
  AlertCircle,
  Info,
  X,
  User,
  Globe
} from 'lucide-react'
import type { JobListing } from '../../services/jobsApi'

interface JobDetailsModalProps {
  job: JobListing | null
  isOpen: boolean
  onClose: () => void
  onApply?: (job: JobListing) => void
  showMatchDetails?: boolean
}

export const JobDetailsModal: React.FC<JobDetailsModalProps> = ({
  job,
  isOpen,
  onClose,
  onApply,
  showMatchDetails = true
}) => {
  if (!job) return null

  const handleApply = () => {
    onApply?.(job)
    if (job.apply_url) {
      window.open(job.apply_url, '_blank', 'noopener,noreferrer')
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Not specified'
    
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { 
        year: 'numeric',
        month: 'long', 
        day: 'numeric',
        weekday: 'long'
      })
    } catch {
      return dateString
    }
  }

  const getMatchLevelColor = (level?: string) => {
    switch (level) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-300'
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-300'
      case 'fair':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300'
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-300'
      default:
        return 'bg-gray-100 text-gray-600 border-gray-300'
    }
  }

  const getMatchLevelIcon = (level?: string) => {
    switch (level) {
      case 'excellent':
        return <Star className="w-4 h-4" />
      case 'good':
        return <CheckCircle className="w-4 h-4" />
      case 'fair':
        return <Info className="w-4 h-4" />
      case 'low':
        return <AlertCircle className="w-4 h-4" />
      default:
        return <Target className="w-4 h-4" />
    }
  }

  const getProbabilityColor = (probability?: number) => {
    if (!probability) return 'text-gray-600'
    if (probability >= 80) return 'text-green-600'
    if (probability >= 65) return 'text-blue-600'
    if (probability >= 50) return 'text-yellow-600'
    return 'text-gray-600'
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl sm:text-2xl font-bold text-gray-900 break-words">
                {job.title}
              </DialogTitle>
              <div className="flex items-center mt-2 text-base sm:text-lg text-gray-700">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-gray-500" />
                <span className="font-medium">{job.company}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2 flex-shrink-0">
              {job.match_level && showMatchDetails && (
                <Badge className={`${getMatchLevelColor(job.match_level)} border text-xs sm:text-sm`}>
                  {getMatchLevelIcon(job.match_level)}
                  <span className="ml-1 sm:ml-2 capitalize">{job.match_level} Match</span>
                </Badge>
              )}
              
              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs sm:text-sm">
                {job.source}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6 p-4 sm:p-6">
          {}
          {showMatchDetails && (job.interview_probability !== undefined || job.match_score !== undefined) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
              {job.interview_probability !== undefined && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Interview Probability</span>
                    <div className={`text-2xl font-bold ${getProbabilityColor(job.interview_probability)}`}>
                      {Math.round(job.interview_probability)}%
                    </div>
                  </div>
                </div>
              )}
              
              {job.match_score !== undefined && (
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-full">
                    <Target className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">Overall Match Score</span>
                    <div className="text-2xl font-bold text-purple-600">
                      {Math.round(job.match_score * 100)}%
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {}
            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-700">Location</div>
                <div className="text-sm text-gray-600 break-words">
                  {job.location.formatted || 'Not specified'}
                </div>
              </div>
            </div>

            {}
            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <DollarSign className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-700">Salary</div>
                <div className="text-sm font-medium text-green-700">
                  {job.salary.display}
                </div>
              </div>
            </div>

            {}
            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <Briefcase className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-700">Contract</div>
                <div className="text-sm text-gray-600 capitalize">
                  {job.contract_type || 'Not specified'}
                  {job.contract_time && (
                    <div className="text-xs text-gray-500 capitalize">
                      {job.contract_time.replace('_', ' ')}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {}
            <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <div className="text-sm font-medium text-gray-700">Posted</div>
                <div className="text-sm text-gray-600">
                  {formatDate(job.posted_date)}
                </div>
              </div>
            </div>
          </div>

          {}
          {showMatchDetails && job.match_reasons && job.match_reasons.length > 0 && (
            <div className="p-3 sm:p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center mb-3">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-yellow-500" />
                Why this job matches you:
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {job.match_reasons.map((reason, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-500 flex-shrink-0" />
                    <span className="text-sm text-gray-700">{reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Job Description</h3>
            <div className="max-w-none">
              <div className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-wrap">
                {job.description}
              </div>
            </div>
          </div>

          {}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {}
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-gray-900">Job Details</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Job ID:</span>
                  <span className="text-sm font-medium text-gray-900">{job.id}</span>
                </div>
                {job.category && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Category:</span>
                    <Badge variant="secondary" className="text-xs">
                      {job.category}
                    </Badge>
                  </div>
                )}
                {job.contract_time && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Schedule:</span>
                    <span className="text-sm font-medium text-gray-900 capitalize">
                      {job.contract_time.replace('_', ' ')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {}
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-gray-900">Location Details</h4>
              <div className="space-y-2">
                {job.location.display_name && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Display Name:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {job.location.display_name}
                    </span>
                  </div>
                )}
                {job.location.area && job.location.area.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Region:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {job.location.area.join(' → ')}
                    </span>
                  </div>
                )}
                {job.location.latitude && job.location.longitude && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Coordinates:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {job.location.latitude.toFixed(4)}, {job.location.longitude.toFixed(4)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {}
          {showMatchDetails && job.score_breakdown && Object.keys(job.score_breakdown).length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm sm:text-base font-semibold text-gray-900">Match Score Breakdown</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {Object.entries(job.score_breakdown).map(([category, score]) => (
                  <div key={category} className="p-2 sm:p-3 bg-gray-50 rounded-lg">
                    <div className="text-xs text-gray-600 capitalize mb-1">
                      {category.replace('_', ' ')}
                    </div>
                    <div className="text-base sm:text-lg font-bold text-gray-900">
                      {Math.round((score as number) * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
            <Button 
              onClick={handleApply}
              className={`flex-1 text-white px-4 sm:px-8 py-2 sm:py-3 text-base sm:text-lg ${
                job.match_level === 'excellent' 
                  ? 'bg-green-600 hover:bg-green-700' 
                  : job.match_level === 'good'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
              disabled={!job.apply_url}
            >
              <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Apply for this Job
            </Button>
            
            <Button 
              variant="outline" 
              onClick={onClose}
              className="px-4 sm:px-8 py-2 sm:py-3"
            >
              Close
            </Button>
          </div>

          <div className="text-center text-xs text-gray-500 pt-2 pb-4">
            <Clock className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1" />
            Clicking "Apply for this Job" will redirect you to the external job portal
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default JobDetailsModal