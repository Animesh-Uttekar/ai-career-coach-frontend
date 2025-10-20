
import React, { useState } from 'react'
import { IntelligentJobCard } from './IntelligentJobCard'
import { JobDetailsModal } from './JobDetailsModal'
import { Button } from '../common/ui/button'
import { Badge } from '../common/ui/badge'
import { 
  ChevronLeft, 
  ChevronRight, 
  Briefcase, 
  MapPin,
  Search,
  ExternalLink,
  AlertCircle
} from 'lucide-react'
import type { JobListing, JobSearchMetadata } from '../../services/jobsApi'

interface JobsListProps {
  jobs: JobListing[]
  metadata: JobSearchMetadata | null
  loading?: boolean
  error?: string | null
  onJobApply?: (job: JobListing) => void
  onPageChange?: (page: number) => void
  className?: string
}

export const JobsList: React.FC<JobsListProps> = ({
  jobs,
  metadata,
  loading = false,
  error = null,
  onJobApply,
  onPageChange,
  className = ''
}) => {
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const totalPages = metadata ? Math.ceil(metadata.total_results / metadata.results_per_page) : 1
  const currentPage = metadata?.page || 1

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange?.(page)
    }
  }

  const handleViewDetails = (job: JobListing) => {
    setSelectedJob(job)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedJob(null)
  }

  
  if (loading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="text-center py-8">
          <div className="inline-flex items-center text-blue-600">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-lg">Searching for jobs...</span>
          </div>
        </div>
        
        {}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-6 animate-pulse">
              <div className="space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  
  if (error) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="inline-flex flex-col items-center text-red-600 space-y-3">
          <AlertCircle className="w-12 h-12" />
          <div className="space-y-1">
            <h3 className="text-lg font-medium">Search Failed</h3>
            <p className="text-sm text-gray-600 max-w-md">
              {error}
            </p>
          </div>
        </div>
      </div>
    )
  }

  
  if (!jobs || jobs.length === 0) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="inline-flex flex-col items-center text-gray-500 space-y-4">
          <Search className="w-16 h-16 text-gray-300" />
          <div className="space-y-2">
            <h3 className="text-xl font-medium text-gray-900">No Jobs Found</h3>
            <p className="text-gray-600 max-w-md">
              {metadata?.search_keywords?.length ? 
                "Try adjusting your search keywords or location filters." :
                "Start by entering some keywords or location to find relevant jobs."
              }
            </p>
          </div>
          
          {metadata?.search_keywords && metadata.search_keywords.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-gray-500">Searched for:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {metadata.search_keywords.map((keyword, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {}
      {metadata && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 border-b border-gray-200">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-gray-900">
              Job Results
            </h3>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center">
                <Briefcase className="w-4 h-4 mr-1" />
                {metadata.total_results.toLocaleString()} jobs found
              </span>
              {metadata.search_location && (
                <span className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {metadata.search_location}
                </span>
              )}
            </div>
          </div>
          
          {metadata.search_keywords && metadata.search_keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {metadata.search_keywords.map((keyword, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {keyword}
                </Badge>
              ))}
            </div>
          )}
        </div>
      )}

      {}
      <div className="space-y-4">
        {jobs.map((job) => (
          <IntelligentJobCard
            key={job.id}
            job={job}
            onApply={onJobApply}
            onViewDetails={handleViewDetails}
            showMatchDetails={!!job.match_score}
          />
        ))}
      </div>

      {}
      {metadata && totalPages > 1 && (
        <div className="flex items-center justify-between py-6 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            Showing page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-3"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            
            {}
            <div className="hidden sm:flex items-center space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className="w-8 h-8 p-0"
                  >
                    {pageNum}
                  </Button>
                )
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="px-3"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {}
      <div className="text-center py-4 text-xs text-gray-500 border-t border-gray-100">
        <div className="flex items-center justify-center">
          <ExternalLink className="w-3 h-3 mr-1" />
          Job applications redirect to external partner sites
        </div>
      </div>

      {}
      <JobDetailsModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onApply={onJobApply}
        showMatchDetails={!!selectedJob?.match_score}
      />
    </div>
  )
}

export default JobsList