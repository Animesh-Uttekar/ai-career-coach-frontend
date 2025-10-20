
import React, { useState } from 'react'
import { Card } from '../common/ui/card'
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
} from 'lucide-react'
import type { JobListing } from '../../services/jobsApi'

interface IntelligentJobCardProps {
  job: JobListing
  onApply?: (job: JobListing) => void
  onViewDetails?: (job: JobListing) => void
  className?: string
  showMatchDetails?: boolean
}

export const IntelligentJobCard: React.FC<IntelligentJobCardProps> = ({ 
  job, 
  onApply,
  onViewDetails,
  className = '',
  showMatchDetails = true
}) => {
  const handleApply = () => {
    onApply?.(job)
    if (job.apply_url) {
      window.open(job.apply_url, '_blank', 'noopener,noreferrer')
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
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
        return <Star className="w-3 h-3" />
      case 'good':
        return <CheckCircle className="w-3 h-3" />
      case 'fair':
        return <Info className="w-3 h-3" />
      case 'low':
        return <AlertCircle className="w-3 h-3" />
      default:
        return <Target className="w-3 h-3" />
    }
  }

  const getProbabilityColor = (probability?: number) => {
    if (!probability) return 'text-gray-600'
    if (probability >= 80) return 'text-green-600'
    if (probability >= 65) return 'text-blue-600'
    if (probability >= 50) return 'text-yellow-600'
    return 'text-gray-600'
  }

  const getCardBorderColor = (level?: string) => {
    switch (level) {
      case 'excellent':
        return 'border-l-green-500'
      case 'good':
        return 'border-l-blue-500'
      case 'fair':
        return 'border-l-yellow-500'
      case 'low':
        return 'border-l-gray-400'
      default:
        return 'border-l-blue-500'
    }
  }

  return (
    <Card className={`p-4 sm:p-6 hover:shadow-lg transition-all duration-200 border-l-4 ${getCardBorderColor(job.match_level)} ${className}`}>
      <div className="space-y-4">
        {}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 break-words line-clamp-2">
              {job.title}
            </h3>
            <div className="flex items-center mt-1 text-gray-600">
              <Building2 className="w-4 h-4 mr-1 flex-shrink-0" />
              <span className="break-words">{job.company}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-shrink-0">
            {}
            {job.match_level && showMatchDetails && (
              <Badge className={`${getMatchLevelColor(job.match_level)} border text-xs`}>
                {getMatchLevelIcon(job.match_level)}
                <span className="ml-1 capitalize">{job.match_level} Match</span>
              </Badge>
            )}
            
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {job.source}
            </Badge>
          </div>
        </div>

        {}
        {showMatchDetails && (job.interview_probability !== undefined || job.match_score !== undefined) && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            {job.interview_probability !== undefined && (
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <div>
                  <span className="text-sm font-medium text-gray-700">Interview Probability</span>
                  <div className={`text-lg font-bold ${getProbabilityColor(job.interview_probability)}`}>
                    {Math.round(job.interview_probability)}%
                  </div>
                </div>
              </div>
            )}
            
            {job.match_score !== undefined && (
              <div className="flex items-center space-x-2">
                <Target className="w-4 h-4 text-purple-600" />
                <div className="text-right">
                  <span className="text-sm font-medium text-gray-700">Match Score</span>
                  <div className="text-lg font-bold text-purple-600">
                    {Math.round(job.match_score * 100)}%
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {}
        {showMatchDetails && job.match_reasons && job.match_reasons.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700 flex items-center">
              <Zap className="w-4 h-4 mr-1 text-yellow-500" />
              Why this matches you:
            </h4>
            <div className="space-y-1">
              {job.match_reasons.slice(0, 3).map((reason, index) => (
                <div key={index} className="flex items-start space-x-2 text-sm text-gray-600">
                  <CheckCircle className="w-3 h-3 mt-0.5 text-green-500 flex-shrink-0" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {}
          {job.location.formatted && (
            <div className="flex items-center text-gray-600">
              <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-gray-400" />
              <span className="break-words">{job.location.formatted}</span>
            </div>
          )}

          {}
          <div className="flex items-center text-gray-600">
            <DollarSign className="w-4 h-4 mr-2 flex-shrink-0 text-gray-400" />
            <span className="break-words font-medium text-green-700">
              {job.salary.display}
            </span>
          </div>

          {}
          {job.contract_type && (
            <div className="flex items-center text-gray-600">
              <Briefcase className="w-4 h-4 mr-2 flex-shrink-0 text-gray-400" />
              <span className="capitalize">{job.contract_type}</span>
              {job.contract_time && (
                <span className="ml-1">• {job.contract_time}</span>
              )}
            </div>
          )}

          {}
          {job.posted_date && (
            <div className="flex items-center text-gray-600">
              <Calendar className="w-4 h-4 mr-2 flex-shrink-0 text-gray-400" />
              <span>Posted {formatDate(job.posted_date)}</span>
            </div>
          )}
        </div>

        {}
        {job.category && (
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">
              {job.category}
            </Badge>
          </div>
        )}

        {}
        <div className="space-y-2">
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
            {job.description}
          </p>
        </div>

        {}
        <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-gray-100">
          <Button 
            onClick={() => onViewDetails?.(job)}
            variant="outline"
            className="flex-1 sm:flex-none border-blue-200 text-blue-700 hover:bg-blue-50 px-6 py-2"
          >
            <Info className="w-4 h-4 mr-2" />
            View Details
          </Button>
          
          <Button 
            onClick={handleApply}
            className={`flex-1 sm:flex-none text-white px-6 py-2 ${
              job.match_level === 'excellent' 
                ? 'bg-green-600 hover:bg-green-700' 
                : job.match_level === 'good'
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            disabled={!job.apply_url}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Apply Now
          </Button>
        </div>
        
        <div className="text-center text-xs text-gray-500 pt-1">
          <Clock className="w-3 h-3 inline mr-1" />
          Click "View Details" for full job information
        </div>
      </div>
    </Card>
  )
}

export default IntelligentJobCard