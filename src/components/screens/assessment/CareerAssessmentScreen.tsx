import React, { useState, useRef, useCallback, useEffect } from "react";
import { useHumeVoice } from "@/hooks/useHumeVoice";
import { useAuth } from "@/hooks/useAuth";
import { useMemory } from "@/hooks/useMemory";
import { useConversationThreads } from "@/hooks/useConversationThreads";
import { AssessmentBackground } from "./AssessmentBackground";
import { AssessmentHeader } from "./AssessmentHeader";
import { RiasecScoresDisplay } from "./RiasecScoresDisplay";
import { ChatMessagesContainer } from "./ChatMessagesContainer";
import { AssessmentInputArea } from "./AssessmentInputArea";
import type { Message, AssessmentProgress } from "./types";

const CareerAssessmentScreen: React.FC = () => {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  
  const {
    memorySummary,
    getWelcomeMessage,
    addUserMessage: addMemoryUserMessage,
    addAssistantMessage: addMemoryAssistantMessage,
    hasMemory,
    currentSessionId: memorySessionId
  } = useMemory({
    autoLoadMemory: true,
    trackEmotions: true
  });

  
  const {
    currentThread,
    getOrCreateThreadForHume,
    findThreadByHumeId,
    syncThreadWithHume,
    loadThreadHistory,
    currentHistory,
    error: threadsError,
    isLoading: threadsLoading
  } = useConversationThreads({
    autoLoad: true,
    limit: 10,
    status: 'active'
  });

  
  const [messages, setMessages] = useState<Message[]>([]);
  const [initialMessageSet, setInitialMessageSet] = useState(false);

  const [inputValue, setInputValue] = useState("");
  const [showRiasecScores, setShowRiasecScores] = useState(false);
  const [assessmentProgress, setAssessmentProgress] =
    useState<AssessmentProgress>({
      currentQuestion: 0,
      totalQuestions: 25,
      phase: "Introduction",
      riasecScores: {
        realistic: 0,
        investigative: 0,
        artistic: 0,
        social: 0,
        enterprising: 0,
        conventional: 0,
      },
    });

  
  const handleConversationStart = useCallback((conversationId: string, chatGroupId?: string) => {
    console.log(" Conversation started:", { conversationId, chatGroupId, userId: user?.id });
    
    if (!user?.id || !chatGroupId) return;
    
    
    (async () => {
      try {
        
        const thread = await getOrCreateThreadForHume(
          chatGroupId,
          conversationId,
          `Career Assessment - ${new Date().toLocaleDateString()}`
        );
        
        if (thread) {
          console.log(" Conversation thread created/found:", thread.id);
        } else {
          console.warn(" Failed to create/find conversation thread");
        }
      } catch (error) {
        console.error(" Error managing conversation thread:", error);
      }
    })();
  }, [user?.id, getOrCreateThreadForHume]);

  const handleConversationEnd = useCallback((conversationId: string, chatGroupId?: string) => {
    console.log(" Conversation ended:", { conversationId, chatGroupId, userId: user?.id });
    
    if (!user?.id || !chatGroupId) return;
    
    
    (async () => {
      try {
        
        const existingThread = findThreadByHumeId(chatGroupId);
        if (existingThread) {
          await syncThreadWithHume(existingThread.id);
          console.log(" Conversation thread synced with Hume API");
        }
      } catch (error) {
        console.error(" Error syncing conversation thread:", error);
      }
    })();
  }, [user?.id, findThreadByHumeId, syncThreadWithHume]);

  
  const {
    isConnected: humeIsConnected,
    isRecording: humeIsRecording,
    isConnecting: humeIsConnecting,
    isEVISpeaking: humeIsEVISpeaking,
    connect: humeConnect,
    startRecording: humeStartRecording,
    stopRecording: humeStopRecording,
    forceDisconnect: humeForceDisconnect,
    sendTextMessage: humeSendTextMessage,
    lastProsodyScores,
    conversationId,
    humeChatGroupId,
    humeChatId,
  } = useHumeVoice({
    userId: user?.id || "user",
    autoConnect: true,
    enableMemory: true,
    enableConversationThreads: true,
    sessionId: memorySessionId,
    onUserMessage: handleVoiceMessage,
    onAssistantMessage: handleAssistantMessage,
    onConversationStart: handleConversationStart,
    onConversationEnd: handleConversationEnd,
  });

  
  
  
  if (threadsError) {
    console.error(" Conversation threads error:", threadsError);
  }

  
  const handleSendMessage = useCallback(
    async (content: string, isVoice: boolean = false) => {
      if (!content.trim()) return;

      
      if (humeIsConnected) {
        try {
          setInputValue(""); 
          await humeSendTextMessage(content.trim());
          
          
        } catch (error) {
          console.error("Failed to send text message to Hume:", error);
          
          const userMessage: Message = {
            id: Date.now().toString(),
            role: "user",
            content: content.trim(),
            timestamp: new Date(),
            isVoice,
          };
          setMessages((prev) => [...prev, userMessage]);

          
          setTimeout(() => {
            const errorResponse: Message = {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content:
                "Sorry, I had trouble receiving your message. Please try again or use voice input.",
              timestamp: new Date(),
              emotion: "apologetic",
            };
            setMessages((prev) => [...prev, errorResponse]);
          }, 500);
        }
      } else {
        
        const userMessage: Message = {
          id: Date.now().toString(),
          role: "user",
          content: content.trim(),
          timestamp: new Date(),
          isVoice,
        };

        setMessages((prev) => [...prev, userMessage]);
        setInputValue("");

        
        setTimeout(() => {
          const textResponse: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content:
              "I'm still connecting to our voice chat system. You can continue typing, or wait a moment for voice input to become available!",
            timestamp: new Date(),
            emotion: "patient",
          };

          setMessages((prev) => [...prev, textResponse]);
        }, 1000);
      }

      
      setAssessmentProgress((prev) => ({
        ...prev,
        currentQuestion: Math.min(
          prev.currentQuestion + 1,
          prev.totalQuestions
        ),
      }));
    },
    [humeIsConnected, humeSendTextMessage]
  );

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  function handleVoiceMessage(text: string) {
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text.trim(),
      timestamp: new Date(),
      isVoice: true,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    
    
    
    addMemoryUserMessage(
      text.trim(),
      lastProsodyScores || undefined,
      conversationId || undefined
    ).catch(err => console.error("Memory tracking error:", err));

    
    setAssessmentProgress((prev) => ({
      ...prev,
      currentQuestion: Math.min(prev.currentQuestion + 1, prev.totalQuestions),
    }));
  }

  function handleAssistantMessage(text: string) {
    
    const assistantMessage: Message = {
      id: Date.now().toString(),
      role: "assistant",
      content: text.trim(),
      timestamp: new Date(),
      emotion: "thoughtful",
    };

    setMessages((prev) => [...prev, assistantMessage]);

    
    
    
    addMemoryAssistantMessage(
      text.trim(),
      conversationId || undefined
    ).catch(err => console.error("Memory tracking error:", err));
  }

  const handleToggleScores = () => {
    setShowRiasecScores(!showRiasecScores);
  };

  
  useEffect(() => {
    if (!initialMessageSet && memorySummary !== null) {
      const welcomeMessage: Message = {
        id: "welcome",
        role: "assistant",
        content: getWelcomeMessage(),
        timestamp: new Date(),
        emotion: hasMemory ? "warm" : "excited",
      };

      setMessages([welcomeMessage]);
      setInitialMessageSet(true);
    }
  }, [memorySummary, initialMessageSet, getWelcomeMessage, hasMemory]);

  
  useEffect(() => {
    if (humeIsConnected && memorySummary && hasMemory) {
      const contextText = `User context: ${memorySummary.memory_summary}. Continue the conversation naturally, referencing previous sessions when appropriate.`;
      
      
      
      console.log("Sending memory context to Hume:", contextText);
    }
  }, [humeIsConnected, memorySummary, hasMemory]);

  
  useEffect(() => {
    if (currentThread && humeChatGroupId && currentThread.hume_chat_group_id === humeChatGroupId) {
      console.log(" Loading conversation history for thread:", currentThread.id);
      
      
      loadThreadHistory(currentThread.id).then((history) => {
        if (history && history.messages && history.messages.length > 0) {
          console.log(" Loaded conversation history:", history.messages.length, "messages");
          
          
          const convertedMessages: Message[] = history.messages.map((msg, index) => ({
            id: msg.hume_event_id || `history-${index}`,
            role: (msg.role === "system" ? "assistant" : msg.role) as "user" | "assistant",
            content: msg.content,
            timestamp: new Date(msg.timestamp),
            isVoice: msg.role === "user", 
            emotion: msg.role === "assistant" ? "thoughtful" : undefined,
          }));
          
          
          setMessages(convertedMessages);
          setInitialMessageSet(true);
        } else {
          console.log(" No conversation history found, using welcome message");
        }
      }).catch((error) => {
        console.error(" Failed to load conversation history:", error);
      });
    }
  }, [currentThread, humeChatGroupId, loadThreadHistory]);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-primary-50 pt-16 pb-8 overflow-hidden">
      <AssessmentBackground />

      {}
      <div className="flex-shrink-0">
        <AssessmentHeader
          assessmentProgress={assessmentProgress}
          showRiasecScores={showRiasecScores}
          onToggleScores={handleToggleScores}
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-4">
          <RiasecScoresDisplay
            showRiasecScores={showRiasecScores}
            assessmentProgress={assessmentProgress}
          />
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto smooth-scroll">
        <ChatMessagesContainer messages={messages} />
      </div>

      {}
      <div className="flex-shrink-0">
        <AssessmentInputArea
          inputValue={inputValue}
          setInputValue={setInputValue}
          onTextSubmit={handleTextSubmit}
          onVoiceMessage={handleVoiceMessage}
          isConnected={humeIsConnected}
          isRecording={humeIsRecording}
          isConnecting={humeIsConnecting}
          isEVISpeaking={humeIsEVISpeaking}
          onConnect={humeConnect}
          onStartRecording={humeStartRecording}
          onStopRecording={humeStopRecording}
          onForceDisconnect={humeForceDisconnect}
          inputRef={inputRef}
          userId={user?.id}
        />
      </div>
    </div>
  );
};

export default CareerAssessmentScreen;
