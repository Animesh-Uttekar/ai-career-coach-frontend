
import { useState, useEffect, useCallback, useRef } from 'react';
import { memoryApi, type UserMemorySummary, type ConversationContext } from '@/services/memoryApi';
import { useAuth } from './useAuth';

interface UseMemoryProps {
  sessionId?: string;
  autoLoadMemory?: boolean;
  trackEmotions?: boolean;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  emotion?: Record<string, number>;
}

export const useMemory = ({
  sessionId: providedSessionId,
  autoLoadMemory = true,
  trackEmotions = true
}: UseMemoryProps = {}) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [memorySummary, setMemorySummary] = useState<UserMemorySummary | null>(null);
  const [conversationContext, setConversationContext] = useState<ConversationContext | null>(null);
  const [currentSessionId] = useState(providedSessionId || `session_${Date.now()}`);
  const [conversationHistory, setConversationHistory] = useState<ConversationMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  
  const initialMemoryLoaded = useRef(false);

  const loadUserMemory = useCallback(async () => {
    if (!user?.id || isLoading) return null;

    try {
      setIsLoading(true);
      setError(null);
      
      const summary = await memoryApi.getUserMemorySummary(user.id);
      setMemorySummary(summary);
      
      return summary;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load memory';
      setError(errorMessage);
      console.error('Error loading user memory:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, isLoading]);

  const generateContext = useCallback(async (
    additionalEmotionState?: Record<string, number>
  ): Promise<ConversationContext | null> => {
    if (!user?.id) return null;

    try {
      setIsLoading(true);
      
      const context = await memoryApi.generateConversationContext(
        user.id,
        conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        additionalEmotionState
      );
      
      setConversationContext(context);
      return context;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate context';
      setError(errorMessage);
      console.error('Error generating context:', err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, conversationHistory]);

  const addUserMessage = useCallback(async (
    message: string,
    emotionScores?: Record<string, number>,
    conversationId?: string
  ) => {
    if (!user?.id) return;

    const messageId = `${user.id}_${currentSessionId}_${Date.now()}`;
    
    try {
      
      const newMessage: ConversationMessage = {
        role: 'user',
        content: message,
        timestamp: new Date(),
        emotion: emotionScores
      };
      
      setConversationHistory(prev => [...prev, newMessage]);

      
      const memoryOperations = [];

      
      if (trackEmotions && emotionScores) {
        memoryOperations.push(
          memoryApi.trackUserMessage(
            user.id,
            message,
            emotionScores,
            currentSessionId,
            conversationId
          ).catch(err => console.error('Failed to track user message:', err))
        );
      }

      
      memoryOperations.push(
        memoryApi.addUserMemory(
          user.id,
          message,
          emotionScores,
          currentSessionId,
          {
            conversation_turn: conversationHistory.length + 1,
            message_type: 'user',
            message_id: messageId, 
            timestamp: new Date().toISOString()
          }
        ).catch(err => console.error('Failed to add to memory system:', err))
      );

      
      Promise.all(memoryOperations);

    } catch (err) {
      console.error('Error adding user message:', err);
      setError(err instanceof Error ? err.message : 'Failed to add message');
    }
  }, [user?.id, currentSessionId, conversationHistory, trackEmotions]);

  const addAssistantMessage = useCallback(async (
    message: string,
    conversationId?: string
  ) => {
    if (!user?.id) return;

    const messageId = `${user.id}_${currentSessionId}_assistant_${Date.now()}`;

    try {
      
      const newMessage: ConversationMessage = {
        role: 'assistant',
        content: message,
        timestamp: new Date()
      };
      
      setConversationHistory(prev => [...prev, newMessage]);

      
      const memoryOperations = [];

      
      memoryOperations.push(
        memoryApi.trackAssistantMessage(
          user.id,
          message,
          currentSessionId,
          conversationId
        ).catch(err => console.error('Failed to track assistant message:', err))
      );

      
      memoryOperations.push(
        memoryApi.addUserMemory(
          user.id,
          `AI Career Coach: ${message}`,
          undefined,
          currentSessionId,
          {
            conversation_turn: conversationHistory.length + 1,
            message_type: 'assistant',
            message_id: messageId, 
            timestamp: new Date().toISOString()
          }
        ).catch(err => console.error('Failed to add assistant memory:', err))
      );

      
      Promise.all(memoryOperations);

    } catch (err) {
      console.error('Error adding assistant message:', err);
      setError(err instanceof Error ? err.message : 'Failed to add message');
    }
  }, [user?.id, currentSessionId, conversationHistory]);

  const searchMemory = useCallback(async (query: string, limit: number = 5) => {
    if (!user?.id) return [];

    try {
      const results = await memoryApi.searchUserMemories(user.id, query, limit);
      return results.results || [];
    } catch (err) {
      console.error('Error searching memory:', err);
      setError(err instanceof Error ? err.message : 'Failed to search memory');
      return [];
    }
  }, [user?.id]);

  const endSession = useCallback(async (conversationId?: string) => {
    if (!user?.id) return;

    try {
      await memoryApi.endConversationSession(
        user.id,
        currentSessionId,
        conversationId
      );
    } catch (err) {
      console.error('Error ending session:', err);
    }
  }, [user?.id, currentSessionId]);

  const getWelcomeMessage = useCallback((): string => {
    if (memorySummary?.memory_summary) {
      return memorySummary.memory_summary;
    }

    
    return "Hello! I'm your AI career coach. I'm here to help you discover your ideal career path through our conversation. Let's get started!";
  }, [memorySummary]);

  const clearConversationHistory = useCallback(() => {
    setConversationHistory([]);
  }, []);

  const getEmotionTimeline = useCallback(async (days: number = 7) => {
    if (!user?.id) return [];

    try {
      const timeline = await memoryApi.getUserEmotionTimeline(user.id, days);
      return timeline.timeline || [];
    } catch (err) {
      console.error('Error getting emotion timeline:', err);
      return [];
    }
  }, [user?.id]);

  
  useEffect(() => {
    if (autoLoadMemory && user?.id && !initialMemoryLoaded.current) {
      initialMemoryLoaded.current = true;
      loadUserMemory();
    }
  }, [autoLoadMemory, user?.id, loadUserMemory]);

  return {
    
    isLoading,
    memorySummary,
    conversationContext,
    conversationHistory,
    currentSessionId,
    error,

    
    loadUserMemory,
    generateContext,
    addUserMessage,
    addAssistantMessage,
    searchMemory,
    endSession,
    clearConversationHistory,
    getEmotionTimeline,

    
    getWelcomeMessage,
    hasMemory: !!memorySummary && memorySummary.memory_count > 0,
    isFirstTimeUser: !memorySummary || memorySummary.memory_count === 0,
  };
};