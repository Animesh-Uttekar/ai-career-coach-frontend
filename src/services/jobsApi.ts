import { supabase } from "../lib/supabase";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

export interface JobSearchParams {
  keywords?: string[];
  location?: string;
  salary_min?: number;
  salary_max?: number;
  contract_type?: string;
  results_per_page?: number;
  page?: number;
  sort_by?: string;
}

export interface SalaryInfo {
  min?: number;
  max?: number;
  currency: string;
  display: string;
}

export interface LocationInfo {
  area: string[];
  display_name: string;
  formatted: string;
  latitude?: number;
  longitude?: number;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  description: string;
  location: LocationInfo;
  salary: SalaryInfo;
  contract_type?: string;
  contract_time?: string;
  category?: string;
  posted_date?: string;
  apply_url: string;
  source: string;
  // Enhanced fields for intelligent matching
  match_score?: number;
  interview_probability?: number;
  match_level?: "excellent" | "good" | "fair" | "low";
  match_reasons?: string[];
  score_breakdown?: Record<string, number>;
}

export interface JobSearchMetadata {
  total_results: number;
  page: number;
  results_per_page: number;
  search_keywords?: string[];
  search_location?: string;
  api_response_time: string;
}

export interface JobSearchResponse {
  jobs: JobListing[];
  metadata: JobSearchMetadata;
  success: boolean;
  message: string;
}

export interface JobRecommendationParams {
  user_id: string;
  resume_id?: string;
  conversation_id?: string;
  location_preference?: string;
  salary_expectations?: {
    min?: number;
    max?: number;
  };
  include_conversation_insights?: boolean;
  include_resume_skills?: boolean;
}

export interface KeywordExtractionResponse {
  resume_keywords: string[];
  conversation_keywords: string[];
  combined_keywords: string[];
  extraction_source: Record<string, any>;
}

export interface JobCategory {
  __CLASS__: string;
  tag: string;
  label: string;
}

export interface ServiceInfo {
  service_name: string;
  configured: boolean;
  status: string;
  additional_info: Record<string, any>;
}

