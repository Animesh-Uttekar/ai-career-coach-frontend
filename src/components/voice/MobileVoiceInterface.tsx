import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  MessageSquare,
  Settings,
  Home,
  User,
} from "lucide-react";
import {
  IconMoodSmile,
  IconBrain,
  IconHeart,
  IconPlayerPlay,
} from "@tabler/icons-react";
import { Button } from "../common/ui/button";
import { Card } from "../common/ui/card";
import { Badge } from "../common/ui/badge";
import { Progress } from "../common/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "../common/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../common/ui/tabs";
import { useHumeVoice } from "../../hooks/useHumeVoice";
import type { ProsodyScores } from "../../services/hume";

interface MobileVoiceInterfaceProps {
  userId?: string;
}

const EmotionWave = ({ isActive }: { isActive: boolean }) => (
  <div className="flex items-end justify-center space-x-1 h-8">
    {[...Array(5)].map((_, i) => (
      <motion.div
        key={i}
        className={`w-1 bg-gradient-to-t from-primary to-primary/50 rounded-full ${
          isActive ? "voice-wave" : ""
        }`}
        style={{ height: isActive ? `${20 + Math.random() * 12}px` : "4px" }}
        animate={{
          height: isActive ? [4, 20 + Math.random() * 12, 4] : 4,
        }}
        transition={{
          duration: 0.8,
          repeat: isActive ? Infinity : 0,
          delay: i * 0.1,
        }}
      />
    ))}
  </div>
);

const EmotionCard = ({
  emotion,
  score,
}: {
  emotion: string;
  score: number;
}) => (
  <motion.div
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    className="flex items-center space-x-2 p-2 rounded-lg bg-muted/50">
    <IconMoodSmile size={16} className="text-primary" />
    <div className="flex-1 min-w-0">
      <p className="text-xs font-medium truncate capitalize">{emotion}</p>
      <Progress value={score * 100} className="h-1 mt-1" />
    </div>
    <span className="text-xs font-bold text-primary">
      {Math.round(score * 100)}%
    </span>
  </motion.div>
);

