import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SignupForm } from "./SignupForm";
import { ResumeUpload } from "./ResumeUpload";
import { Button } from "../common/ui/button";
import { Card } from "../common/ui/card";

interface MultiStepSignupProps {
  onSwitchToLogin: () => void;
  onSuccess?: () => void;
  size?: "compact" | "normal" | "large";
}

type Step = "signup" | "resume" | "complete";

export const MultiStepSignup: React.FC<MultiStepSignupProps> = ({
  onSwitchToLogin,
  onSuccess,
  size = "compact",
}) => {
  const [currentStep, setCurrentStep] = useState<Step>("signup");
  const [userId, setUserId] = useState<string | null>(null);

  const steps = [
    { id: "signup", label: "Create Account", description: "Basic information" },
    {
      id: "resume",
      label: "Upload Resume",
      description: "Optional",
    },
    { id: "complete", label: "Complete", description: "All set!" },
  ];

  const currentStepIndex = steps.findIndex((step) => step.id === currentStep);

  const handleSignupSuccess = (newUserId: string) => {
    setUserId(newUserId);
    setCurrentStep("resume");
  };

  const handleResumeSuccess = () => {
    setCurrentStep("complete");
  };

  const handleSkipResume = () => {
    setCurrentStep("complete");
  };

  const handleComplete = () => {
    onSuccess?.();
  };

  const goToLogin = () => {
    onSwitchToLogin();
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-6 sm:mb-8">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium transition-all ${
                index < currentStepIndex
                  ? "bg-green-500 text-white"
                  : index === currentStepIndex
                  ? "bg-primary-600 text-white"
                  : "bg-gray-200 text-gray-500"
              }`}>
              {index < currentStepIndex ? (
                <Check className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                index + 1
              )}
            </div>
            <div className="mt-1 sm:mt-2 text-center">
              <p
                className={`text-xs sm:text-sm font-medium ${
                  index <= currentStepIndex ? "text-white" : "text-white/60"
                }`}>
                {step.label}
              </p>
              <p className="text-xs text-white/60 hidden sm:block">{step.description}</p>
            </div>
          </div>

          {index < steps.length - 1 && (
            <div
              className={`w-8 sm:w-16 h-0.5 mx-2 sm:mx-4 mt-1 sm:mt-2 transition-all ${
                index < currentStepIndex ? "bg-green-500" : "bg-gray-200"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case "signup":
        return (
          <SignupForm
            onSwitchToLogin={onSwitchToLogin}
            onSuccess={(user) => handleSignupSuccess(user.id)}
            size={size}
          />
        );

      case "resume":
        return userId ? (
          <ResumeUpload
            userId={userId}
            onSuccess={handleResumeSuccess}
            onSkip={handleSkipResume}
            isOptional={true}
          />
        ) : null;

      case "complete":
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="text-center">
            <Card className="w-full max-w-md mx-auto p-8 bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Check className="w-10 h-10 text-green-600" />
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to Casey AI!
              </h2>

              <p className="text-gray-600 mb-6">
                Your account has been created successfully. You're ready to
                start your career discovery journey with our AI-powered coach.
              </p>

              <div className="space-y-3">
                <Button
                  onClick={handleComplete}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                <Button
                  onClick={goToLogin}
                  variant="outline"
                  className="w-full">
                  Go to Login
                </Button>
              </div>
            </Card>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center px-2 sm:px-4">
      <div className="w-full max-w-4xl">
        {renderStepIndicator()}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}>
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>

        {currentStep === "resume" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-between items-center mt-4 sm:mt-6 max-w-2xl mx-auto">
            <Button
              onClick={() => setCurrentStep("signup")}
              variant="ghost"
              className="flex items-center text-gray-600 hover:text-gray-800">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Signup
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};
