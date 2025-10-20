import { supabase } from '../lib/supabase'

export interface ParsedResumeData {
  personalInfo: {
    name?: string
    email?: string
    phone?: string
    location?: string
    linkedin?: string
    github?: string
    website?: string
  }
  summary?: string
  experience: Array<{
    company: string
    position: string
    startDate: string
    endDate?: string
    description: string
    achievements?: string[]
    technologies?: string[]
    isCurrent?: boolean
  }>
  education: Array<{
    institution: string
    degree: string
    field: string
    startDate: string
    endDate?: string
    gpa?: string
    achievements?: string[]
  }>
  skills: Array<{
    category: string
    skills: string[]
    level?: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  }>
  certifications: Array<{
    name: string
    issuer: string
    date: string
    expiryDate?: string
    credentialId?: string
  }>
  projects: Array<{
    name: string
    description: string
    technologies: string[]
    startDate?: string
    endDate?: string
    url?: string
    github?: string
  }>
}

export interface ResumeAnalysis {
  totalExperienceYears: number
  currentJobTitle?: string
  industry?: string
  seniorityLevel: 'entry' | 'mid' | 'senior' | 'executive'
  keyStrengths: string[]
  careerTrajectory: string
  suggestedImprovements: string[]
}

class ResumeParserService {
  private apiEndpoint = '/api/parse-resume' 

