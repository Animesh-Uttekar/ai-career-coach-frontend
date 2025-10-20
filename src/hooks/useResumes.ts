
import { useState, useEffect, useCallback } from 'react'
import { resumeAPI, type ResumeDetailsResponse, type ResumeListResponse } from '../services/resumeApi'

interface UseResumesOptions {
  userId: string
  autoRefresh?: boolean
  refreshInterval?: number
}

interface UseResumesReturn {
  resumes: ResumeDetailsResponse[]
  loading: boolean
  error: string | null
  uploadResume: (file: File, autoProcess?: boolean) => Promise<ResumeDetailsResponse>
  deleteResume: (resumeId: string) => Promise<void>
  refreshResumes: () => Promise<void>
  getResumeDetails: (resumeId: string) => Promise<ResumeDetailsResponse>
  processResume: (resumeId: string) => Promise<any>
}

export const useResumes = ({
  userId,
  autoRefresh = false,
  refreshInterval = 30000 
}: UseResumesOptions): UseResumesReturn => {
  const [resumes, setResumes] = useState<ResumeDetailsResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  
  const loadResumes = useCallback(async () => {
    if (!userId) return

    try {
      setError(null)
      const response: ResumeListResponse = await resumeAPI.listUserResumes(userId)
      setResumes(response.resumes)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load resumes'
      setError(errorMessage)
      console.error('Error loading resumes:', err)
    } finally {
      setLoading(false)
    }
  }, [userId])

  
  const uploadResume = useCallback(async (
    file: File, 
    autoProcess: boolean = true
  ): Promise<ResumeDetailsResponse> => {
    try {
      setError(null)
      
      
      const result = await resumeAPI.processResumeComplete(file, userId)
      
      
      await loadResumes()
      
      return result.finalDetails
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload resume'
      setError(errorMessage)
      throw err
    }
  }, [userId, loadResumes])

  
  const deleteResume = useCallback(async (resumeId: string): Promise<void> => {
    try {
      setError(null)
      await resumeAPI.deleteResume(resumeId, userId)
      
      
      setResumes(prev => prev.filter(resume => resume.resume_id !== resumeId))
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete resume'
      setError(errorMessage)
      throw err
    }
  }, [userId])

  
  const refreshResumes = useCallback(async (): Promise<void> => {
    setLoading(true)
    await loadResumes()
  }, [loadResumes])

  
  const getResumeDetails = useCallback(async (resumeId: string): Promise<ResumeDetailsResponse> => {
    try {
      setError(null)
      const details = await resumeAPI.getResumeDetails(resumeId, userId)
      
      
      setResumes(prev => prev.map(resume => 
        resume.resume_id === resumeId ? details : resume
      ))
      
      return details
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get resume details'
      setError(errorMessage)
      throw err
    }
  }, [userId])

  
  const processResume = useCallback(async (resumeId: string): Promise<any> => {
    try {
      setError(null)
      const result = await resumeAPI.processFullPipeline(resumeId, userId)
      
      
      await getResumeDetails(resumeId)
      
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to process resume'
      setError(errorMessage)
      throw err
    }
  }, [userId, getResumeDetails])

  
  useEffect(() => {
    if (userId) {
      loadResumes()
    }
  }, [userId, loadResumes])

  
  useEffect(() => {
    if (!autoRefresh || !userId) return

    const interval = setInterval(() => {
      loadResumes()
    }, refreshInterval)

    return () => clearInterval(interval)
  }, [autoRefresh, refreshInterval, loadResumes, userId])

  return {
    resumes,
    loading,
    error,
    uploadResume,
    deleteResume,
    refreshResumes,
    getResumeDetails,
    processResume
  }
}

export default useResumes