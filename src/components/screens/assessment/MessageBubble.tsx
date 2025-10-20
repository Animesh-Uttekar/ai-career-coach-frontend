import React from "react";
import { motion } from "framer-motion";
import { Heart, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/common/ui/avatar";
import { Badge } from "@/components/common/ui/badge";
import type { Message } from "./types";

interface MessageBubbleProps {
  message: Message;
  index: number;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, index }) => {
  const isUser = message.role === "user";

  return (
    <motion.div
      key={message.id}
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.15,
        delay: index * 0.02,
        ease: "easeOut",
      }}
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-6`}>
      
      <div className={`flex items-start space-x-3 max-w-2xl ${isUser ? "flex-row-reverse space-x-reverse" : ""}`}>
        {}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: index * 0.02 + 0.05, duration: 0.1 }}>
          <Avatar className="h-8 w-8 border-2 border-primary-200 shadow-md">
            <AvatarFallback className="bg-gradient-to-br from-primary-700 to-primary-600 text-white text-xs font-bold">
              {isUser ? "U" : "C"}
            </AvatarFallback>
          </Avatar>
        </motion.div>

        {}
        <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.02 + 0.08, duration: 0.12 }}
            className={`relative p-4 rounded-2xl shadow-lg max-w-lg ${
              isUser
                ? "bg-gradient-to-br from-primary-700 to-primary-600 text-white"
                : "bg-white/80 backdrop-blur-lg border border-primary-100/50 text-gray-800"
            }`}>
            
            {}
            <p className={`text-sm leading-relaxed ${isUser ? "text-white" : "text-gray-700"}`}>
              {message.content}
            </p>

            {}
            {message.isVoice && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.02 + 0.1, duration: 0.1 }}
                className="mt-2 flex items-center space-x-1">
                <div className="flex space-x-1">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className={`w-1 h-3 rounded-full ${isUser ? "bg-white/70" : "bg-primary-400"}`}
                      animate={{ scaleY: [1, 1.5, 1] }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </div>
                <Heart className="w-3 h-3 text-primary-500" />
              </motion.div>
            )}

            {}
            {message.riasecHints && message.riasecHints.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {message.riasecHints.map((hint, hintIndex) => (
                  <Badge
                    key={hintIndex}
                    variant="secondary"
                    className={`text-xs px-2 py-1 ${
                      isUser
                        ? "bg-white/20 text-primary-200"
                        : "bg-primary-100 text-primary-700"
                    }`}>
                    {hint}
                  </Badge>
                ))}
              </div>
            )}

            {}
            {message.emotion && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.02 + 0.12, duration: 0.1 }}
                className="mt-2">
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    isUser
                      ? "border-primary-400/30"
                      : "border-primary-100/50"
                  }`}>
                  <span className={isUser ? "text-primary-200" : "text-primary-600"}>
                    {message.emotion}
                  </span>
                </Badge>
              </motion.div>
            )}
          </motion.div>

          {}
          <div className="flex items-center space-x-2 mt-2">
            <span
              className={`text-xs font-medium ${
                isUser
                  ? "text-primary-100"
                  : "text-primary-700"
              }`}>
              {isUser ? "You" : "Casey"}
            </span>
            <Clock className={`w-3 h-3 ${isUser ? "text-primary-200" : "text-primary-400"}`} />
            <span
              className={`text-xs ${
                isUser
                  ? "text-primary-200"
                  : "text-primary-700"
              }`}>
              {message.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};