  async uploadResume(file: File, userId: string): Promise<{ url: string; error?: string }> {
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${userId}/${Date.now()}.${fileExt}`
      
      const { data, error } = await supabase.storage
        .from('resumes')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) {
        return { url: '', error: error.message }
      }

      const { data: { publicUrl } } = supabase.storage
        .from('resumes')
        .getPublicUrl(fileName)

      return { url: publicUrl }
    } catch (error) {
      return { url: '', error: 'Failed to upload resume' }
    }
  }

  async parseResumeContent(fileUrl: string): Promise<{ data?: ParsedResumeData; error?: string }> {
    try {
      
      
      return await this.mockParseResume(fileUrl)
      
      
      
      
      
      
      
      
    } catch (error) {
      return { error: 'Failed to parse resume' }
    }
  }

  analyzeCareer(parsedData: ParsedResumeData): ResumeAnalysis {
    const experience = parsedData.experience || []
    const skills = parsedData.skills || []
    
    
    const totalExperience = this.calculateTotalExperience(experience)
    
    
    const seniorityLevel = this.determineSeniorityLevel(totalExperience, experience)
    
    
    const currentJob = experience.find(job => job.isCurrent) || experience[0]
    const currentJobTitle = currentJob?.position
    
    
    const industry = this.determineIndustry(experience)
    
    
    const keyStrengths = this.extractKeyStrengths(skills, experience)
    
    
    const careerTrajectory = this.generateCareerTrajectory(experience)
    
    
    const suggestedImprovements = this.suggestImprovements(parsedData)

    return {
      totalExperienceYears: totalExperience,
      currentJobTitle,
      industry,
      seniorityLevel,
      keyStrengths,
      careerTrajectory,
      suggestedImprovements
    }
  }

  async saveResumeData(
    userId: string, 
    fileInfo: { name: string; url: string; size: number; type: string },
    parsedData: ParsedResumeData,
    analysis: ResumeAnalysis
  ): Promise<{ success: boolean; error?: string }> {
    try {
      
      const minimalData = {
        user_id: userId,
        file_name: fileInfo.name,
        file_url: fileInfo.url,
        file_size: fileInfo.size,
        file_type: fileInfo.type
      };

      
      let { error } = await supabase
        .from('resumes')
        .insert(minimalData);

      if (!error) {
        console.log('Resume saved with minimal data');
        return { success: true };
      }

      
      console.error('Failed to save resume data:', error.message);
      return { success: false, error: `Resume upload completed but database save failed: ${error.message}` };

    } catch (error) {
      console.error('Exception saving resume data:', error);
      return { success: false, error: 'Resume upload completed but failed to save metadata' };
    }
  }

  async processResume(file: File, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      
      const { url, error: uploadError } = await this.uploadResume(file, userId)
      if (uploadError) {
        console.log('File upload failed, continuing with mock processing:', uploadError)
        
      }

      
      const { data: parsedData, error: parseError } = await this.parseResumeContent(url || 'mock-url')
      if (parseError || !parsedData) {
        return { success: false, error: parseError || 'Failed to parse resume' }
      }

      
      const analysis = this.analyzeCareer(parsedData)

      
      console.log('Resume processed successfully:', {
        fileName: file.name,
        fileSize: file.size,
        analysis: analysis
      })

      return { success: true }
    } catch (error) {
      console.error('Resume processing error:', error)
      return { success: false, error: 'Failed to process resume' }
    }
  }

  
  private calculateTotalExperience(experience: ParsedResumeData['experience']): number {
    let totalMonths = 0
    
    experience.forEach(job => {
      const startDate = new Date(job.startDate)
      const endDate = job.endDate ? new Date(job.endDate) : new Date()
      const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                    (endDate.getMonth() - startDate.getMonth())
      totalMonths += Math.max(0, months)
    })

    return Math.round((totalMonths / 12) * 100) / 100 
  }

  private determineSeniorityLevel(
    years: number, 
    experience: ParsedResumeData['experience']
  ): 'entry' | 'mid' | 'senior' | 'executive' {
    const hasManagementRoles = experience.some(job => 
      /manager|director|vp|ceo|cto|lead/i.test(job.position)
    )

    if (years >= 10 || hasManagementRoles) return 'executive'
    if (years >= 5) return 'senior'
    if (years >= 2) return 'mid'
    return 'entry'
  }

  private determineIndustry(experience: ParsedResumeData['experience']): string {
    
    const industryKeywords = {
      'Technology': ['tech', 'software', 'engineer', 'developer', 'programmer'],
      'Finance': ['bank', 'finance', 'investment', 'trading', 'analyst'],
      'Healthcare': ['health', 'medical', 'hospital', 'pharma', 'clinic'],
      'Education': ['school', 'university', 'education', 'teacher', 'professor'],
      'Marketing': ['marketing', 'advertising', 'brand', 'digital marketing'],
      'Sales': ['sales', 'business development', 'account manager'],
    }

    for (const [industry, keywords] of Object.entries(industryKeywords)) {
      const hasMatch = experience.some(job => 
        keywords.some(keyword => 
          job.company.toLowerCase().includes(keyword) || 
          job.position.toLowerCase().includes(keyword)
        )
      )
      if (hasMatch) return industry
    }

    return 'Other'
  }

  private extractKeyStrengths(
    skills: ParsedResumeData['skills'], 
    experience: ParsedResumeData['experience']
  ): string[] {
    const strengths: string[] = []
    
    
    skills.forEach(skillCategory => {
      if (skillCategory.skills.length > 3) {
        strengths.push(`Strong ${skillCategory.category} skills`)
      }
    })

    
    const years = this.calculateTotalExperience(experience)
    if (years >= 5) strengths.push('Extensive industry experience')
    
    const companies = experience.map(job => job.company)
    if (companies.length >= 3) strengths.push('Diverse company experience')

    return strengths.slice(0, 5) 
  }

  private generateCareerTrajectory(experience: ParsedResumeData['experience']): string {
    if (experience.length === 0) return 'No work experience provided'
    
    const sortedJobs = experience.sort((a, b) => 
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    )

    const firstJob = sortedJobs[0]
    const lastJob = sortedJobs[sortedJobs.length - 1]
    
    return `Career progression from ${firstJob.position} at ${firstJob.company} to ${lastJob.position} at ${lastJob.company}, demonstrating growth in responsibility and expertise.`
  }

  private suggestImprovements(data: ParsedResumeData): string[] {
    const suggestions: string[] = []
    
    if (!data.summary) suggestions.push('Add a professional summary')
    if (data.skills.length === 0) suggestions.push('List relevant skills')
    if (data.projects.length === 0) suggestions.push('Include notable projects')
    if (data.certifications.length === 0) suggestions.push('Add relevant certifications')
    
    return suggestions
  }

  
  private async mockParseResume(fileUrl: string): Promise<{ data: ParsedResumeData; error?: string }> {
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    
    const mockData: ParsedResumeData = {
      personalInfo: {
        name: 'John Doe',
        email: 'john.doe@email.com',
        phone: '+1234567890',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/johndoe'
      },
      summary: 'Experienced software engineer with 5+ years in full-stack development.',
      experience: [
        {
          company: 'Tech Corp',
          position: 'Senior Software Engineer',
          startDate: '2022-01-01',
          description: 'Led development of user-facing features',
          technologies: ['React', 'Node.js', 'PostgreSQL'],
          isCurrent: true
        }
      ],
      education: [
        {
          institution: 'University of Technology',
          degree: 'Bachelor of Science',
          field: 'Computer Science',
          startDate: '2015-09-01',
          endDate: '2019-05-01'
        }
      ],
      skills: [
        {
          category: 'Programming Languages',
          skills: ['JavaScript', 'Python', 'Java', 'TypeScript']
        }
      ],
      certifications: [],
      projects: []
    }

    return { data: mockData }
  }
}

export const resumeParserService = new ResumeParserService()