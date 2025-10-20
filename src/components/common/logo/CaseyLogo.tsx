import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Zap } from "lucide-react";

interface CaseyLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl" | "xxl";
  showText?: boolean;
  animated?: boolean;
  showShadow?: boolean;
  showBackground?: boolean;
}

const SIZE_CONFIGS = {
  sm: {
    container: "w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12",
    icon: "w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6",
    text: "text-sm sm:text-base",
    sparkle: "w-2 h-2",
  },
  md: {
    container: "w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16",
    icon: "w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8",
    text: "text-base sm:text-lg lg:text-xl",
    sparkle: "w-3 h-3",
  },
  lg: {
    container: "w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28",
    icon: "w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14",
    text: "text-lg sm:text-xl lg:text-2xl",
    sparkle: "w-4 h-4",
  },
  xl: {
    container: "w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 xl:w-52 xl:h-52",
    icon: "w-14 h-14 sm:w-18 sm:h-18 lg:w-22 lg:h-22 xl:w-26 xl:h-26",
    text: "text-xl sm:text-2xl lg:text-3xl xl:text-4xl",
    sparkle: "w-5 h-5",
  },
  xxl: {
    container: "w-36 h-36 sm:w-48 sm:h-48 lg:w-56 lg:h-45 xl:w-54 xl:h-64",
    icon: "w-18 h-18 sm:w-24 sm:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32",
    text: "text-2xl sm:text-3xl lg:text-4xl xl:text-5xl",
    sparkle: "w-6 h-6",
  },
};

export const CaseyLogo: React.FC<CaseyLogoProps> = ({
  className = "",
  size = "md",
  showText = true,
  animated = true,
  showShadow = true,
  showBackground = true,
}) => {
  const config = SIZE_CONFIGS[size];

  return (
    <div className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      {}
      <motion.div
        className={`relative ${config.container}`}
        animate={
          animated
            ? {
                scale: [1, 1.02, 1],
              }
            : {}
        }
        transition={
          animated
            ? {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : {}
        }>
        {}
        {animated && showShadow && showBackground && (
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 bg-gradient-to-br from-primary-400 via-primary-500 to-primary-600 blur-lg rounded-2xl -z-10"
          />
        )}

        {}
        <motion.img
          src="/caseyLogo.png"
          alt="Casey AI Logo"
          className="w-full h-full object-contain"
          animate={
            animated
              ? {
                  filter: showShadow
                    ? [
                        "drop-shadow(0 0 4px rgba(99, 102, 241, 0.2))",
                        "drop-shadow(0 0 8px rgba(99, 102, 241, 0.3))",
                        "drop-shadow(0 0 4px rgba(99, 102, 241, 0.2))",
                      ]
                    : ["brightness(1)", "brightness(1.02)", "brightness(1)"],
                }
              : {}
          }
          transition={
            animated
              ? {
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : {}
          }
        />
      </motion.div>

      {}
      {showText && (
        <div className="flex flex-col">
          <motion.p
            className="text-sm sm:text-base lg:text-lg text-slate-600 font-medium"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}>
            Career Intelligence Platform
          </motion.p>
        </div>
      )}
    </div>
  );
};
