
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, Eye, RotateCcw, Plus } from 'lucide-react'
import ResumeUploader from './ResumeUploader'
import ResumeList from './ResumeList'
import ResumeViewer from './ResumeViewer'
import { type ResumeDetailsResponse, type StructuredResumeData, resumeAPI } from '../../services/resumeApi'

interface ResumeManagerProps {
  userId: string
  className?: string
}

type ActiveTab = 'upload' | 'list' | 'view' | 'update'

export const ResumeManager: React.FC<ResumeManagerProps> = ({
  userId,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('list')
  const [selectedResume, setSelectedResume] = useState<ResumeDetailsResponse | null>(null)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleUploadComplete = (resume: ResumeDetailsResponse) => {
    
    setSelectedResume(resume)
    setActiveTab('view')
    
    setRefreshTrigger(prev => prev + 1)
  }

  const handleResumeSelect = (resume: ResumeDetailsResponse) => {
    setSelectedResume(resume)
    setActiveTab('view')
  }

  const handleResumeDelete = () => {
    
    setRefreshTrigger(prev => prev + 1)
    
    if (activeTab === 'view') {
      setActiveTab('list')
      setSelectedResume(null)
    }
  }

  const handleUpdateResume = (resume: ResumeDetailsResponse) => {
    setSelectedResume(resume)
    setActiveTab('update')
  }

  const handleUpdateComplete = (updatedResume: ResumeDetailsResponse) => {
    setSelectedResume(updatedResume)
    setActiveTab('view')
    setRefreshTrigger(prev => prev + 1)
  }

  const handleSaveResumeData = async (updatedData: StructuredResumeData) => {
    if (!selectedResume) return

    try {
      const updatedResume = await resumeAPI.updateResumeData(
        selectedResume.resume_id,
        userId,
        updatedData
      )
      
      
      setSelectedResume(updatedResume)
      
      
      setRefreshTrigger(prev => prev + 1)
      
      console.log('Resume data updated successfully:', updatedResume)
    } catch (error) {
      console.error('Failed to update resume data:', error)
      alert('Failed to save changes. Please try again.')
    }
  }

  return (
    <div className={`w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${className}`}>
      {}
      <div className="mb-6 sm:mb-8">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-200/50 p-1 sm:p-2 shadow-lg">
          <nav className="flex flex-wrap gap-1 sm:space-x-1">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('list')}
              className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex-1 sm:flex-none justify-center sm:justify-start ${
                activeTab === 'list'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">My Resumes</span>
              <span className="sm:hidden">List</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab('upload')}
              className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex-1 sm:flex-none justify-center sm:justify-start ${
                activeTab === 'upload'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-500/25'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Upload New</span>
              <span className="sm:hidden">Upload</span>
            </motion.button>
            
            {selectedResume && (
              <>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab('view')}
                  className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex-1 sm:flex-none justify-center sm:justify-start ${
                    activeTab === 'view'
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>View</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab('update')}
                  className={`flex items-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300 flex-1 sm:flex-none justify-center sm:justify-start ${
                    activeTab === 'update'
                      ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Update</span>
                </motion.button>
              </>
            )}
          </nav>
        </div>
      </div>

      {}
      <div className="pb-4">
        {activeTab === 'list' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <ResumeList
              userId={userId}
              onResumeSelect={handleResumeSelect}
              onResumeDelete={handleResumeDelete}
              onResumeUpdate={handleUpdateResume}
              refreshTrigger={refreshTrigger}
            />
          </motion.div>
        )}
        
        {activeTab === 'upload' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                AI-Powered Resume Parser
              </h1>
              <p className="text-lg text-gray-600">
                Upload your resume and get instant structured data extraction with high accuracy
              </p>
            </div>

            <ResumeUploader
              userId={userId}
              onUploadComplete={handleUploadComplete}
              onUploadError={(error) => console.error('Upload error:', error)}
            />
          </motion.div>
        )}

        {activeTab === 'update' && selectedResume && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-4 sm:p-6 mb-6">
              <h2 className="text-lg sm:text-xl font-bold text-orange-900 mb-2 break-words">
                Update Resume: {selectedResume.filename}
              </h2>
              <p className="text-sm sm:text-base text-orange-700 break-words">
                Upload a new version of this resume. The previous version will be replaced.
              </p>
            </div>
            
            <ResumeUploader
              userId={userId}
              onUploadComplete={handleUpdateComplete}
              onUploadError={(error) => console.error('Update error:', error)}
              isUpdate={true}
              existingResumeId={selectedResume.resume_id}
            />
          </motion.div>
        )}

        {activeTab === 'view' && selectedResume && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-6"
          >
            {}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4 sm:p-6">
              <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-blue-900 mb-2 break-words">
                    {selectedResume.filename}
                  </h2>
                  <div className="text-sm sm:text-base text-blue-700">
                    <div className="break-words">
                      Uploaded {new Date(selectedResume.created_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:ml-4 w-full sm:w-auto">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab('update')}
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-orange-600 border border-orange-300 rounded-lg hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
                  >
                    <RotateCcw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 inline" />
                    Update Resume
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setActiveTab('list')}
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all duration-200 w-full sm:w-auto"
                  >
                    ← Back to List
                  </motion.button>
                </div>
              </div>
            </div>

            {}
            {selectedResume.structured_data ? (
              <ResumeViewer 
                resumeData={selectedResume.structured_data}
                showMetadata={true}
                onSave={handleSaveResumeData}
              />
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                <div className="text-gray-400 text-4xl mb-4">⏳</div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Resume not processed yet
                </h3>
                <p className="text-gray-600 mb-4">
                  This resume is still being processed or failed to parse.
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    
                    setRefreshTrigger(prev => prev + 1)
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Retry Processing
                </motion.button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {}
      {(activeTab === 'upload' || activeTab === 'update') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="mt-6 sm:mt-8 mb-4 sm:mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-xl p-4 sm:p-6"
        >
          <h3 className="text-base sm:text-lg font-semibold text-blue-900 mb-3 sm:mb-4">
            How it works
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-xs sm:text-sm text-blue-800">
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="font-semibold mb-1 text-sm sm:text-base">1. Upload</div>
              <div className="leading-relaxed">Upload your resume in PDF, PNG, JPG, or TIFF format</div>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-500 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="font-semibold mb-1 text-sm sm:text-base">2. Process</div>
              <div className="leading-relaxed">AI extracts text and structures your data automatically</div>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-500 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <Eye className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="font-semibold mb-1 text-sm sm:text-base">3. Review</div>
              <div className="leading-relaxed">View and verify the parsed information</div>
            </div>
            <div className="text-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-orange-500 rounded-xl flex items-center justify-center mx-auto mb-2 sm:mb-3">
                <RotateCcw className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="font-semibold mb-1 text-sm sm:text-base">4. Update</div>
              <div className="leading-relaxed">Keep your resume current with easy updates</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default ResumeManager