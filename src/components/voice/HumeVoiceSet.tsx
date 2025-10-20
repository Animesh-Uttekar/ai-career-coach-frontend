import React from "react";
import { motion } from "framer-motion";
import { Square } from "lucide-react";
import HumeVoiceInterface from "./HumeVoiceInterface";
import type { ProsodyScores } from "../../services/hume";

interface HumeVoiceSetProps {
  
  userId?: string;

  
  className?: string;

  
  voiceClassName?: string;

  
  iconSize?: number;

  
  autoConnect?: boolean;

  
  isConnected?: boolean;

  
  isRecording?: boolean;

  
  onForceDisconnect?: () => void;

  
  isConnecting?: boolean;

  
  isEVISpeaking?: boolean;

  
  onConnect?: () => Promise<void>;

  
  onStartRecording?: () => Promise<void>;

  
  onStopRecording?: () => Promise<void>;

  
  onProsodyReceived?: (scores: ProsodyScores) => void;

  
  onUserMessage?: (text: string) => void;

  
  onAssistantMessage?: (text: string) => void;

  
  showVisualFeedback?: boolean;
}

export const HumeVoiceSet: React.FC<HumeVoiceSetProps> = ({
  userId = "user",
  className = "",
  voiceClassName = "",
  iconSize = 28,
  autoConnect = false,
  isConnected = false,
  isRecording = false,
  isConnecting = false,
  isEVISpeaking = false,
  onForceDisconnect,
  onConnect,
  onStartRecording,
  onStopRecording,
  showVisualFeedback = true,
  onProsodyReceived,
  onUserMessage,
  onAssistantMessage,
}) => {
  const handleStopDisconnect = () => {
    if (onForceDisconnect) {
      onForceDisconnect();
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {}
      <HumeVoiceInterface
        className={voiceClassName}
        iconSize={iconSize}
        userId={userId}
        autoConnect={autoConnect}
        showVisualFeedback={showVisualFeedback}
        externalIsConnected={isConnected}
        externalIsRecording={isRecording}
        externalIsConnecting={isConnecting}
        externalIsEVISpeaking={isEVISpeaking}
        externalConnect={onConnect}
        externalStartRecording={onStartRecording}
        externalStopRecording={onStopRecording}
        externalForceDisconnect={onForceDisconnect}
        onProsodyReceived={onProsodyReceived}
        onUserMessage={onUserMessage}
        onAssistantMessage={onAssistantMessage}
      />

      {}
      {(isConnected || isRecording) && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleStopDisconnect}
          className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
          aria-label="Stop and disconnect">
          <Square size={16} className="text-white fill-current" />
        </motion.button>
      )}
    </div>
  );
};

export default HumeVoiceSet;
