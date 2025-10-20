import React from "react";
import { motion } from "framer-motion";
import { RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/common/ui/button";
import { Avatar, AvatarFallback } from "@/components/common/ui/avatar";
import { Badge } from "@/components/common/ui/badge";
import type { AssessmentProgress } from "./types";

interface AssessmentHeaderProps {
  assessmentProgress: AssessmentProgress;
  showRiasecScores: boolean;
  onToggleScores: () => void;
}

export const AssessmentHeader: React.FC<AssessmentHeaderProps> = ({
  assessmentProgress,
  showRiasecScores,
  onToggleScores,
}) => {
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white/90 backdrop-blur-xl border-b border-primary-100 shadow-lg">
      <div className="max-w-5xl mx-auto p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}>
              <Avatar className="h-12 w-12 lg:h-16 lg:w-16 border-4 border-primary-200 shadow-lg">
                <AvatarFallback className="bg-gradient-to-br from-primary-700 to-primary-600 text-white text-xl font-bold">
                  C
                </AvatarFallback>
              </Avatar>
            </motion.div>

            <div>
              <motion.div
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}>
                <div className="flex items-center space-x-2">
                  <h1 className="text-lg lg:text-2xl font-bold bg-gradient-to-r from-primary-700 to-primary-600 bg-clip-text text-transparent">
                    Casey Career Coach
                  </h1>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Discover your ideal career path through AI-powered assessment
                </p>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center space-x-3 max-sm:flex-col max-sm:space-y-2 max-sm:p-0.5">
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleScores}
              className="border-primary-200 text-primary-700 hover:bg-primary-50">
              {showRiasecScores ? (
                <ChevronUp className="w-4 h-4 mr-2" />
              ) : (
                <ChevronDown className="w-4 h-4 mr-2" />
              )}
              RIASEC
            </Button>

            <Badge
              variant="secondary"
              className="px-4 py-2 bg-gradient-to-r from-primary-100 to-primary-200 text-primary-700 font-semibold">
              {assessmentProgress.phase}
            </Badge>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
