import React, { useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, PhoneOff, Loader2 } from "lucide-react";
import { useHumeVoice } from "../../hooks/useHumeVoice";
import type { ProsodyScores } from "../../services/hume";
import { VoiceVisualization } from "./VoiceVisualization";

interface HumeVoiceInterfaceProps {
  
  userId?: string;

  
  mode?: "compact" | "full";

  
  className?: string;

  
  iconSize?: number;

  
  visualizationScale?: number;

  
  autoConnect?: boolean;

  
  onProsodyReceived?: (scores: ProsodyScores) => void;

  
  onUserMessage?: (text: string) => void;

  
  onAssistantMessage?: (text: string) => void;

  
  showVisualFeedback?: boolean;

  
  showMicIcon?: boolean;

  
  externalIsConnected?: boolean;

  
  externalIsRecording?: boolean;

  
  externalIsConnecting?: boolean;

  
  externalIsEVISpeaking?: boolean;

  
  externalConnect?: () => Promise<void>;

  
  externalStartRecording?: () => Promise<void>;

  
  externalStopRecording?: () => Promise<void>;

  
  externalForceDisconnect?: () => void;
}

export const HumeVoiceInterface: React.FC<HumeVoiceInterfaceProps> = ({
  userId = "user",
  mode = "full",
  className = "",
  iconSize,
  visualizationScale,
  autoConnect = false,
  showVisualFeedback = true,
  showMicIcon = true,
  externalIsConnected,
  externalIsRecording,
  externalIsConnecting,
  externalIsEVISpeaking,
  externalConnect,
  externalStartRecording,
  externalStopRecording,
  externalForceDisconnect,
  onProsodyReceived,
  onUserMessage,
  onAssistantMessage,
}) => {
  
  const useExternalState = externalIsConnected !== undefined;
  
  const internalHook = useHumeVoice({
    userId,
    autoConnect: useExternalState ? false : autoConnect,
    onProsodyReceived,
    onUserMessage,
    onAssistantMessage,
  });

  const {
    isConnected,
    isRecording,
    isConnecting,
    isEVISpeaking,
    connect,
    startRecording,
    stopRecording,
    forceDisconnect,
  } = useExternalState ? {
    isConnected: externalIsConnected ?? false,
    isRecording: externalIsRecording ?? false,
    isConnecting: externalIsConnecting ?? false,
    isEVISpeaking: externalIsEVISpeaking ?? false,
    connect: externalConnect ?? (() => Promise.resolve()),
    startRecording: externalStartRecording ?? (() => Promise.resolve()),
    stopRecording: externalStopRecording ?? (() => Promise.resolve()),
    forceDisconnect: externalForceDisconnect ?? (() => {}),
  } : internalHook;

  
  const handleMicrophoneClick = async () => {
    if (isRecording) {
      
      await stopRecording();
    } else if (isConnected) {
      
      await startRecording();
    } else {
      
      await connect();
      
    }
  };

  
  useEffect(() => {
    if (isConnected && !isRecording && !isConnecting) {
      
      const timer = setTimeout(() => {
        console.log("️ Starting recording after connection delay");
        startRecording();
      }, 500); 

      return () => clearTimeout(timer);
    }
  }, [isConnected, isRecording, isConnecting, startRecording]);

  
  const getButtonStyles = () => {
    const baseStyles =
      "rounded-full flex items-center justify-center transition-all duration-500 ease-in-out relative overflow-hidden border-white";

    let colorStyles = "";
    if (isConnecting) {
      colorStyles =
        "bg-gradient-to-br from-primary-500 to-primary-600 cursor-wait animate-pulse shadow-lg";
    } else {
      colorStyles =
        "bg-gradient-to-br from-primary-300 via-primary-700 to-primary-800 hover:from-primary-200 hover:via-primary-600 hover:to-primary-700 shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300";
    }

    return `${baseStyles} ${colorStyles} ${className}`;
  };

  const finalIconSize = iconSize || (mode === "compact" ? 24 : 48);
  const finalVisualizationScale = visualizationScale || (mode === "compact" ? 0.2 : 0.6);

  if (mode === "compact") {
    return (
      <div className="relative">
        <button
          onClick={handleMicrophoneClick}
          disabled={isConnecting}
          className={getButtonStyles()}
          aria-label={
            isRecording 
              ? "Pause voice input" 
              : isConnected 
                ? "Start voice input" 
                : "Connect and start voice input"
          }>
          {}
          {showVisualFeedback && (
            <div 
              className="absolute inset-0 rounded-full opacity-60 transition-all duration-300 ease-in-out"
              style={{ transform: `scale(${finalVisualizationScale})` }}>
              <VoiceVisualization
                isActive={isConnecting || isRecording}
                isSpeaking={isEVISpeaking}
              />
            </div>
          )}

          {}
          {showMicIcon && (
            <div className="relative z-10">
              {isConnecting ? (
                <Loader2 size={finalIconSize} className="text-white animate-spin" />
              ) : isRecording ? (
                <MicOff size={finalIconSize} className="text-white" />
              ) : (
                <Mic size={finalIconSize} className="text-white" />
              )}
            </div>
          )}
        </button>
      </div>
    );
  }

  
  return (
    <div className={`${className}`}>
      {}
      <motion.div
        animate={{
          scale:
            isConnecting || isRecording || isEVISpeaking ? [1, 1.02, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: isConnecting || isRecording || isEVISpeaking ? Infinity : 0,
          ease: "easeInOut",
        }}>
        <button
          onClick={handleMicrophoneClick}
          disabled={isConnecting}
          className={getButtonStyles()}>
          {}
          {showVisualFeedback && (
            <div 
              className="absolute inset-0 rounded-full opacity-80 transition-all duration-300 ease-in-out"
              style={{ transform: `scale(${finalVisualizationScale})` }}>
              <VoiceVisualization
                isActive={isConnecting || isRecording}
                isSpeaking={isEVISpeaking}
              />
            </div>
          )}

          {}
          {showMicIcon && (
            <div className="relative z-10">
              {isConnecting ? (
                <Loader2 size={finalIconSize} className="text-white animate-spin" />
              ) : isRecording ? (
                <MicOff size={finalIconSize} className="text-white" />
              ) : (
                <Mic size={finalIconSize} className="text-white" />
              )}
            </div>
          )}
        </button>
      </motion.div>
    </div>
  );
};

export default HumeVoiceInterface;
