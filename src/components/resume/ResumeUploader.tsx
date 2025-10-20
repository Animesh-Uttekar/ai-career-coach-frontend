
import React, { useState, useCallback } from 'react'
import { Card } from '../common/ui/card'
import { Button } from '../common/ui/button'
import { Progress } from '../common/ui/progress'
import { Badge } from '../common/ui/badge'
import { Upload, FileText, Check, X, Zap } from 'lucide-react'
import { resumeAPI, type ResumeUploadResponse, type ResumeDetailsResponse } from '../../services/resumeApi'

interface ResumeUploaderProps {
  userId: string
  onUploadComplete?: (result: ResumeDetailsResponse) => void
  onUploadError?: (error: string) => void
  maxFileSize?: number 
  acceptedTypes?: string[]
  className?: string
  isUpdate?: boolean
  existingResumeId?: string
}

type UploadStatus = 'idle' | 'uploading' | 'processing' | 'completed' | 'error'

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  userId,
  onUploadComplete,
  onUploadError,
  maxFileSize = 10,
  acceptedTypes = ['.pdf', '.png', '.jpg', '.jpeg'],
  className = '',
  isUpdate = false,
  existingResumeId
}) => {
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [processingDetails, setProcessingDetails] = useState<string>('')

  const validateFile = (file: File): string | null => {
    
    if (file.size > maxFileSize * 1024 * 1024) {
      return `File size must be less than ${maxFileSize}MB`
    }

    
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!acceptedTypes.includes(fileExtension)) {
      return `File type must be one of: ${acceptedTypes.join(', ')}`
    }

    return null
  }

  const handleFileSelect = useCallback(async (file: File) => {
    const validationError = validateFile(file)
    if (validationError) {
      setError(validationError)
      onUploadError?.(validationError)
      return
    }

    setUploadedFile(file)
    setError(null)
    setStatus('uploading')
    setProgress(10)
    setProcessingDetails('Uploading file...')

    try {
      
      const result = await resumeAPI.processResumeComplete(file, userId)
      
      setProgress(100)
      setStatus('completed')
      setProcessingDetails('Resume processed successfully!')
      
      onUploadComplete?.(result.finalDetails)
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Upload failed'
      setError(errorMessage)
      setStatus('error')
      setProcessingDetails('')
      onUploadError?.(errorMessage)
    }
  }, [userId, maxFileSize, acceptedTypes, onUploadComplete, onUploadError])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)
    if (files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [handleFileSelect])

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileSelect(files[0])
    }
  }, [handleFileSelect])

  const resetUploader = () => {
    setStatus('idle')
    setProgress(0)
    setError(null)
    setUploadedFile(null)
    setProcessingDetails('')
  }

  const getStatusColor = () => {
    switch (status) {
      case 'completed': return 'bg-green-50 border-green-200'
      case 'error': return 'bg-red-50 border-red-200'
      case 'uploading':
      case 'processing': return 'bg-blue-50 border-blue-200'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'uploading': return <Badge className="bg-blue-100 text-blue-800">Uploading</Badge>
      case 'processing': return <Badge className="bg-yellow-100 text-yellow-800">Processing</Badge>
      case 'completed': return <Badge className="bg-green-100 text-green-800">Completed</Badge>
      case 'error': return <Badge className="bg-red-100 text-red-800">Error</Badge>
      default: return null
    }
  }

  return (
    <Card className={`p-4 sm:p-6 ${getStatusColor()} ${className}`}>
      <div className="space-y-4">
        {}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            Resume Upload
          </h3>
          {getStatusBadge()}
        </div>

        {}
        {status === 'idle' && (
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center hover:border-gray-400 transition-colors cursor-pointer touch-manipulation"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => document.getElementById('resume-file-input')?.click()}
          >
            <div className="space-y-3 sm:space-y-4">
              <div className="text-gray-400">
                <Upload className="w-12 h-12 sm:w-16 sm:h-16 mx-auto" />
              </div>
              <div className="text-base sm:text-lg font-medium text-gray-600 break-words">
                Drop your resume here or tap to browse
              </div>
              <div className="text-xs sm:text-sm text-gray-500 break-words">
                Supports {acceptedTypes.join(', ')} files up to {maxFileSize}MB
              </div>
            </div>
            <input
              id="resume-file-input"
              type="file"
              className="hidden"
              accept={acceptedTypes.join(',')}
              onChange={handleFileInput}
            />
          </div>
        )}

        {}
        {(status === 'uploading' || status === 'processing') && (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="text-blue-600 flex-shrink-0">
                <Zap className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-gray-900 break-words text-sm sm:text-base">
                  {uploadedFile?.name}
                </div>
                <div className="text-xs sm:text-sm text-gray-600 break-words">
                  {processingDetails}
                </div>
              </div>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        {}
        {status === 'completed' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="text-green-600 flex-shrink-0">
                <Check className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-green-800 text-sm sm:text-base">
                  Resume processed successfully!
                </div>
                <div className="text-xs sm:text-sm text-green-600 break-words">
                  {uploadedFile?.name}
                </div>
              </div>
            </div>
            <Button 
              onClick={resetUploader}
              className="w-full bg-green-600 hover:bg-green-700 text-sm sm:text-base py-2 sm:py-3"
            >
              Upload Another Resume
            </Button>
          </div>
        )}

        {}
        {status === 'error' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="text-red-600 flex-shrink-0">
                <X className="w-6 h-6 sm:w-8 sm:h-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-red-800 text-sm sm:text-base">
                  Upload failed
                </div>
                <div className="text-xs sm:text-sm text-red-600 break-words">
                  {error}
                </div>
              </div>
            </div>
            <Button 
              onClick={resetUploader}
              className="w-full bg-red-600 hover:bg-red-700 text-sm sm:text-base py-2 sm:py-3"
            >
              Try Again
            </Button>
          </div>
        )}

        {}
        <div className="text-xs sm:text-sm text-gray-500 border-t pt-3 space-y-1">
          <div className="font-medium mb-1">Supported formats:</div>
          <div className="break-words">
            • <strong>PDF:</strong> Text-based PDFs work best (8ms processing)
          </div>
          <div className="break-words">
            • <strong>Images:</strong> PNG, JPG files processed with OCR (1-3s processing)
          </div>
        </div>
      </div>
    </Card>
  )
}

export default ResumeUploader