import React, { useState, useCallback } from "react";
import { useHumeVoice } from "@/hooks/useHumeVoice";
import { config } from "@/config/settings";
import type { ProsodyScores } from "@/services/hume";
import { Mic, MicOff, Phone, PhoneOff, Brain, Heart } from "lucide-react";

interface ChatScreenProps {
  userId?: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  userId = "career-seeker",
}) => {
  const [sessionNotes, setSessionNotes] = useState<string[]>([]);
  const [userContext, setUserContext] = useState("");
  const [contextHistory, setContextHistory] = useState<string[]>([]);
  const [prosodyHistory, setProsodyHistory] = useState<ProsodyScores[]>([]);

  const addSessionNote = useCallback((note: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setSessionNotes((prev) => [...prev, `${timestamp}: ${note}`]);
  }, []);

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
    
    onProsodyReceived: useCallback((scores: ProsodyScores) => {
      
      setProsodyHistory((prev) => [scores, ...prev.slice(0, 4)]);
    }, []),
    onUserMessage: useCallback(
      (text: string) => {
        addSessionNote(
          `You shared: "${text.substring(0, 60)}${
            text.length > 60 ? "..." : ""
          }"`
        );
      },
      [addSessionNote]
    ),
    onAssistantMessage: useCallback(
      (text: string) => {
        addSessionNote(
          `Casey responded: "${text.substring(0, 60)}${
            text.length > 60 ? "..." : ""
          }"`
        );
      },
      [addSessionNote]
    ),
    onConversationStart: useCallback(() => {
      addSessionNote(` Career coaching session started with Casey`);
    }, [addSessionNote]),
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
    <div className="max-w-5xl mx-auto p-4 sm:p-6 bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen pt-20 pb-8 mobile-optimized">
      {}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800">
            Casey AI Career Coach
          </h1>
        </div>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Your empathetic AI career coach specializing in RIASEC personality
          assessment and personalized career guidance through natural
          conversation.
        </p>
      </div>

      {}
      <div className="mb-6 p-4 bg-white rounded-lg shadow-sm border border-purple-200">
        <h2 className="text-lg font-semibold text-purple-800 mb-3 flex items-center">
          <Brain className="w-5 h-5 mr-2" />
          Configuration Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Config ID:</span>
            <div className="text-purple-600 font-mono text-xs mt-1">
              {config.hume.configId}
            </div>
          </div>
          <div>
            <span className="font-medium text-gray-700">API Key:</span>
            <div className="text-green-600 font-mono text-xs mt-1">
              {config.hume.apiKey
                ? `${config.hume.apiKey.substring(0, 12)}...`
                : "Not set"}
            </div>
          </div>
          <div>
            <span className="font-medium text-gray-700">User ID:</span>
            <div className="text-blue-600 text-xs mt-1">{userId}</div>
          </div>
        </div>
      </div>

      {}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {}
        <div className="lg:col-span-1 space-y-6">
          {}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Brain className="w-5 h-5 mr-2" />
              User Context
            </h3>

            <div className="space-y-3">
              <textarea
                value={userContext}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="Tell Casey about yourself: age, education, interests, career goals, experience, etc. This helps Casey provide personalized guidance."
                className="w-full h-24 px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                disabled={!isConnected}
              />

              <button
                onClick={handleSendContext}
                disabled={!isConnected || !userContext.trim()}
                className="w-full px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 text-sm">
                Send Context to Casey
              </button>
            </div>

            {contextHistory.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">
                  Context History:
                </h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {contextHistory.map((ctx, index) => (
                    <div
                      key={index}
                      className="text-xs bg-gray-100 p-2 rounded">
                      {ctx.substring(0, 80)}
                      {ctx.length > 80 ? "..." : ""}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Phone className="w-5 h-5 mr-2" />
              Connection
            </h3>

            <div className="space-y-4">
              {!isConnected ? (
                <button
                  onClick={handleStartSession}
                  disabled={isConnecting}
                  className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 transition-all duration-200 flex items-center justify-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>
                    {isConnecting
                      ? "Connecting to Casey..."
                      : "Start Career Coaching"}
                  </span>
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleEndSession}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2">
                    <PhoneOff className="w-4 h-4" />
                    <span>End Session</span>
                  </button>

                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-full px-4 py-3 text-white rounded-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                      isRecording
                        ? "bg-red-600 hover:bg-red-700 animate-pulse"
                        : "bg-green-600 hover:bg-green-700"
                    }`}>
                    {isRecording ? (
                      <>
                        <MicOff className="w-5 h-5" />
                        <span>Stop Speaking</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-5 h-5" />
                        <span>Start Speaking</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Connected:</span>
                <span
                  className={`font-medium ${
                    isConnected ? "text-green-600" : "text-red-600"
                  }`}>
                  {isConnected ? " Yes" : " No"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Recording:</span>
                <span
                  className={`font-medium ${
                    isRecording ? "text-blue-600" : "text-gray-600"
                  }`}>
                  {isRecording ? " Active" : "⏸️ Inactive"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Casey Speaking:</span>
                <span
                  className={`font-medium ${
                    isEVISpeaking ? "text-purple-600" : "text-gray-600"
                  }`}>
                  {isEVISpeaking ? "️ Yes" : " No"}
                </span>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>

          {}
          {lastProsodyScores && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Heart className="w-5 h-5 mr-2 text-red-500" />
                Emotional Insights
              </h3>

              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600">
                    Dominant Emotion:
                  </span>
                  <div className="text-lg font-semibold text-purple-600">
                    {dominantEmotion} (
                    {formatEmotionScore(lastProsodyScores[dominantEmotion])}%)
                  </div>
                </div>

                <div>
                  <span className="text-sm text-gray-600">Top Emotions:</span>
                  <div className="space-y-1 mt-2">
                    {getTopEmotions(lastProsodyScores, 3).map(
                      ([emotion, score]) => (
                        <div
                          key={emotion}
                          className="flex justify-between text-xs">
                          <span className="capitalize">{emotion}:</span>
                          <span className="font-medium">
                            {formatEmotionScore(score)}%
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {}
        <div className="lg:col-span-2 space-y-6">
          {}
          {conversationMessages.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Conversation
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {conversationMessages.map((message, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg ${
                      message.type === "user"
                        ? "bg-blue-50 border-l-4 border-blue-400 ml-4"
                        : "bg-purple-50 border-l-4 border-purple-400 mr-4"
                    }`}>
                    <div className="text-xs text-gray-500 mb-1">
                      {message.type === "user" ? " You" : " Casey"} •{" "}
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                    <div className="text-sm text-gray-800">{message.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Session Activity
              </h3>
              <button
                onClick={() => setSessionNotes([])}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded hover:bg-gray-200">
                Clear
              </button>
            </div>

            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-64 overflow-y-auto">
              {sessionNotes.length === 0 ? (
                <div className="text-gray-500">
                  Session activity will appear here...
                </div>
              ) : (
                sessionNotes.map((note, index) => (
                  <div key={index} className="mb-1">
                    {note}
                  </div>
                ))
              )}
            </div>
          </div>

          {}
          <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg p-6">
            <h3 className="font-semibold text-purple-800 mb-3">
               How to Use Casey
            </h3>
            <div className="text-purple-700 text-sm space-y-2">
              <p>
                <strong>1. Start Session:</strong> Click "Start Career Coaching"
                to connect with Casey
              </p>
              <p>
                <strong>2. Add Context:</strong> Provide personal information to
                help Casey understand your background
              </p>
              <p>
                <strong>3. Begin Speaking:</strong> Click "Start Speaking" and
                talk naturally about your career interests
              </p>
              <p>
                <strong>4. Natural Conversation:</strong> Casey will ask
                questions to understand your personality and interests
              </p>
              <p>
                <strong>5. RIASEC Assessment:</strong> Casey will conduct a
                personality assessment through conversation
              </p>
              <p>
                <strong>6. Get Recommendations:</strong> Receive personalized
                career suggestions based on your profile
              </p>

              <div className="mt-4 p-3 bg-white rounded border border-purple-200">
                <strong className="text-purple-800">
                  Sample conversation starters:
                </strong>
                <ul className="mt-2 text-xs space-y-1">
                  <li>
                    • "I'm looking for career guidance and don't know where to
                    start"
                  </li>
                  <li>• "I love working with my hands and building things"</li>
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
          </div>
        </div>
      </div>

      {}
      {prosodyHistory.length > 0 && (
        <div className="max-w-5xl mx-auto p-4 bg-white border-t mt-6">
          <h3 className="text-lg font-semibold mb-2">Prosody History:</h3>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {prosodyHistory.map((score, index) => (
              <div
                key={index}
                className="text-xs bg-gray-100 p-2 rounded font-mono">
                {JSON.stringify(score, null, 2)}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
