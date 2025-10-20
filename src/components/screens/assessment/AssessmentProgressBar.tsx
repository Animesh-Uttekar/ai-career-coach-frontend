import React from "react";
import { motion } from "framer-motion";
import type { AssessmentProgress } from "./types";

interface AssessmentProgressBarProps {
  assessmentProgress: AssessmentProgress;
}

export const AssessmentProgressBar: React.FC<AssessmentProgressBarProps> = ({
  assessmentProgress,
}) => {
  const progressPercentage = Math.min(
    (assessmentProgress.currentQuestion / assessmentProgress.totalQuestions) *
      100,
    100
  );

  return (
    <div className="mt-6">
      <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
        <motion.div
          className="bg-gradient-to-r from-primary-600 to-primary-700 h-3 rounded-full shadow-lg relative overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}>
          <motion.div
            animate={{ x: ["0%", "100%"] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
        </motion.div>
      </div>
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>Progress: {progressPercentage.toFixed(0)}%</span>
        <span>
          {assessmentProgress.currentQuestion} /{" "}
          {assessmentProgress.totalQuestions} questions
        </span>
      </div>
    </div>
  );
};
