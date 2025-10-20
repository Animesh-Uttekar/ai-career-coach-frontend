import { supabase } from "@/lib/supabase";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http:

export interface MemoryResponse {
  status: string;
  memory_id?: string;
  session_id?: string;
  insights?: {
    skill_gaps: string[];
    career_intent: string;
    interests: string[];
    experience_level: string;
    current_challenges: string[];
    emotional_themes: string[];
    action_items: string[];
    confidence_indicators: string[];
  };
  error?: string;
}

export interface UserMemorySummary {
  user_id: string;
  memory_summary: string;
  recent_sessions: any[];
  memory_count: number;
  last_interaction?: string;
  status: string;
  error?: string;
}

export interface ConversationContext {
  context_prompt: string;
  memory_summary: string;
  session_count: number;
  last_interaction?: string;
  status: string;
}

export interface HumeWebhookPayload {
  user_id: string;
  session_id?: string;
  conversation_id?: string;
  hume_chat_group_id?: string; 
  hume_chat_id?: string; 
  user_message?: string;
  assistant_message?: string;
  prosody_scores?: Record<string, number>;
  event_type:
    | "user_message"
    | "assistant_message"
    | "conversation_end"
    | "chat_started"
    | "chat_ended";
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface ConversationThread {
  id: string;
  user_id: string;
  hume_chat_group_id: string;
  hume_chat_id?: string;
  title?: string;
  summary?: string;
  chat_count: number;
  total_message_count: number;
  status: string;
  conversation_type: string;
  dominant_emotions?: Record<string, any>;
  key_insights: string[];
  first_chat_at?: string;
  last_message_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateConversationThreadRequest {
  user_id: string;
  hume_chat_group_id: string;
  hume_chat_id?: string;
  title?: string;
  conversation_type?: string;
}

export interface ConversationHistory {
  hume_chat_group_id: string;
  hume_chat_id?: string;
  messages: Array<{
    role: "user" | "assistant" | "system";
    content: string;
    timestamp: string;
    emotion_scores?: Record<string, number>;
    hume_event_id?: string;
    event_type?: string;
  }>;
  message_count: number;
  total_chats?: number;
  total_events?: number;
  first_event_at?: string;
  last_event_at?: string;
  status: string;
  error?: string;
}

class MemoryApiService {
  private requestCache = new Map<
    string,
    { timestamp: number; promise: Promise<any> }
  >();
  private readonly CACHE_DURATION = 1000; 

  private getAuthHeaders = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return {
      "Content-Type": "application/json",
      ...(session?.access_token && {
        Authorization: `Bearer ${session.access_token}`,
      }),
    };
  };

  private getCachedRequest<T>(
    key: string,
    requestFn: () => Promise<T>
  ): Promise<T> {
    const now = Date.now();
    const cached = this.requestCache.get(key);

    
    if (cached && now - cached.timestamp < this.CACHE_DURATION) {
      return cached.promise;
    }

    
    const promise = requestFn();
    this.requestCache.set(key, { timestamp: now, promise });

    
    setTimeout(() => {
      this.requestCache.delete(key);
    }, this.CACHE_DURATION);

    return promise;
  }

  async addUserMemory(
    userId: string,
    conversationText: string,
    emotionVector?: Record<string, number>,
    sessionId?: string,
    metadata?: Record<string, any>
  ): Promise<MemoryResponse> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/api/memory/add`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          user_id: userId,
          conversation_text: conversationText,
          emotion_vector: emotionVector,
          session_id: sessionId,
          metadata: metadata || {},
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error adding user memory:", error);
      throw error;
    }
  }

  async getUserMemorySummary(
    userId: string,
    limit: number = 10
  ): Promise<UserMemorySummary> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/memory/summary/${userId}?limit=${limit}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting user memory summary:", error);
      throw error;
    }
  }

  async searchUserMemories(userId: string, query: string, limit: number = 5) {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/memory/search/${userId}?query=${encodeURIComponent(
          query
        )}&limit=${limit}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error searching user memories:", error);
      throw error;
    }
  }

  async getUserEmotionTimeline(userId: string, days: number = 7) {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/memory/timeline/${userId}?days=${days}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting emotion timeline:", error);
      throw error;
    }
  }

  async sendHumeWebhook(payload: HumeWebhookPayload): Promise<any> {
    try {
      const headers = await this.getAuthHeaders();

      

      const response = await fetch(
        `${API_BASE_URL}/api/webhook/hume/conversation`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            ...payload,
            timestamp: payload.timestamp || new Date().toISOString(),
          }),
        }
      );

      if (!response.ok) {
        console.error("Webhook failed:", response.status);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error sending Hume webhook:", error);
      throw error;
    }
  }

  async generateConversationContext(
    userId: string,
    conversationHistory: Array<{ role: string; content: string }>,
    currentEmotionState?: Record<string, number>
  ): Promise<ConversationContext> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(`${API_BASE_URL}/api/conversation/context`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          user_id: userId,
          conversation_history: conversationHistory,
          current_emotion_state: currentEmotionState,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error generating conversation context:", error);
      throw error;
    }
  }

  async trackUserMessage(
    userId: string,
    message: string,
    prosodyScores?: Record<string, number>,
    sessionId?: string,
    conversationId?: string
  ) {
    
    const cacheKey = `user_msg_${userId}_${sessionId}_${message.slice(
      0,
      50
    )}_${Date.now()}`;

    return this.getCachedRequest(cacheKey, () =>
      this.sendHumeWebhook({
        user_id: userId,
        session_id: sessionId,
        conversation_id: conversationId,
        user_message: message,
        prosody_scores: prosodyScores,
        event_type: "user_message",
        metadata: {
          source: "frontend_casey",
          timestamp: new Date().toISOString(),
          cache_key: cacheKey,
        },
      })
    );
  }

  async trackAssistantMessage(
    userId: string,
    message: string,
    sessionId?: string,
    conversationId?: string
  ) {
    
    const cacheKey = `asst_msg_${userId}_${sessionId}_${message.slice(
      0,
      50
    )}_${Date.now()}`;

    return this.getCachedRequest(cacheKey, () =>
      this.sendHumeWebhook({
        user_id: userId,
        session_id: sessionId,
        conversation_id: conversationId,
        assistant_message: message,
        event_type: "assistant_message",
        metadata: {
          source: "frontend_casey",
          timestamp: new Date().toISOString(),
          cache_key: cacheKey,
        },
      })
    );
  }

  async endConversationSession(
    userId: string,
    sessionId?: string,
    conversationId?: string
  ) {
    return this.sendHumeWebhook({
      user_id: userId,
      session_id: sessionId,
      conversation_id: conversationId,
      event_type: "conversation_end",
      metadata: {
        source: "frontend_casey",
        timestamp: new Date().toISOString(),
      },
    });
  }

  

  async getUserConversationThreads(
    userId: string,
    limit: number = 20,
    status: string = "active"
  ): Promise<{ threads: ConversationThread[]; count: number }> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads/${userId}?limit=${limit}&status=${status}`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting conversation threads:", error);
      throw error;
    }
  }

  async createConversationThread(
    request: CreateConversationThreadRequest
  ): Promise<ConversationThread> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error creating conversation thread:", error);
      throw error;
    }
  }

  async updateConversationThread(
    threadId: string,
    updates: {
      title?: string;
      summary?: string;
      chat_count?: number;
      total_message_count?: number;
      status?: string;
      dominant_emotions?: Record<string, any>;
      key_insights?: string[];
      last_message_at?: string;
    }
  ): Promise<ConversationThread> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads/${threadId}`,
        {
          method: "PUT",
          headers,
          body: JSON.stringify(updates),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error updating conversation thread:", error);
      throw error;
    }
  }

  async deleteConversationThread(
    threadId: string
  ): Promise<{ status: string; thread_id: string }> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads/${threadId}`,
        {
          method: "DELETE",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error deleting conversation thread:", error);
      throw error;
    }
  }

  async getConversationHistory(threadId: string): Promise<ConversationHistory> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads/${threadId}/hume-history`,
        {
          method: "GET",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting conversation history:", error);
      throw error;
    }
  }

  async syncConversationThreadWithHume(threadId: string): Promise<{
    thread: ConversationThread;
    hume_summary: any;
    message_count: number;
    status: string;
  }> {
    try {
      const headers = await this.getAuthHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/conversations/threads/${threadId}/sync-hume`,
        {
          method: "POST",
          headers,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error syncing conversation thread with Hume:", error);
      throw error;
    }
  }

  async startChatSession(
    userId: string,
    humeCharGroupId: string,
    humeChatId?: string
  ) {
    return this.sendHumeWebhook({
      user_id: userId,
      hume_chat_group_id: humeCharGroupId,
      hume_chat_id: humeChatId,
      event_type: "chat_started",
      metadata: {
        source: "frontend_casey",
        timestamp: new Date().toISOString(),
      },
    });
  }

  async endChatSession(
    userId: string,
    humeCharGroupId: string,
    humeChatId?: string
  ) {
    return this.sendHumeWebhook({
      user_id: userId,
      hume_chat_group_id: humeCharGroupId,
      hume_chat_id: humeChatId,
      event_type: "chat_ended",
      metadata: {
        source: "frontend_casey",
        timestamp: new Date().toISOString(),
      },
    });
  }
}

export const memoryApi = new MemoryApiService();
export default memoryApi;
