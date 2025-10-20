
import React from 'react'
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
  Briefcase
} from 'lucide-react'
import type { JobListing } from '../../services/jobsApi'

interface JobCardProps {
  job: JobListing
  onApply?: (job: JobListing) => void
  className?: string
}

export const JobCard: React.FC<JobCardProps> = ({ 
  job, 
  onApply,
  className = '' 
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

  return (
    <Card className={`p-4 sm:p-6 hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500 ${className}`}>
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
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              {job.source}
            </Badge>
          </div>
        </div>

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
            onClick={handleApply}
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
            disabled={!job.apply_url}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Apply Now
          </Button>
          
          <div className="flex items-center text-xs text-gray-500 justify-center sm:justify-start">
            <Clock className="w-3 h-3 mr-1" />
            Redirects to external job portal
          </div>
        </div>
      </div>
    </Card>
  )
}

export default JobCard