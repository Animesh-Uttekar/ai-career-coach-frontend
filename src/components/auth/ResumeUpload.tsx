import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, File, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Button } from '../common/ui/button'
import { Card } from '../common/ui/card'
import { resumeAPI } from '../../services/resumeApi'

interface ResumeUploadProps {
  userId: string
  onSuccess?: () => void
  onSkip?: () => void
  isOptional?: boolean
}

type UploadStatus = 'idle' | 'uploading' | 'parsing' | 'success' | 'error'

export const ResumeUpload: React.FC<ResumeUploadProps> = ({
  userId,
  onSuccess,
  onSkip,
  isOptional = true
}) => {
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const allowedTypes = ['.pdf', '.doc', '.docx']
  const maxFileSize = 5 * 1024 * 1024 

  const validateFile = (file: File): string | null => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    
    if (!allowedTypes.includes(fileExtension)) {
      return `Please upload a resume in PDF, DOC, or DOCX format`
    }
    
    if (file.size > maxFileSize) {
      return `File size must be less than 5MB`
    }
    
    return null
  }

  const handleFileSelect = useCallback((selectedFile: File) => {
    const validationError = validateFile(selectedFile)
    
    if (validationError) {
      setError(validationError)
      return
    }
    
    setFile(selectedFile)
    setError(null)
  }, [])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }, [handleFileSelect])

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setStatus('uploading')
    setError(null)

    try {
      const uploadResult = await resumeAPI.uploadResume(file, userId, true)
      
      if (uploadResult.resume_id) {
        setStatus('success')
        setTimeout(() => {
          onSuccess?.()
        }, 1000)
      } else {
        setStatus('error')
        setError('Failed to upload resume')
      }
    } catch (err: any) {
      setStatus('error')
      setError('Failed to upload resume')
    }
  }

  const resetUpload = () => {
    setFile(null)
    setStatus('idle')
    setError(null)
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading your resume...'
      case 'parsing':
        return 'Upload complete! Processing in background...'
      case 'success':
        return 'Resume uploaded successfully! Processing will continue in background.'
      case 'error':
        return error || 'Something went wrong'
      default:
        return null
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'uploading':
      case 'parsing':
        return <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-600" />
      case 'error':
        return <AlertCircle className="w-6 h-6 text-red-600" />
      default:
        return null
    }
  }

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Resume Processed Successfully!
        </h3>
        <p className="text-gray-600">
          We've analyzed your background and will use this information to provide better career recommendations.
        </p>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      <Card className="p-6 bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Upload Your Resume
            {isOptional && <span className="text-gray-500 font-normal"> (Optional)</span>}
          </h2>
          <p className="text-gray-600">
            Help us understand your background better by uploading your resume. 
            We'll analyze your skills and experience in the background while you continue setting up your account.
          </p>
        </div>

        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all ${
            dragActive
              ? 'border-primary-400 bg-primary-50'
              : file
              ? 'border-green-300 bg-green-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={allowedTypes.join(',')}
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={status === 'uploading' || status === 'parsing'}
          />

          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Drop your resume here or click to browse
                </p>
                <p className="text-sm text-gray-500">
                  Supports PDF, DOC, DOCX files up to 5MB
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="file"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <File className="w-8 h-8 text-primary-600" />
                  <div className="text-left">
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(1)} MB
                    </p>
                  </div>
                </div>
                
                {status === 'idle' && (
                  <Button
                    onClick={resetUpload}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {(status !== 'idle' || error) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 flex items-center justify-center space-x-2"
            >
              {getStatusIcon()}
              <span className={`text-sm font-medium ${
                status === 'success' ? 'text-green-700' :
                status === 'error' ? 'text-red-700' :
                'text-primary-700'
              }`}>
                {getStatusMessage()}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex space-x-3 mt-6">
          {file && status === 'idle' && (
            <Button
              onClick={handleUpload}
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white"
            >
              Process Resume
            </Button>
          )}
          
          {isOptional && status === 'idle' && (
            <Button
              onClick={onSkip}
              variant="outline"
              className={file ? 'flex-1' : 'w-full'}
            >
              {file ? 'Skip for Now' : 'Continue Without Resume'}
            </Button>
          )}
        </div>

        <div className="mt-4 text-xs text-gray-500 text-center">
          <p>Your resume will be processed securely in the background and used only to enhance your career recommendations.</p>
          <p>You can always upload or update your resume later in your profile.</p>
        </div>
      </Card>
    </motion.div>
  )
}