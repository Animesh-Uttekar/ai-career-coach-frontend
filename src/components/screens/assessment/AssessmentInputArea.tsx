import React from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { Button } from "@/components/common/ui/button";
import HumeVoiceSet from "@/components/voice/HumeVoiceSet";

interface AssessmentInputAreaProps {
  inputValue: string;
  setInputValue: (value: string) => void;
  onTextSubmit: (e: React.FormEvent) => void;
  onVoiceMessage: (text: string) => void;
  isConnected: boolean;
  isRecording: boolean;
  isConnecting: boolean;
  isEVISpeaking: boolean;
  onConnect: () => Promise<void>;
  onStartRecording: () => Promise<void>;
  onStopRecording: () => Promise<void>;
  onForceDisconnect: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  userId?: string;
}

export const AssessmentInputArea: React.FC<AssessmentInputAreaProps> = ({
  inputValue,
  setInputValue,
  onTextSubmit,
  onVoiceMessage,
  isConnected,
  isRecording,
  isConnecting,
  isEVISpeaking,
  onConnect,
  onStartRecording,
  onStopRecording,
  onForceDisconnect,
  inputRef,
  userId,
}) => {
  return (
    <div className="border-t border-primary-100 bg-white/95 backdrop-blur-xl p-3 sm:p-4 shadow-xl">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center space-x-3 max-w-5xl mx-auto">
        
        {}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <HumeVoiceSet
            voiceClassName="p-2"
            iconSize={28}
            isConnected={isConnected}
            isRecording={isRecording}
            isConnecting={isConnecting}
            isEVISpeaking={isEVISpeaking}
            onConnect={onConnect}
            onStartRecording={onStartRecording}
            onStopRecording={onStopRecording}
            onForceDisconnect={onForceDisconnect}
            onUserMessage={onVoiceMessage}
            userId={userId}
          />
        </motion.div>

        {}
        <form onSubmit={onTextSubmit} className="flex-1 flex space-x-2">
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                isRecording
                  ? "Recording voice input... (you can still type)"
                  : "Type your response here..."
              }
              className="w-full px-4 py-3 bg-white border-2 border-primary-200 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 disabled:opacity-50 disabled:cursor-not-allowed shadow-md text-gray-700 placeholder-gray-400 transition-all duration-300 text-sm"
            />
          </div>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              type="submit"
              disabled={
                !inputValue.trim()
              }
              size="sm"
              className="bg-gradient-to-r from-primary-700 to-primary-600 hover:from-primary-600 hover:to-primary-500 text-white px-4 py-3 shadow-md transition-all duration-300 disabled:opacity-50 rounded-full">
              <Send className="w-4 h-4" />
            </Button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  );
};