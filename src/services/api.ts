import { config } from "@/config/settings";

const API_BASE_URL = config.api.baseUrl;

export interface ProsodyScoresRequest {
  user_id: string;
  conversation_id?: string;
  message_id?: string;
  session_id?: string;
  hume_request_id?: string;
  model_version?: string;
  processing_time_ms?: number;
  scores: Record<string, number>;
  confidence_score?: number;
  audio_quality?: number;
  audio_timestamp?: string;
  metadata?: Record<string, any>;
}

export interface ProsodyScoresResponse {
  id: string;
  user_id: string;
  dominant_emotion?: string;
  dominant_emotion_score?: number;
  emotional_intensity?: number;
  emotional_valence?: number;
  emotional_arousal?: number;
  created_at: string;
}

export interface UserAnalytics {
  total_records: number;
  average_intensity: number;
  average_valence: number;
  average_arousal: number;
  dominant_emotions: Record<string, number>;
  emotional_trend: Array<{
    timestamp: string;
    intensity?: number;
    valence?: number;
    arousal?: number;
    dominant_emotion?: string;
  }>;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${url}`, error);
      throw error;
    }
  }

  async storeProsodyScores(
    data: ProsodyScoresRequest
  ): Promise<ProsodyScoresResponse> {
    return this.request<ProsodyScoresResponse>("/api/prosody-scores", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getConversationProsodyScores(
    conversationId: string
  ): Promise<{ data: any[]; count: number }> {
    return this.request<{ data: any[]; count: number }>(
      `/api/prosody-scores/conversation/${conversationId}`
    );
  }

  async getUserProsodyScores(
    userId: string,
    limit: number = 50
  ): Promise<{ data: any[]; count: number }> {
    return this.request<{ data: any[]; count: number }>(
      `/api/prosody-scores/user/${userId}?limit=${limit}`
    );
  }

  async getUserAnalytics(
    userId: string,
    timeframe: "day" | "week" | "month" = "week"
  ): Promise<UserAnalytics> {
    return this.request<UserAnalytics>(
      `/api/analytics/user/${userId}?timeframe=${timeframe}`
    );
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>("/health");
  }
}

export const apiClient = new ApiClient();
export default apiClient;
