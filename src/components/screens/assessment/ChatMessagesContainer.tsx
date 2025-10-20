import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import type { Message } from "./types";

interface ChatMessagesContainerProps {
  messages: Message[];
}

export const ChatMessagesContainer: React.FC<ChatMessagesContainerProps> = ({
  messages,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    setIsNearBottom(isAtBottom);
    setShowScrollToBottom(!isAtBottom && messages.length > 3);
  };

  useEffect(() => {
    
    if (isNearBottom) {
      scrollToBottom();
    }
  }, [messages, isNearBottom]);

  
  useEffect(() => {
    scrollToBottom("auto");
  }, []);

  return (
    <div className="relative h-full flex flex-col">
      <div className="flex-1 overflow-hidden">
        <div 
          ref={scrollContainerRef}
          className="h-full overflow-y-auto smooth-scroll chat-scroll"
          onScroll={handleScroll}
        >
          <div className="max-w-5xl mx-auto p-4 sm:p-6 pb-24 space-y-4 sm:space-y-6">
            <AnimatePresence>
              {messages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  index={index}
                />
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {}
      {showScrollToBottom && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={() => scrollToBottom()}
          className="absolute bottom-4 right-6 bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-20"
          aria-label="Scroll to bottom"
        >
          <ChevronDown size={20} />
        </motion.button>
      )}
    </div>
  );
};