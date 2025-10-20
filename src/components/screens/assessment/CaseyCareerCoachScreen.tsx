import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useHumeVoice } from "@/hooks/useHumeVoice";
import { config } from "@/config/settings";
import type { ProsodyScores } from "@/services/hume";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Brain,
  Heart,
  MessageSquare,
  Settings,
  ChevronDown,
  Loader2,
} from "lucide-react";
import {
  IconMoodSmile,
  IconBrain,
  IconHeart,
  IconUser,
} from "@tabler/icons-react";
import { Button } from "@/components/common/ui/button";
import { Card } from "@/components/common/ui/card";
import { Badge } from "@/components/common/ui/badge";
import { Progress } from "@/components/common/ui/progress";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/common/ui/avatar";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/common/ui/tabs";
import { MobileVoiceInterface } from "@/components/voice/MobileVoiceInterface";

interface CaseyCareerCoachScreenProps {
  userId?: string;
}

export const CaseyCareerCoachScreen: React.FC<CaseyCareerCoachScreenProps> = ({
  userId = "career-seeker",
}) => {
  const [sessionNotes, setSessionNotes] = useState<string[]>([]);
  const [userContext, setUserContext] = useState("");
  const [contextHistory, setContextHistory] = useState<string[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [sessionProgress, setSessionProgress] = useState(0);
  const [showMobileVersion, setShowMobileVersion] = useState(false);

  
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      setShowMobileVersion(mobile);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const addSessionNote = (note: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setSessionNotes((prev) => [...prev, `${timestamp}: ${note}`]);
  };

  
  if (showMobileVersion) {
    return <MobileVoiceInterface userId={userId} />;
  }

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
    sendContext,
    formatEmotionScore,
    getTopEmotions,
  } = useHumeVoice({
    userId,
    autoConnect: true,
    enableMemory: true,
    enableConversationThreads: true,
    onProsodyReceived: (scores: ProsodyScores) => {
      if (dominantEmotion) {
        addSessionNote(
          `Detected ${dominantEmotion} (${formatEmotionScore(
            scores[dominantEmotion]
          )}%)`
        );
      }
    },
    onUserMessage: (text: string) => {
      addSessionNote(
        `You shared: "${text.substring(0, 60)}${text.length > 60 ? "..." : ""}"`
      );
      setSessionProgress((prev) => Math.min(prev + 5, 100));
    },
    onAssistantMessage: (text: string) => {
      addSessionNote(
        `Casey responded: "${text.substring(0, 60)}${
          text.length > 60 ? "..." : ""
        }"`
      );
      setSessionProgress((prev) => Math.min(prev + 3, 100));
    },
    onConversationStart: () => {
      addSessionNote(` Career coaching session started with Casey`);
      setSessionProgress(10);
    },
  });

  const handleStartSession = async () => {
    addSessionNote(
      ` Connecting to Casey with Hume Config: ${config.hume.configId}`
    );
    try {
      await connect();
    } catch (err) {
      addSessionNote(` Connection failed: ${err}`);
    }
  };

  const handleEndSession = () => {
    addSessionNote(` Ending career coaching session`);
    disconnect();
  };

  const handleSendContext = async () => {
    if (!userContext.trim() || !isConnected) return;

    try {
      await sendContext(userContext, "Persistent");
      addSessionNote(
        ` Context sent: "${userContext.substring(0, 50)}${
          userContext.length > 50 ? "..." : ""
        }"`
      );
      setContextHistory((prev) => [...prev, userContext]);
      setUserContext("");
    } catch (error) {
      addSessionNote(` Failed to send context: ${error}`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {}
      {!isMobile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed top-4 right-4 z-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowMobileVersion(!showMobileVersion)}
            className="shadow-lg">
             {showMobileVersion ? "Desktop" : "Mobile"} View
          </Button>
        </motion.div>
      )}

      <div className="max-w-7xl mx-auto">
        {}
        <motion.header
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-card/50 backdrop-blur-sm border-b sticky top-0 z-40">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-4">
                <motion.div whileHover={{ scale: 1.05 }} className="relative">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src="/casey-avatar.png" alt="Casey AI" />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/70 text-white">
                      <IconBrain size={24} />
                    </AvatarFallback>
                  </Avatar>
                  {isConnected && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -bottom-1 -right-1 w-4 h-4 bg-success rounded-full border-2 border-background"
                    />
                  )}
                </motion.div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                    Casey AI Career Coach
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    AI-powered career guidance through empathetic conversation
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                {isConnected && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    <Badge className="bg-success/10 text-success border-success/20">
                      <motion.div
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-2 h-2 bg-success rounded-full mr-2"
                      />
                      Connected
                    </Badge>
                  </motion.div>
                )}
                <Button variant="ghost" size="sm">
                  <Settings size={16} />
                </Button>
              </div>
            </div>

            {}
            <AnimatePresence>
              {isConnected && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Session Progress
                    </span>
                    <span className="font-medium">{sessionProgress}%</span>
                  </div>
                  <Progress value={sessionProgress} className="h-2" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.header>

        {}
        <div className="p-6">
          <Tabs defaultValue="voice" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-flex">
              <TabsTrigger
                value="voice"
                className="flex items-center space-x-2">
                <Mic size={16} />
                <span className="hidden sm:inline">Voice</span>
              </TabsTrigger>
              <TabsTrigger value="chat" className="flex items-center space-x-2">
                <MessageSquare size={16} />
                <span className="hidden sm:inline">Chat</span>
              </TabsTrigger>
              <TabsTrigger
                value="emotions"
                className="flex items-center space-x-2">
                <IconHeart size={16} />
                <span className="hidden sm:inline">Emotions</span>
              </TabsTrigger>
              <TabsTrigger
                value="activity"
                className="flex items-center space-x-2">
                <Settings size={16} />
                <span className="hidden sm:inline">Activity</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="voice" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {}
                <div className="lg:col-span-2">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}>
                    <Card className="p-8 text-center space-y-6">
                      {!isConnected ? (
                        <>
                          <motion.div
                            animate={{ y: [0, -8, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                            <IconBrain size={40} className="text-white" />
                          </motion.div>
                          <div>
                            <h2 className="text-2xl font-bold mb-3">
                              Ready to Start Your Career Journey?
                            </h2>
                            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                              Connect with Casey for personalized career
                              guidance through AI-powered conversation and
                              RIASEC assessment.
                            </p>
                          </div>
                          <Button
                            onClick={handleStartSession}
                            disabled={isConnecting}
                            size="lg"
                            className="rounded-full px-8 py-6 text-lg">
                            {isConnecting ? (
                              <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Connecting to Casey...
                              </>
                            ) : (
                              <>
                                <Phone className="w-5 h-5 mr-2" />
                                Start Career Coaching
                              </>
                            )}
                          </Button>
                        </>
                      ) : (
                        <>
                          <motion.div
                            animate={{
                              scale: isRecording ? [1, 1.05, 1] : 1,
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: isRecording ? Infinity : 0,
                            }}
                            className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center transition-all duration-300 ${
                              isRecording
                                ? "bg-destructive voice-recording shadow-lg"
                                : "bg-primary hover:bg-primary/90 shadow-md"
                            }`}>
                            <Button
                              onClick={
                                isRecording ? stopRecording : startRecording
                              }
                              variant="ghost"
                              size="lg"
                              className="w-full h-full rounded-full text-white hover:bg-transparent">
                              {isRecording ? (
                                <MicOff size={48} />
                              ) : (
                                <Mic size={48} />
                              )}
                            </Button>
                          </motion.div>

                          <div className="space-y-2">
                            <h3 className="text-xl font-semibold">
                              {isRecording
                                ? "Listening..."
                                : isEVISpeaking
                                ? "Casey is speaking..."
                                : "Tap to speak with Casey"}
                            </h3>
                            <p className="text-muted-foreground">
                              {isRecording
                                ? "Speak naturally about your career interests and goals"
                                : isEVISpeaking
                                ? "Casey is providing personalized career guidance"
                                : "Start a natural conversation about your career aspirations"}
                            </p>
                          </div>

                          {}
                          <div className="flex items-end justify-center space-x-1 h-12">
                            {[...Array(7)].map((_, i) => (
                              <motion.div
                                key={i}
                                className={`w-2 bg-gradient-to-t from-primary to-primary/50 rounded-full ${
                                  isRecording || isEVISpeaking
                                    ? "voice-wave"
                                    : ""
                                }`}
                                style={{
                                  height:
                                    isRecording || isEVISpeaking
                                      ? `${16 + Math.random() * 24}px`
                                      : "4px",
                                }}
                                animate={{
                                  height:
                                    isRecording || isEVISpeaking
                                      ? [4, 16 + Math.random() * 24, 4]
                                      : 4,
                                }}
                                transition={{
                                  duration: 0.8,
                                  repeat:
                                    isRecording || isEVISpeaking ? Infinity : 0,
                                  delay: i * 0.1,
                                }}
                              />
                            ))}
                          </div>

                          <div className="flex space-x-3">
                            <Button
                              onClick={handleEndSession}
                              variant="outline"
                              className="flex-1">
                              <PhoneOff className="w-4 h-4 mr-2" />
                              End Session
                            </Button>
                          </div>
                        </>
                      )}
                    </Card>
                  </motion.div>
                </div>

                {}
                <div className="lg:col-span-1 space-y-6">
                  {}
                  <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}>
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <IconUser className="w-5 h-5 mr-2 text-primary" />
                        Personal Context
                      </h3>

                      <div className="space-y-4">
                        <textarea
                          value={userContext}
                          onChange={(e) => setUserContext(e.target.value)}
                          placeholder="Tell Casey about yourself: age, education, interests, career goals, experience, etc. This helps Casey provide personalized guidance."
                          className="w-full h-32 px-3 py-2 border border-input rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-ring text-sm"
                          disabled={!isConnected}
                        />

                        <Button
                          onClick={handleSendContext}
                          disabled={!isConnected || !userContext.trim()}
                          className="w-full">
                          Send Context to Casey
                        </Button>
                      </div>

                      {contextHistory.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium mb-2">
                            Context History:
                          </h4>
                          <div className="space-y-1 max-h-32 overflow-y-auto hide-scrollbar">
                            {contextHistory.map((ctx, index) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-xs bg-muted p-2 rounded">
                                {ctx.substring(0, 80)}
                                {ctx.length > 80 ? "..." : ""}
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      )}
                    </Card>
                  </motion.div>

                  {}
                  <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}>
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Phone className="w-5 h-5 mr-2 text-primary" />
                        Session Status
                      </h3>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Connection:</span>
                          <Badge
                            variant={isConnected ? "default" : "secondary"}>
                            {isConnected ? "Connected" : "Disconnected"}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Recording:</span>
                          <Badge
                            variant={isRecording ? "destructive" : "secondary"}>
                            {isRecording ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm">Casey Speaking:</span>
                          <Badge
                            variant={isEVISpeaking ? "default" : "secondary"}>
                            {isEVISpeaking ? "Speaking" : "Listening"}
                          </Badge>
                        </div>
                      </div>

                      {error && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                          <p className="text-sm text-destructive font-medium">
                            Connection Error
                          </p>
                          <p className="text-xs text-destructive/80 mt-1">
                            {error}
                          </p>
                          <div className="mt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                window.open("/diagnostic", "_blank")
                              }
                              className="text-xs">
                               Run Diagnostics
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </Card>
                  </motion.div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="chat" className="space-y-6">
              <Card className="h-[600px] flex flex-col">
                <div className="p-6 border-b">
                  <h3 className="text-lg font-semibold flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2 text-primary" />
                    Conversation History
                  </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4 hide-scrollbar">
                  {conversationMessages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-center">
                      <div>
                        <MessageSquare
                          size={48}
                          className="mx-auto text-muted-foreground mb-4"
                        />
                        <p className="text-muted-foreground">
                          Your conversation with Casey will appear here
                        </p>
                      </div>
                    </div>
                  ) : (
                    conversationMessages.map((message, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`flex ${
                          message.type === "user"
                            ? "justify-end"
                            : "justify-start"
                        }`}>
                        <div
                          className={`flex items-start space-x-3 max-w-[80%] ${
                            message.type === "user"
                              ? "flex-row-reverse space-x-reverse"
                              : ""
                          }`}>
                          <Avatar className="w-8 h-8 flex-shrink-0">
                            {message.type === "user" ? (
                              <AvatarFallback className="bg-primary text-white">
                                <IconUser size={16} />
                              </AvatarFallback>
                            ) : (
                              <AvatarFallback className="bg-secondary">
                                <IconBrain size={16} />
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div
                            className={`p-4 rounded-2xl ${
                              message.type === "user"
                                ? "bg-primary text-primary-foreground rounded-br-md"
                                : "bg-muted rounded-bl-md"
                            }`}>
                            <p className="text-sm">{message.text}</p>
                            <p className="text-xs opacity-70 mt-2">
                              {message.timestamp.toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="emotions" className="space-y-6">
              {lastProsodyScores ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}>
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <IconHeart className="w-5 h-5 mr-2 text-primary" />
                        Dominant Emotion
                      </h3>
                      <div className="text-center">
                        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                          <IconMoodSmile size={32} className="text-primary" />
                        </div>
                        <h4 className="text-2xl font-bold capitalize mb-2">
                          {dominantEmotion}
                        </h4>
                        <p className="text-3xl font-bold text-primary">
                          {formatEmotionScore(
                            lastProsodyScores[dominantEmotion]
                          )}
                          %
                        </p>
                      </div>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.1 }}>
                    <Card className="p-6">
                      <h3 className="text-lg font-semibold mb-4">
                        Top Emotions
                      </h3>
                      <div className="space-y-3">
                        {getTopEmotions(lastProsodyScores, 5).map(
                          ([emotion, score], index) => (
                            <motion.div
                              key={emotion}
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: index * 0.1 }}
                              className="flex items-center justify-between">
                              <span className="capitalize font-medium">
                                {emotion}
                              </span>
                              <div className="flex items-center space-x-2">
                                <Progress
                                  value={score * 100}
                                  className="w-20 h-2"
                                />
                                <span className="text-sm font-bold min-w-[3rem] text-right">
                                  {formatEmotionScore(score)}%
                                </span>
                              </div>
                            </motion.div>
                          )
                        )}
                      </div>
                    </Card>
                  </motion.div>
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <IconHeart
                    size={48}
                    className="mx-auto text-muted-foreground mb-4"
                  />
                  <h3 className="text-lg font-semibold mb-2">
                    No Emotional Data Yet
                  </h3>
                  <p className="text-muted-foreground">
                    Start a conversation to see real-time emotion analysis
                  </p>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <Card className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Session Activity</h3>
                  <Button
                    onClick={() => setSessionNotes([])}
                    variant="outline"
                    size="sm">
                    Clear
                  </Button>
                </div>

                <div className="bg-card border rounded-lg p-4 font-mono text-sm max-h-96 overflow-y-auto hide-scrollbar">
                  {sessionNotes.length === 0 ? (
                    <div className="text-muted-foreground text-center py-8">
                      Session activity will appear here...
                    </div>
                  ) : (
                    sessionNotes.map((note, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="mb-2 text-xs text-muted-foreground">
                        {note}
                      </motion.div>
                    ))
                  )}
                </div>
              </Card>

              {}
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5">
                <h3 className="font-semibold mb-4 flex items-center">
                   How to Use Casey
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start space-x-3">
                    <Badge className="mt-0.5">1</Badge>
                    <div>
                      <p className="font-medium">Start Session</p>
                      <p className="text-muted-foreground">
                        Click "Start Career Coaching" to connect with Casey
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="mt-0.5">2</Badge>
                    <div>
                      <p className="font-medium">Begin Speaking</p>
                      <p className="text-muted-foreground">
                        Talk naturally about your career interests and goals
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="mt-0.5">3</Badge>
                    <div>
                      <p className="font-medium">RIASEC Assessment</p>
                      <p className="text-muted-foreground">
                        Casey will conduct personality assessment through
                        conversation
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Badge className="mt-0.5">4</Badge>
                    <div>
                      <p className="font-medium">Get Recommendations</p>
                      <p className="text-muted-foreground">
                        Receive personalized career suggestions
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-background rounded-lg border">
                    <p className="font-medium mb-2">
                       Sample conversation starters:
                    </p>
                    <ul className="space-y-1 text-xs text-muted-foreground">
                      <li>
                        • "I'm looking for career guidance and don't know where
                        to start"
                      </li>
                      <li>
                        • "I love working with my hands and building things"
                      </li>
                      <li>
                        • "I'm thinking about changing careers but feeling
                        overwhelmed"
                      </li>
                      <li>
                        • "I enjoy helping people but not sure what career fits"
                      </li>
                    </ul>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default CaseyCareerCoachScreen;
