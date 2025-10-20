
import React, { useState, useEffect } from 'react'
import { ScreenLayout } from '../layouts/ScreenLayout'
import { JobSearchForm } from '../jobs/JobSearchForm'
import { JobsList } from '../jobs/JobsList'
import { Card } from '../common/ui/card'
import { Button } from '../common/ui/button'
import { Badge } from '../common/ui/badge'
import { Tabs } from '../common/ui/tabs'
import { 
  Search, 
  Target, 
  Briefcase, 
  User,
  FileText,
  AlertCircle,
  Sparkles,
  ExternalLink,
  MapPin
} from 'lucide-react'
import { useJobs } from '../../hooks/useJobs'
import { useAuth } from '../../hooks/useAuth'
import { useResumes } from '../../hooks/useResumes'
import type { JobSearchParams, JobListing } from '../../services/jobsApi'

export const JobsScreen: React.FC = () => {
  const { user } = useAuth()
  const { resumes } = useResumes({ userId: user?.id || '' })
  const {
    jobs,
    metadata,
    loading,
    error,
    serviceInfo,
    searchJobs,
    getRecommendations,
    quickSearch,
    clearJobs,
    openJobApplication
  } = useJobs()

  const [activeTab, setActiveTab] = useState<'search' | 'recommendations'>('search')
  const [selectedResume, setSelectedResume] = useState<string>('')
  const [quickSearchLocation, setQuickSearchLocation] = useState<string>('')

  
  useEffect(() => {
    if (resumes.length > 0 && !selectedResume) {
      setSelectedResume(resumes[0].id)
    }
  }, [resumes, selectedResume])

  const handleSearch = (params: JobSearchParams) => {
    console.log('JobsScreen - handleSearch called with params:', params)
    setActiveTab('search')
    console.log('JobsScreen - About to call searchJobs')
    searchJobs(params)
  }

  const handleGetRecommendations = async () => {
    if (!user) return

    setActiveTab('recommendations')
    
    await getRecommendations({
      user_id: user.id,
      resume_id: selectedResume || undefined,
      location_preference: undefined,
      include_resume_skills: true,
      include_conversation_insights: true
    })
  }

  const handleJobApply = (job: JobListing) => {
    console.log('Applying to job:', job.title, 'at', job.company)
    openJobApplication(job.apply_url)
  }

  const handlePageChange = (page: number) => {
    
    if (activeTab === 'search' && metadata) {
      const searchParams: JobSearchParams = {
        keywords: metadata.search_keywords,
        location: metadata.search_location,
        page,
        results_per_page: metadata.results_per_page
      }
      searchJobs(searchParams)
    }
  }

  const handleQuickSearch = async (query: string) => {
    console.log('JobsScreen - handleQuickSearch called with query:', query, 'location:', quickSearchLocation)
    setActiveTab('search')
    console.log('JobsScreen - About to call quickSearch')
    await quickSearch(query, quickSearchLocation || undefined)
  }

  
  const isServiceConfigured = serviceInfo?.configured ?? false

  return (
    <ScreenLayout>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          
          {}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full">
              <Briefcase className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Job Search
              </h1>
              <p className="text-lg text-gray-600 mt-2">
                Find your next career opportunity
              </p>
            </div>
          </div>

          {}
          {!isServiceConfigured && (
            <Card className="p-4 border-orange-200 bg-orange-50">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-orange-800">
                    Job Search Service Unavailable
                  </p>
                  <p className="text-sm text-orange-700">
                    The job search service is not configured. Please contact your administrator 
                    to set up Adzuna API credentials.
                  </p>
                </div>
              </div>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {}
            <div className="lg:col-span-1 space-y-6">
              
              {}
              <Card className="p-4 sm:p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-600" />
                  Quick Actions
                </h3>
                
                <div className="space-y-3">
                  {}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">
                      Location (optional)
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input
                        type="text"
                        value={quickSearchLocation}
                        onChange={(e) => setQuickSearchLocation(e.target.value)}
                        placeholder="e.g., London, Manchester, Remote"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
                      />
                    </div>
                  </div>

                  {}
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Quick searches:</p>
                    <div className="flex flex-wrap gap-2">
                      {['React Developer', 'Data Analyst', 'Product Manager', 'UX Designer'].map((query) => (
                        <Button
                          key={query}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickSearch(query)}
                          disabled={!isServiceConfigured}
                          className="text-xs"
                        >
                          {query}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {}
                  {user && resumes.length > 0 && (
                    <div className="pt-3 border-t border-gray-200">
                      <div className="space-y-3">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-gray-700">
                            Get personalized recommendations:
                          </label>
                          <select
                            value={selectedResume}
                            onChange={(e) => setSelectedResume(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {resumes.map((resume) => (
                              <option key={resume.id} value={resume.id}>
                                {resume.filename}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <Button
                          onClick={handleGetRecommendations}
                          disabled={!isServiceConfigured || !selectedResume}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Get Recommendations
                        </Button>
                      </div>
                    </div>
                  )}

                  {!user && (
                    <div className="pt-3 border-t border-gray-200">
                      <p className="text-sm text-gray-600 text-center">
                        <User className="w-4 h-4 inline mr-1" />
                        Sign in for personalized job recommendations
                      </p>
                    </div>
                  )}
                </div>
              </Card>

              {}
              <JobSearchForm
                onSearch={handleSearch}
                loading={loading}
                initialKeywords={[]}
              />
            </div>

            {}
            <div className="lg:col-span-2">
              
              {}
              <div className="mb-6">
                <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab('search')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'search'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Search className="w-4 h-4 inline mr-2" />
                    Search Results
                  </button>
                  <button
                    onClick={() => setActiveTab('recommendations')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      activeTab === 'recommendations'
                        ? 'bg-white text-green-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Target className="w-4 h-4 inline mr-2" />
                    Recommendations
                  </button>
                </div>
              </div>

              {}
              <div className="space-y-6">
                
                {}
                {(jobs.length > 0 || loading || error) && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {activeTab === 'recommendations' && (
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          <Sparkles className="w-3 h-3 mr-1" />
                          Personalized
                        </Badge>
                      )}
                      {metadata?.search_keywords && (
                        <Badge variant="outline">
                          Keywords: {metadata.search_keywords.join(', ')}
                        </Badge>
                      )}
                    </div>
                    
                    {jobs.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearJobs}
                        className="text-gray-600"
                      >
                        Clear Results
                      </Button>
                    )}
                  </div>
                )}

                {}
                <JobsList
                  jobs={jobs}
                  metadata={metadata}
                  loading={loading}
                  error={error}
                  onJobApply={handleJobApply}
                  onPageChange={handlePageChange}
                />

                {}
                {serviceInfo && (
                  <Card className="p-4 bg-gray-50 border-dashed">
                    <div className="text-center text-xs text-gray-500 space-y-1">
                      <p>Powered by {serviceInfo.service_name}</p>
                      <p>Status: {serviceInfo.status}</p>
                      <div className="flex items-center justify-center">
                        <ExternalLink className="w-3 h-3 mr-1" />
                        Job applications redirect to external partner sites
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ScreenLayout>
  )
}

export default JobsScreen