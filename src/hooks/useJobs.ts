
import { useState, useCallback, useEffect } from 'react'
import { jobsApi } from '../services/jobsApi'
import type { 
  JobSearchParams, 
  JobListing, 
  JobSearchMetadata,
  JobRecommendationParams,
  ServiceInfo 
} from '../services/jobsApi'

export interface UseJobsState {
  jobs: JobListing[]
  metadata: JobSearchMetadata | null
  loading: boolean
  error: string | null
  serviceInfo: ServiceInfo | null
}

export interface UseJobsActions {
  searchJobs: (params: JobSearchParams) => Promise<void>
  getRecommendations: (params: JobRecommendationParams) => Promise<void>
  getIntelligentRecommendations: (params: JobRecommendationParams) => Promise<void>
  quickSearch: (query: string, location?: string) => Promise<void>
  clearJobs: () => void
  openJobApplication: (applyUrl: string) => void
  checkServiceStatus: () => Promise<void>
}

export function useJobs(): UseJobsState & UseJobsActions {
  const [state, setState] = useState<UseJobsState>({
    jobs: [],
    metadata: null,
    loading: false,
    error: null,
    serviceInfo: null
  })

  const setLoading = useCallback((loading: boolean) => {
    setState(prev => ({ ...prev, loading, error: loading ? null : prev.error }))
  }, [])

  const setError = useCallback((error: string | null) => {
    setState(prev => ({ ...prev, error, loading: false }))
  }, [])

  const setJobs = useCallback((jobs: JobListing[], metadata: JobSearchMetadata) => {
    setState(prev => ({ ...prev, jobs, metadata, loading: false, error: null }))
  }, [])

  const setServiceInfo = useCallback((serviceInfo: ServiceInfo) => {
    setState(prev => ({ ...prev, serviceInfo }))
  }, [])

  const searchJobs = useCallback(async (params: JobSearchParams) => {
    console.log('useJobs - searchJobs called with params:', params)
    setLoading(true)
    try {
      console.log('useJobs - About to call jobsApi.searchJobs')
      const response = await jobsApi.searchJobs(params)
      console.log('useJobs - Got response from jobsApi:', response)
      
      if (response.success) {
        console.log('useJobs - Search successful, setting jobs:', response.jobs.length, 'jobs')
        setJobs(response.jobs, response.metadata)
      } else {
        console.log('useJobs - Search failed with message:', response.message)
        setError(response.message || 'Job search failed')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to search jobs'
      console.error('useJobs - Search error:', error)
      setError(errorMessage)
    }
  }, [setLoading, setJobs, setError])

  const getRecommendations = useCallback(async (params: JobRecommendationParams) => {
    setLoading(true)
    try {
      console.log('useJobs - getRecommendations called with params:', params)
      const response = await jobsApi.getJobRecommendations(params)
      console.log('useJobs - Regular recommendations response:', response)
      
      if (response.success && response.jobs.length > 0) {
        setJobs(response.jobs, response.metadata)
      } else if (response.success && response.jobs.length === 0) {
        console.log('useJobs - Regular recommendations also returned 0 jobs, treating as fallback case')
        throw new Error('No regular recommendations found - will try fallback search')
      } else {
        setError(response.message || 'Failed to get recommendations')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get job recommendations'
      console.error('useJobs - Error in getRecommendations:', error)
      
      
      if (errorMessage.includes('No regular recommendations found')) {
        console.log('useJobs - Re-throwing no regular recommendations error for final fallback')
        throw error
      }
      
      setError(errorMessage)
    }
  }, [setLoading, setJobs, setError])

  const getIntelligentRecommendations = useCallback(async (params: JobRecommendationParams) => {
    console.log('useJobs - getIntelligentRecommendations called with params:', params)
    setLoading(true)
    try {
      console.log('useJobs - About to call jobsApi.getIntelligentRecommendations')
      const response = await jobsApi.getIntelligentRecommendations(params)
      console.log('useJobs - Got response from jobsApi:', response)
      
      if (response.success && response.jobs.length > 0) {
        console.log('useJobs - Recommendations successful, setting jobs:', response.jobs.length, 'jobs')
        setJobs(response.jobs, response.metadata)
      } else if (response.success && response.jobs.length === 0) {
        console.log('useJobs - Intelligent recommendations returned 0 jobs, treating as fallback case')
        throw new Error('No intelligent matches found - will try fallback')
      } else {
        console.log('useJobs - Recommendations failed with message:', response.message)
        setError(response.message || 'Failed to get intelligent recommendations')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get intelligent job recommendations'
      console.error('useJobs - Error in getIntelligentRecommendations:', error)
      
      
      if (errorMessage.includes('No intelligent matches found')) {
        console.log('useJobs - Re-throwing no matches error for component fallback')
        throw error
      }
      
      setError(errorMessage)
    }
  }, [setLoading, setJobs, setError])

  const quickSearch = useCallback(async (query: string, location?: string) => {
    console.log('useJobs - quickSearch called with query:', query, 'location:', location)
    setLoading(true)
    try {
      console.log('useJobs - About to call jobsApi.quickSearch')
      const response = await jobsApi.quickSearch(query, location, 15)
      console.log('useJobs - Quick search response:', response)
      
      if (response.success) {
        console.log('useJobs - Quick search successful, jobs:', response.jobs.length)
        
        const metadata: JobSearchMetadata = {
          total_results: response.jobs.length,
          page: 1,
          results_per_page: response.jobs.length,
          search_keywords: [query],
          search_location: location,
          api_response_time: new Date().toISOString()
        }
        setJobs(response.jobs, metadata)
      } else {
        console.log('useJobs - Quick search failed with message:', response.message)
        setError(response.message || 'Quick search failed')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Quick search failed'
      console.error('useJobs - Quick search error:', error)
      setError(errorMessage)
    }
  }, [setLoading, setJobs, setError])

  const clearJobs = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      jobs: [], 
      metadata: null, 
      error: null 
    }))
  }, [])

  const openJobApplication = useCallback((applyUrl: string) => {
    jobsApi.openJobApplication(applyUrl)
  }, [])

  const checkServiceStatus = useCallback(async () => {
    try {
      console.log('useJobs - Checking service status...')
      const serviceInfo = await jobsApi.getServiceInfo()
      console.log('useJobs - Service info received:', serviceInfo)
      setServiceInfo(serviceInfo)
    } catch (error) {
      console.error('useJobs - Failed to check service status:', error)
      console.error('useJobs - Error details:', error.message, error.stack)
      setServiceInfo({
        service_name: 'Adzuna Job Search',
        configured: false,
        status: 'error',
        additional_info: { error: error.message }
      })
    }
  }, [setServiceInfo])

  
  useEffect(() => {
    checkServiceStatus()
  }, [checkServiceStatus])

  return {
    ...state,
    searchJobs,
    getRecommendations,
    getIntelligentRecommendations,
    quickSearch,
    clearJobs,
    openJobApplication,
    checkServiceStatus
  }
}

export default useJobs