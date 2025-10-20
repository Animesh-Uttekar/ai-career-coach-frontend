import { useState, useRef, useEffect } from "react";
import { HumeVoiceClient } from "../services/hume";
import type { ProsodyScores, HumeResponse } from "../services/hume";
import { apiClient } from "../services/api";
import { config } from "@/config/settings";
import { memoryApi } from "../services/memoryApi";

export interface ConversationMessage {
  type: "user" | "assistant";
  text: string;
  timestamp: Date;
}

interface UseHumeVoiceProps {
  userId?: string;
  autoConnect?: boolean;
  enableMemory?: boolean; 
  enableConversationThreads?: boolean; 
  sessionId?: string; 
  onProsodyReceived?: (scores: ProsodyScores) => void;
  onUserMessage?: (text: string) => void;
  onAssistantMessage?: (text: string) => void;
  onConversationStart?: (conversationId: string, chatGroupId?: string) => void;
  onConversationEnd?: (conversationId: string, chatGroupId?: string) => void;
}

export const useHumeVoice = ({
  userId = "demo-user-123",
  autoConnect = false,
  enableMemory = true,
  enableConversationThreads = true,
  sessionId,
  onProsodyReceived,
  onUserMessage,
  onAssistantMessage,
  onConversationStart,
  onConversationEnd,
}: UseHumeVoiceProps) => {
  const apiKey = config.hume.apiKey;
  const configId = config.hume.configId;
  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastProsodyScores, setLastProsodyScores] =
    useState<ProsodyScores | null>(null);
  const [dominantEmotion, setDominantEmotion] = useState<string>("");
  const [conversationMessages, setConversationMessages] = useState<
    ConversationMessage[]
  >([]);
  const [isEVISpeaking, setIsEVISpeaking] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [hasManuallyDisconnected, setHasManuallyDisconnected] = useState(false);
  
  
  const [currentInputMode, setCurrentInputMode] = useState<'voice' | 'text' | null>(null);
  const [lastMessageTime, setLastMessageTime] = useState<number>(0);
  
  
  const [currentSessionId] = useState(sessionId || `session_${Date.now()}`);
  
  
  const [humeChatGroupId, setHumeChatGroupId] = useState<string | null>(null);
  const [humeChatId, setHumeChatId] = useState<string | null>(null);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);

  const humeClientRef = useRef<HumeVoiceClient | null>(null);

  const initializeHumeClient = () => {
    const client = new HumeVoiceClient({
      apiKey,
      configId,
    });

    client.onConnect(async (chatId) => {
      setIsConnected(true);
      setIsConnecting(false);
      setError(null);

      
      const chatGroupId = chatId || `chat_group_${Date.now()}`;
      const individualChatId = `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      console.log("Hume connected:", chatGroupId);
      
      setConversationId(chatGroupId); 
      setHumeChatGroupId(chatGroupId);
      setHumeChatId(individualChatId);
      
      onConversationStart?.(chatGroupId, chatGroupId);

      
      if (enableConversationThreads && userId) {
        try {
          await memoryApi.startChatSession(userId, chatGroupId, individualChatId);
        } catch (error) {
          console.error("Failed to start chat session:", error);
        }
      }

      
    });

    client.onDisconnect(async () => {
      setIsConnected(false);
      setIsRecording(false);
      setIsEVISpeaking(false);
      setIsConnecting(false);
      
      const chatGroupId = humeChatGroupId;
      const chatId = humeChatId;
      
      
      if (enableConversationThreads && userId && chatGroupId) {
        try {
          await memoryApi.endChatSession(userId, chatGroupId, chatId || undefined);
        } catch (error) {
          console.error("Failed to end chat session:", error);
        }
      }
      
      
      if (enableMemory && userId) {
        try {
          await memoryApi.endConversationSession(
            userId,
            currentSessionId,
            conversationId || undefined
          );
        } catch (error) {
          console.error("Failed to end conversation session in memory:", error);
        }
      }
      
      onConversationEnd?.(conversationId || '', chatGroupId || '');
      
      
      setHumeChatGroupId(null);
      setHumeChatId(null);
      setCurrentThreadId(null);
      
      
    });

    client.onProsodyScores(
      async (scores: ProsodyScores, rawResponse: HumeResponse) => {
        setLastProsodyScores(scores);

        const dominant = Object.entries(scores).reduce((a, b) =>
          scores[a[0]] > scores[b[0]] ? a : b
        );
        setDominantEmotion(dominant[0]);

        
        try {
          await apiClient.storeProsodyScores({
            user_id: userId,
            conversation_id: humeChatGroupId || conversationId || `conversation_${Date.now()}`,
            session_id: humeChatId || currentSessionId,
            hume_request_id: rawResponse.request_id,
            processing_time_ms: rawResponse.processing_time_ms,
            scores: scores,
            confidence_score: rawResponse.confidence,
            audio_timestamp: new Date().toISOString(),
            metadata: {
              raw_response: rawResponse,
              client_timestamp: Date.now(),
              hume_chat_group_id: humeChatGroupId,
              hume_chat_id: humeChatId,
            },
          });
          
        } catch (error) {
          console.error("Failed to store prosody scores:", error);
        }

        onProsodyReceived?.(scores);
      }
    );

    client.onUserSpeech(async (text: string) => {
      
      setCurrentInputMode('voice');
      setLastMessageTime(Date.now());
      
      setConversationMessages((prev) => [
        ...prev,
        {
          type: "user",
          text,
          timestamp: new Date(),
        },
      ]);

      
      if (enableMemory && userId) {
        const trackingPromises = [];
        
        
        if (enableConversationThreads && humeChatGroupId) {
          trackingPromises.push(
            memoryApi.sendHumeWebhook({
              user_id: userId,
              hume_chat_group_id: humeChatGroupId,
              hume_chat_id: humeChatId || undefined,
              user_message: text,
              prosody_scores: lastProsodyScores || undefined,
              event_type: 'user_message',
              metadata: {
                source: 'frontend_casey_hume_voice',
                timestamp: new Date().toISOString()
              }
            }).catch(error => {
              console.error("Failed to track user message with Hume identifiers:", error);
            })
          );
        }
        
        
        trackingPromises.push(
          memoryApi.trackUserMessage(
            userId,
            text,
            lastProsodyScores || undefined,
            currentSessionId,
            conversationId || undefined
          ).catch(error => {
            console.error("Failed to track user message in memory:", error);
          })
        );
        
        
        Promise.all(trackingPromises).catch(error => {
          console.error("User message tracking failed:", error);
        });
      }

      onUserMessage?.(text);
    });

    client.onAssistantSpeech(async (text: string) => {
      setConversationMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          text,
          timestamp: new Date(),
        },
      ]);

      
      if (enableMemory && userId) {
        const trackingPromises = [];
        
        
        if (enableConversationThreads && humeChatGroupId) {
          trackingPromises.push(
            memoryApi.sendHumeWebhook({
              user_id: userId,
              hume_chat_group_id: humeChatGroupId,
              hume_chat_id: humeChatId || undefined,
              assistant_message: text,
              event_type: 'assistant_message',
              metadata: {
                source: 'frontend_casey_hume_voice',
                timestamp: new Date().toISOString()
              }
            }).catch(error => {
              console.error("Failed to track assistant message with Hume identifiers:", error);
            })
          );
        }
        
        
        trackingPromises.push(
          memoryApi.trackAssistantMessage(
            userId,
            text,
            currentSessionId,
            conversationId || undefined
          ).catch(error => {
            console.error("Failed to track assistant message in memory:", error);
          })
        );
        
        
        Promise.all(trackingPromises).catch(error => {
          console.error("Assistant message tracking failed:", error);
        });
      }

      onAssistantMessage?.(text);
    });

    client.onAudioReceived(() => {
      setIsEVISpeaking(true);
      
      setTimeout(() => {
        setIsEVISpeaking(false);
      }, 3000);
    });

    client.onErrorOccurred((error: Error) => {
      setError(error.message);
      setIsConnecting(false);
      console.error("Hume EVI API error:", error);
    });

    humeClientRef.current = client;
  };

  const connect = async () => {
    if (isConnecting || isConnected) {
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      if (!apiKey) {
        throw new Error("VITE_HUME_API_KEY is required but not set");
      }

      initializeHumeClient();
      await humeClientRef.current?.connect();
    } catch (error) {
      console.error("Connection error:", error);
      setError(`Connection failed: ${error}`);
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    
    if (humeClientRef.current) {
      
      humeClientRef.current.stopRecording();
      
      humeClientRef.current.disconnect();
    }
    
    setIsConnected(false);
    setIsRecording(false);
    setIsEVISpeaking(false);
    setIsConnecting(false);
  };

  const forceDisconnect = () => {
    setHasManuallyDisconnected(true);
    
    disconnect();
  };

  const startRecording = async () => {
    if (!humeClientRef.current?.connected) return;

    try {
      await humeClientRef.current.startRecording();
      setIsRecording(true);
    } catch (error) {
      setError(`Recording failed: ${error}`);
    }
  };

  const stopRecording = async () => {
    if (!humeClientRef.current?.connected) return;

    try {
      await humeClientRef.current.stopRecording();
      setIsRecording(false);
    } catch (error) {
      setError(`Stop recording failed: ${error}`);
    }
  };

  const formatEmotionScore = (score: number): string => {
    return (score * 100).toFixed(1);
  };

  const getTopEmotions = (scores: ProsodyScores, count: number = 5) => {
    return Object.entries(scores)
      .sort(([, a], [, b]) => b - a)
      .slice(0, count);
  };

  const sendContext = async (
    contextText: string,
    type: "Temporary" | "Persistent" = "Persistent"
  ) => {
    if (humeClientRef.current) {
      await humeClientRef.current.sendContext(contextText, type);
    }
  };

  const sendTextMessage = async (text: string) => {
    if (!humeClientRef.current?.connected) {
      console.warn("Cannot send text message: not connected to Hume");
      return;
    }
    
    try {
      await humeClientRef.current.sendTextMessage(text);
    } catch (error) {
      console.error("Failed to send text message:", error);
      throw error;
    }
  };

  
  const toggleRecording = async () => {
    if (isRecording) {
      
      await stopRecording();
      setTimeout(() => {
        forceDisconnect(); 
      }, 100);
    } else if (isConnected) {
      
      await startRecording();
    } else {
      
      setHasManuallyDisconnected(false);
      await connect();
      
    }
  };

  
  const connectAndRecord = async () => {
    if (!isConnected) {
      setHasManuallyDisconnected(false);
      await connect();
      
      
    }
    if (isConnected && !isRecording) {
      await startRecording();
    }
  };

  
  useEffect(() => {
    if (
      autoConnect &&
      !hasManuallyDisconnected &&
      !isConnected &&
      !isConnecting
    ) {
      const initializeConnection = async () => {
        try {
          await connect();
        } catch (error) {
          console.error("Auto-connection failed:", error);
        }
      };

      initializeConnection();
    }
  }, [
    autoConnect,
    hasManuallyDisconnected,
    isConnected,
    isConnecting,
    connect,
  ]);

  
  useEffect(() => {
    return () => {
      if (humeClientRef.current && isConnected) {
        humeClientRef.current.disconnect();
      }
    };
  }, [isConnected]);

  return {
    isConnected,
    isRecording,
    isConnecting,
    error,
    lastProsodyScores,
    dominantEmotion,
    conversationMessages,
    isEVISpeaking,
    conversationId,
    userId,
    currentSessionId, 
    
    
    humeChatGroupId,
    humeChatId,
    currentThreadId,
    
    
    connect,
    disconnect,
    forceDisconnect,
    startRecording,
    stopRecording,
    toggleRecording,
    connectAndRecord,
    sendContext,
    sendTextMessage,
    formatEmotionScore,
    getTopEmotions,
  };
};
