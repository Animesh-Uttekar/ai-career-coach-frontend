import { Heart, Brain, Target, Sparkles, Lightbulb } from "lucide-react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isVoice?: boolean;
  emotion?: string;
  riasecHints?: string[];
  isExpanded?: boolean;
}

export interface AssessmentProgress {
  currentQuestion: number;
  totalQuestions: number;
  phase: string;
  riasecScores: {
    realistic: number;
    investigative: number;
    artistic: number;
    social: number;
    enterprising: number;
    conventional: number;
  };
}

export const riasecColors = {
  realistic: "from-green-400 to-green-600",
  investigative: "from-blue-400 to-blue-600",
  artistic: "from-primary-600 to-primary-700",
  social: "from-primary-400 to-primary-600",
  enterprising: "from-orange-400 to-orange-600",
  conventional: "from-gray-400 to-gray-600",
};

export const assessmentPhases = [
  { name: "Introduction", icon: Heart, color: "text-red-500" },
  { name: "Exploration", icon: Brain, color: "text-primary-600" },
  { name: "Assessment", icon: Target, color: "text-green-500" },
  { name: "Synthesis", icon: Sparkles, color: "text-primary-700" },
  { name: "Guidance", icon: Lightbulb, color: "text-yellow-500" },
];
