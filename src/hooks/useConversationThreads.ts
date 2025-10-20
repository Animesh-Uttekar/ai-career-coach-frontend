
import { useState, useEffect, useCallback } from 'react';
import { memoryApi, type ConversationThread, type ConversationHistory } from '@/services/memoryApi';
import { useAuth } from './useAuth';

interface UseConversationThreadsProps {
  autoLoad?: boolean;
  limit?: number;
  status?: string;
}

export const useConversationThreads = ({
  autoLoad = true,
  limit = 20,
  status = 'active'
}: UseConversationThreadsProps = {}) => {
  const { user } = useAuth();
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [currentHistory, setCurrentHistory] = useState<ConversationHistory | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const loadThreads = useCallback(async () => {
    if (!user?.id || isLoading) return;

    try {
      setIsLoading(true);
      setError(null);
      
      const response = await memoryApi.getUserConversationThreads(user.id, limit, status);
      setThreads(response.threads || []);
      
      return response.threads;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load conversation threads';
      setError(errorMessage);
      console.error('Error loading conversation threads:', err);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, limit, status, isLoading]);

  const createThread = useCallback(async (
    humeChatGroupId: string,
    humeChatId?: string,
    title?: string,
    conversationType: string = 'career_coaching'
  ): Promise<ConversationThread | null> => {
    if (!user?.id) return null;

    try {
      setError(null);
      
      const newThread = await memoryApi.createConversationThread({
        user_id: user.id,
        hume_chat_group_id: humeChatGroupId,
        hume_chat_id: humeChatId,
        title: title || `Conversation ${new Date().toLocaleDateString()}`,
        conversation_type: conversationType
      });
      
      
      setThreads(prev => [newThread, ...prev]);
      setCurrentThreadId(newThread.id);
      
      return newThread;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create conversation thread';
      setError(errorMessage);
      console.error('Error creating conversation thread:', err);
      return null;
    }
  }, [user?.id]);

  const updateThread = useCallback(async (
    threadId: string,
    updates: {
      title?: string;
      summary?: string;
      status?: string;
      dominant_emotions?: Record<string, any>;
      key_insights?: string[];
    }
  ): Promise<ConversationThread | null> => {
    try {
      setError(null);
      
      const updatedThread = await memoryApi.updateConversationThread(threadId, updates);
      
      
      setThreads(prev => 
        prev.map(thread => 
          thread.id === threadId ? updatedThread : thread
        )
      );
      
      return updatedThread;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update conversation thread';
      setError(errorMessage);
      console.error('Error updating conversation thread:', err);
      return null;
    }
  }, []);

  const deleteThread = useCallback(async (threadId: string): Promise<boolean> => {
    try {
      setError(null);
      
      await memoryApi.deleteConversationThread(threadId);
      
      
      setThreads(prev => prev.filter(thread => thread.id !== threadId));
      
      
      if (currentThreadId === threadId) {
        setCurrentThreadId(null);
        setCurrentHistory(null);
      }
      
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete conversation thread';
      setError(errorMessage);
      console.error('Error deleting conversation thread:', err);
      return false;
    }
  }, [currentThreadId]);

  const loadThreadHistory = useCallback(async (threadId: string): Promise<ConversationHistory | null> => {
    try {
      setIsLoadingHistory(true);
      setError(null);
      
      const history = await memoryApi.getConversationHistory(threadId);
      setCurrentHistory(history);
      setCurrentThreadId(threadId);
      
      return history;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load conversation history';
      setError(errorMessage);
      console.error('Error loading conversation history:', err);
      return null;
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const syncThreadWithHume = useCallback(async (threadId: string) => {
    try {
      setError(null);
      
      const syncResult = await memoryApi.syncConversationThreadWithHume(threadId);
      
      
      setThreads(prev => 
        prev.map(thread => 
          thread.id === threadId ? syncResult.thread : thread
        )
      );
      
      return syncResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to sync with Hume API';
      setError(errorMessage);
      console.error('Error syncing thread with Hume:', err);
      return null;
    }
  }, []);

  const findThreadByHumeId = useCallback((humeChatGroupId: string): ConversationThread | null => {
    return threads.find(thread => thread.hume_chat_group_id === humeChatGroupId) || null;
  }, [threads]);

  const getOrCreateThreadForHume = useCallback(async (
    humeChatGroupId: string,
    humeChatId?: string,
    title?: string
  ): Promise<ConversationThread | null> => {
    
    const existingThread = findThreadByHumeId(humeChatGroupId);
    if (existingThread) {
      
      if (humeChatId && existingThread.hume_chat_id !== humeChatId) {
        return await updateThread(existingThread.id, {
          
          
        });
      }
      return existingThread;
    }
    
    
    return await createThread(humeChatGroupId, humeChatId, title);
  }, [findThreadByHumeId, createThread, updateThread]);

  const clearCurrentThread = useCallback(() => {
    setCurrentThreadId(null);
    setCurrentHistory(null);
  }, []);

  const refreshThreads = useCallback(async () => {
    return await loadThreads();
  }, [loadThreads]);

  
  useEffect(() => {
    if (autoLoad && user?.id && !isLoading && threads.length === 0) {
      loadThreads();
    }
  }, [autoLoad, user?.id, isLoading, threads.length, loadThreads]);

  return {
    
    threads,
    isLoading,
    isLoadingHistory,
    error,
    currentThreadId,
    currentHistory,

    
    loadThreads,
    createThread,
    updateThread,
    deleteThread,
    loadThreadHistory,
    syncThreadWithHume,
    findThreadByHumeId,
    getOrCreateThreadForHume,
    clearCurrentThread,
    refreshThreads,

    
    threadCount: threads.length,
    hasThreads: threads.length > 0,
    currentThread: threads.find(t => t.id === currentThreadId) || null,
  };
};