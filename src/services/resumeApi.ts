const API_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

export interface ResumeUploadResponse {
  resume_id: string;
  user_id: string;
  filename: string;
  file_type: string;
  file_size: number;
  processing_status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
}

export interface OCRExtractionResponse {
  resume_id: string;
  raw_text: string;
  confidence_score?: string;
  processing_time_ms: number;
}

export interface StructuredResumeData {
  name: string;
  email_id: string;
  mobile_number: string;
  professional_summary?: string;
  address?: string;
  education: Array<{
    university_name: string;
    degree_level: string;
    program: string;
    start_date: string;
    end_date: string;
    location?: {
      city?: string;
      state?: string;
      country?: string;
    };
  }>;
  experience: Array<{
    company_name: string;
    job_title: string;
    start_date?: string;
    end_date?: string;
    experience_points?: Array<{
      data: string;
    }>;
    location?: {
      city?: string;
      state?: string;
      country?: string;
    };
  }>;
  awards?: Array<{
    name: string;
    date: string;
    location?: {
      city?: string;
      state?: string;
      country?: string;
    };
    award_points?: Array<{
      data: string;
    }>;
  }>;
  skills?: string[];
}

export interface LangChainParsingResponse {
  resume_id: string;
  structured_data: StructuredResumeData;
  confidence_score: number;
  processing_time_ms: number;
}

export interface ResumeDetailsResponse {
  resume_id: string;
  user_id: string;
  filename: string;
  file_type: string;
  processing_status: "pending" | "processing" | "completed" | "failed";
  structured_data?: StructuredResumeData;
  raw_ocr_text?: string;
  ocr_confidence?: string;
  created_at: string;
  updated_at: string;
}

export interface ResumeListResponse {
  resumes: ResumeDetailsResponse[];
  count: number;
  user_id: string;
}

class ResumeAPIService {
  private baseUrl = `${API_BASE}/api`;

  async uploadResume(
    file: File,
    userId: string,
    autoProcess: boolean = true
  ): Promise<ResumeUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", userId);
    formData.append("auto_process", autoProcess.toString());

    const response = await fetch(`${this.baseUrl}/resume/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to upload resume");
    }

    return response.json();
  }

  async extractText(
    resumeId: string,
    userId: string
  ): Promise<OCRExtractionResponse> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}/extract-text`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          resume_id: resumeId,
          force_reprocess: false,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to extract text");
    }

    return response.json();
  }

  async parseStructuredData(
    resumeId: string,
    userId: string,
    rawText?: string
  ): Promise<LangChainParsingResponse> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}/parse-structured`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          resume_id: resumeId,
          raw_text: rawText,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to parse structured data");
    }

    return response.json();
  }

  async processFullPipeline(resumeId: string, userId: string): Promise<any> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}/process-full?user_id=${userId}`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to process resume");
    }

    return response.json();
  }

  async getResumeDetails(
    resumeId: string,
    userId: string
  ): Promise<ResumeDetailsResponse> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}?user_id=${userId}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to get resume details");
    }

    return response.json();
  }

  async listUserResumes(
    userId: string,
    limit: number = 50
  ): Promise<ResumeListResponse> {
    const response = await fetch(
      `${this.baseUrl}/resume/user/${userId}?limit=${limit}`
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to list resumes");
    }

    return response.json();
  }

  async deleteResume(
    resumeId: string,
    userId: string
  ): Promise<{ success: boolean }> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}?user_id=${userId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to delete resume");
    }

    return response.json();
  }

  async updateResumeData(
    resumeId: string,
    userId: string,
    structuredData: StructuredResumeData
  ): Promise<ResumeDetailsResponse> {
    const response = await fetch(
      `${this.baseUrl}/resume/${resumeId}/update-data`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          structured_data: structuredData,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to update resume data");
    }

    return response.json();
  }

  async getParserInfo(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/parser/info`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to get parser info");
    }

    return response.json();
  }

  async testOCR(file: File): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${this.baseUrl}/parser/test-ocr`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "OCR test failed");
    }

    return response.json();
  }

  async processResumeComplete(
    file: File,
    userId: string
  ): Promise<{
    uploadResult: ResumeUploadResponse;
    processingResult: any;
    finalDetails: ResumeDetailsResponse;
  }> {
    try {
      const uploadResult = await this.uploadResume(file, userId, true);

      await new Promise((resolve) => setTimeout(resolve, 2000));

      let finalDetails = await this.getResumeDetails(
        uploadResult.resume_id,
        userId
      );
      let attempts = 0;
      const maxAttempts = 30;

      while (
        finalDetails.processing_status === "processing" &&
        attempts < maxAttempts
      ) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        finalDetails = await this.getResumeDetails(
          uploadResult.resume_id,
          userId
        );
        attempts++;
      }

      let processingResult = null;
      if (finalDetails.processing_status === "pending") {
        processingResult = await this.processFullPipeline(
          uploadResult.resume_id,
          userId
        );
        finalDetails = await this.getResumeDetails(
          uploadResult.resume_id,
          userId
        );
      }

      return {
        uploadResult,
        processingResult,
        finalDetails,
      };
    } catch (error) {
      console.error("Resume processing error:", error);
      throw error;
    }
  }
}

export const resumeAPI = new ResumeAPIService();

export type {
  ResumeUploadResponse,
  OCRExtractionResponse,
  StructuredResumeData,
  LangChainParsingResponse,
  ResumeDetailsResponse,
  ResumeListResponse,
};
