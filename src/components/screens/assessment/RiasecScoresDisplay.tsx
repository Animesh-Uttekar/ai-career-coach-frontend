import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/common/ui/badge";
import type { AssessmentProgress } from "./types";
import { riasecColors } from "./types";

interface RiasecScoresDisplayProps {
  showRiasecScores: boolean;
  assessmentProgress: AssessmentProgress;
}

export const RiasecScoresDisplay: React.FC<RiasecScoresDisplayProps> = ({
  showRiasecScores,
  assessmentProgress,
}) => {
  const riasecLabels = {
    realistic: "Realistic",
    investigative: "Investigative", 
    artistic: "Artistic",
    social: "Social",
    enterprising: "Enterprising",
    conventional: "Conventional",
  };

  return (
    <AnimatePresence>
      {showRiasecScores && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-6 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-primary-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Your RIASEC Profile
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(assessmentProgress.riasecScores).map(([type, score]) => (
              <motion.div
                key={type}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="relative">
                <Badge
                  variant="secondary"
                  className={`w-full py-2 px-3 bg-gradient-to-r ${
                    riasecColors[type as keyof typeof riasecColors]
                  } text-white shadow-md`}>
                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs font-medium capitalize">
                      {riasecLabels[type as keyof typeof riasecLabels]}
                    </span>
                    <span className="text-xs font-bold">{score}%</span>
                  </div>
                </Badge>
                
                {}
                <div className="mt-1 w-full bg-gray-200 rounded-full h-1">
                  <motion.div
                    className={`h-1 rounded-full bg-gradient-to-r ${
                      riasecColors[type as keyof typeof riasecColors]
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};