export const MobileVoiceInterface: React.FC<MobileVoiceInterfaceProps> = ({
  userId = "mobile-user",
}) => {
  const [sessionProgress, setSessionProgress] = useState(0);
  const [currentTab, setCurrentTab] = useState("voice");
  const [showEmotions, setShowEmotions] = useState(false);

  const {
    isConnected,
    isRecording,
    isConnecting,
    error,
    lastProsodyScores,
    dominantEmotion,
    conversationMessages,
    isEVISpeaking,
    connect,
    disconnect,
    startRecording,
    stopRecording,
    formatEmotionScore,
    getTopEmotions,
  } = useHumeVoice({
    userId,
    onProsodyReceived: (scores: ProsodyScores) => {
      setShowEmotions(true);
      setTimeout(() => setShowEmotions(false), 3000);
    },
    onUserMessage: () => {
      setSessionProgress((prev) => Math.min(prev + 5, 100));
    },
    onAssistantMessage: () => {
      setSessionProgress((prev) => Math.min(prev + 3, 100));
    },
    onConversationStart: () => {
      setSessionProgress(10);
    },
  });

  const handleVoiceToggle = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleConnectionToggle = async () => {
    if (isConnected) {
      disconnect();
      setSessionProgress(0);
    } else {
      await connect();
    }
  };

  return (
    <div className="h-screen bg-background flex flex-col safe-area-top safe-area-bottom">
      {}
      <motion.header
        initial={{ y: -50 }}
        animate={{ y: 0 }}
        className="px-4 py-3 border-b bg-card/50 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src="/casey-avatar.png" alt="Casey" />
              <AvatarFallback className="bg-primary text-primary-foreground">
                <IconBrain size={16} />
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-lg font-bold">Casey AI</h1>
              <p className="text-xs text-muted-foreground">Career Coach</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isConnected && (
              <Badge variant="success" className="text-xs">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-2 h-2 bg-success rounded-full mr-1"
                />
                Connected
              </Badge>
            )}
            <Button variant="ghost" size="sm">
              <Settings size={16} />
            </Button>
          </div>
        </div>

        {isConnected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-3">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Session Progress</span>
              <span>{sessionProgress}%</span>
            </div>
            <Progress value={sessionProgress} className="h-1" />
          </motion.div>
        )}
      </motion.header>

      {}
      <main className="flex-1 overflow-hidden">
        <Tabs
          value={currentTab}
          onValueChange={setCurrentTab}
          className="h-full flex flex-col">
          {}
          <div className="flex-1 overflow-hidden">
            <TabsContent value="voice" className="h-full p-4 space-y-4">
              {}
              {!isConnected ? (
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="text-center py-8">
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                    <IconBrain size={32} className="text-white" />
                  </motion.div>
                  <h2 className="text-xl font-bold mb-2">
                    Start Your Career Journey
                  </h2>
                  <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                    Connect with Casey for personalized career guidance through
                    AI-powered conversation.
                  </p>
                  <Button
                    onClick={handleConnectionToggle}
                    disabled={isConnecting}
                    size="lg"
                    className="rounded-full px-8">
                    {isConnecting ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                        />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Phone size={16} className="mr-2" />
                        Start Session
                      </>
                    )}
                  </Button>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  {}
                  <Card className="p-6 text-center space-y-4">
                    <motion.div
                      animate={{
                        scale: isRecording ? [1, 1.05, 1] : 1,
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: isRecording ? Infinity : 0,
                      }}
                      className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                        isRecording
                          ? "bg-destructive voice-recording"
                          : "bg-primary hover:bg-primary/90"
                      }`}>
                      <Button
                        onClick={handleVoiceToggle}
                        variant="ghost"
                        size="lg"
                        className="w-full h-full rounded-full text-white hover:bg-transparent">
                        {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
                      </Button>
                    </motion.div>

                    <div>
                      <h3 className="font-semibold mb-1">
                        {isRecording
                          ? "Listening..."
                          : isEVISpeaking
                          ? "Casey is speaking..."
                          : "Tap to speak"}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {isRecording
                          ? "Speak naturally about your career interests"
                          : "Start a conversation with Casey"}
                      </p>
                    </div>

                    <EmotionWave isActive={isRecording || isEVISpeaking} />
                  </Card>

                  {}
                  <AnimatePresence>
                    {showEmotions && lastProsodyScores && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium flex items-center">
                            <IconHeart
                              size={16}
                              className="mr-2 text-primary"
                            />
                            Your Emotions
                          </h4>
                          {dominantEmotion && (
                            <Badge variant="secondary" className="text-xs">
                              Feeling {dominantEmotion}
                            </Badge>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {getTopEmotions(lastProsodyScores, 4).map(
                            ([emotion, score]) => (
                              <EmotionCard
                                key={emotion}
                                emotion={emotion}
                                score={score}
                              />
                            )
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {}
                  <div className="flex space-x-2">
                    <Button
                      onClick={handleConnectionToggle}
                      variant="outline"
                      size="sm"
                      className="flex-1">
                      <PhoneOff size={16} className="mr-2" />
                      End Session
                    </Button>
                  </div>
                </div>
              )}

              {}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive font-medium">
                      Connection Error
                    </p>
                    <p className="text-xs text-destructive/80 mt-1">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>

            <TabsContent value="chat" className="h-full p-4">
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar">
                  {conversationMessages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-center">
                      <div>
                        <MessageSquare
                          size={48}
                          className="mx-auto text-muted-foreground mb-4"
                        />
                        <p className="text-muted-foreground">
                          Your conversation will appear here
                        </p>
                      </div>
                    </div>
                  ) : (
                    conversationMessages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${
                          message.type === "user"
                            ? "justify-end"
                            : "justify-start"
                        }`}>
                        <div
                          className={`max-w-[85%] p-3 rounded-2xl ${
                            message.type === "user"
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted rounded-bl-md"
                          }`}>
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="profile" className="h-full p-4">
              <div className="text-center py-8">
                <Avatar className="w-20 h-20 mx-auto mb-4">
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    <User size={32} />
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xl font-bold mb-2">Your Profile</h2>
                <p className="text-muted-foreground mb-6">
                  Track your career coaching progress and insights
                </p>
                <Badge variant="secondary">Coming Soon</Badge>
              </div>
            </TabsContent>
          </div>

          {}
          <TabsList className="grid w-full grid-cols-3 rounded-none border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-16 safe-area-bottom">
            <TabsTrigger value="voice" className="flex-col space-y-1 h-full">
              <Mic size={20} />
              <span className="text-xs">Voice</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex-col space-y-1 h-full">
              <MessageSquare size={20} />
              <span className="text-xs">Chat</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex-col space-y-1 h-full">
              <User size={20} />
              <span className="text-xs">Profile</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </main>
    </div>
  );
};

export default MobileVoiceInterface;