class JobsApiService {
  private async getAuthHeaders() {
    try {
      console.log("jobsApi - Getting session from Supabase...");

      // Add timeout to prevent hanging
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Session timeout")), 5000)
      );

      const {
        data: { session },
      } = await Promise.race([sessionPromise, timeoutPromise]);
      console.log("jobsApi - Session received:", !!session);

      return {
        "Content-Type": "application/json",
        ...(session?.access_token && {
          Authorization: `Bearer ${session.access_token}`,
        }),
      };
    } catch (error) {
      console.error("jobsApi - Auth headers error:", error);
      // Fallback to basic headers
      return {
        "Content-Type": "application/json",
      };
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ detail: "Unknown error" }));
      throw new Error(errorData.detail || `HTTP error ${response.status}`);
    }
    return response.json();
  }

  /**
   * Search for jobs with specified parameters
   */
  async searchJobs(params: JobSearchParams): Promise<JobSearchResponse> {
    try {
      console.log("jobsApi - Searching jobs with params:", params);

      // Build query parameters
      const searchParams = new URLSearchParams();

      if (params.keywords && params.keywords.length > 0) {
        searchParams.append("keywords", params.keywords.join(","));
      }
      if (params.location) {
        searchParams.append("location", params.location);
      }
      if (params.salary_min) {
        searchParams.append("salary_min", params.salary_min.toString());
      }
      if (params.salary_max) {
        searchParams.append("salary_max", params.salary_max.toString());
      }
      if (params.contract_type) {
        searchParams.append("contract_type", params.contract_type);
      }
      if (params.results_per_page) {
        searchParams.append(
          "results_per_page",
          params.results_per_page.toString()
        );
      }
      if (params.page) {
        searchParams.append("page", params.page.toString());
      }
      if (params.sort_by) {
        searchParams.append("sort_by", params.sort_by);
      }

      const url = `${API_BASE_URL}/jobs/search?${searchParams}`;
      console.log("jobsApi - Search URL:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("jobsApi - Search response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("jobsApi - Search error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log("jobsApi - Search result:", result);
      return result;
    } catch (error) {
      console.error("jobsApi - Error searching jobs:", error);
      throw error;
    }
  }

  /**
   * Get personalized job recommendations
   */
  async getJobRecommendations(
    params: JobRecommendationParams
  ): Promise<JobSearchResponse> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/jobs/recommendations`, {
        method: "POST",
        headers,
        body: JSON.stringify(params),
      });

      return this.handleResponse<JobSearchResponse>(response);
    } catch (error) {
      console.error("Error getting job recommendations:", error);
      throw error;
    }
  }

  /**
   * Get intelligent job recommendations with match scoring
   */
  async getIntelligentRecommendations(
    params: JobRecommendationParams
  ): Promise<JobSearchResponse> {
    try {
      console.log(
        "jobsApi - getIntelligentRecommendations called with params:",
        params
      );
      console.log("jobsApi - About to call getAuthHeaders()");
      const headers = await this.getAuthHeaders();
      console.log("jobsApi - Headers received:", headers);

      const url = `${API_BASE_URL}/jobs/intelligent-recommendations`;
      console.log("jobsApi - Calling URL:", url);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(params),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log("jobsApi - Response status:", response.status);
      console.log("jobsApi - Response ok:", response.ok);

      const result = await this.handleResponse<JobSearchResponse>(response);
      console.log("jobsApi - Final result:", result);
      return result;
    } catch (error) {
      console.error(
        "jobsApi - Error getting intelligent job recommendations:",
        error
      );
      throw error;
    }
  }

  /**
   * Extract keywords from resume
   */
  async extractKeywordsFromResume(
    resumeId: string,
    userId: string
  ): Promise<KeywordExtractionResponse> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/jobs/extract-keywords/${resumeId}?user_id=${userId}`,
        {
          method: "GET",
          headers,
        }
      );

      return this.handleResponse<KeywordExtractionResponse>(response);
    } catch (error) {
      console.error("Error extracting keywords from resume:", error);
      throw error;
    }
  }

  /**
   * Get available job categories
   */
  async getJobCategories(): Promise<JobCategory[]> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/jobs/categories`, {
        method: "GET",
        headers,
      });

      const data = await this.handleResponse<{
        categories: JobCategory[];
        success: boolean;
      }>(response);
      return data.categories;
    } catch (error) {
      console.error("Error fetching job categories:", error);
      throw error;
    }
  }

  /**
   * Get service information and status
   */
  async getServiceInfo(): Promise<ServiceInfo> {
    try {
      const url = `${API_BASE_URL}/jobs/service-info`;
      console.log("jobsApi - Calling service info URL:", url);
      console.log("jobsApi - API_BASE_URL resolved to:", API_BASE_URL);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("jobsApi - Response status:", response.status);
      console.log("jobsApi - Response headers:", [
        ...response.headers.entries(),
      ]);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("jobsApi - Error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log("jobsApi - Service info result:", result);
      return result;
    } catch (error) {
      console.error("jobsApi - Error fetching service info:", error);
      throw error;
    }
  }

  /**
   * Quick job search for testing
   */
  async quickSearch(
    query: string,
    location?: string,
    limit: number = 10
  ): Promise<any> {
    try {
      console.log(
        "jobsApi - quickSearch called with query:",
        query,
        "location:",
        location,
        "limit:",
        limit
      );

      const searchParams = new URLSearchParams();
      searchParams.append("query", query);
      if (location) {
        searchParams.append("location", location);
      }
      searchParams.append("limit", limit.toString());

      const url = `${API_BASE_URL}/jobs/quick-search?${searchParams}`;
      console.log("jobsApi - Quick search URL:", url);

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      console.log("jobsApi - Quick search response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("jobsApi - Quick search error response:", errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      console.log("jobsApi - Quick search result:", result);
      return result;
    } catch (error) {
      console.error("jobsApi - Error in quick search:", error);
      throw error;
    }
  }

  /**
   * Open external job application URL
   */
  openJobApplication(applyUrl: string): void {
    if (applyUrl && applyUrl.startsWith("http")) {
      window.open(applyUrl, "_blank", "noopener,noreferrer");
    } else {
      console.error("Invalid job application URL:", applyUrl);
    }
  }

  /**
   * Format salary for display
   */
  formatSalary(salary: SalaryInfo): string {
    return salary.display || "Salary not specified";
  }

  /**
   * Format location for display
   */
  formatLocation(location: LocationInfo): string {
    return location.formatted || "Location not specified";
  }
}

// Export singleton instance
export const jobsApi = new JobsApiService();
export default jobsApi;
