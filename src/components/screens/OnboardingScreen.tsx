import React from "react";
import { CaseyLogo } from "../common/logo/CaseyLogo";
import { HumeVoiceInterface } from "../voice/HumeVoiceInterface";
import { HomeBackground } from "../common/HomeBackground";

interface OnboardingScreenProps {
  onNext: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onNext,
}) => {
  console.log("OnboardingScreen received onNext:", onNext); 
  return (
    <div className="relative min-h-screen overflow-hidden">
      {}
      <HomeBackground className="absolute top-0 left-0 w-full h-1/2" />

      {}
      <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-b from-white to-secondary-50" />

      <div className="relative z-10 min-h-screen flex flex-col px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {}
        <header className="flex justify-center pt-4 sm:pt-6 lg:pt-8 pb-4 sm:pb-6">
          <div className="p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-lg border border-white/30 shadow-2xl w-auto max-w-xs sm:max-w-sm">
            <CaseyLogo />
          </div>
        </header>

        {}
        <div className="flex-1 flex flex-col items-center justify-center max-w-sm sm:max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto">
          {}
          <div className="text-center space-y-4 sm:space-y-6 lg:space-y-8 mb-8 sm:mb-12 lg:mb-16">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
              <span className="block text-white mb-2 sm:mb-3 lg:mb-4 tracking-tight drop-shadow-lg">
                Welcome to
              </span>
              <span className="block text-white mb-2 sm:mb-3 lg:mb-4 tracking-tight drop-shadow-lg">
                Casey AI
              </span>
              <span className="block text-white/90 text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-light tracking-wide drop-shadow-lg">
                Career Coach
              </span>
            </h1>

            <p className="text-white/90 text-base sm:text-lg md:text-xl lg:text-2xl font-light max-w-xs sm:max-w-lg lg:max-w-2xl xl:max-w-3xl mx-auto leading-relaxed drop-shadow-lg px-2 sm:px-0">
              Discover your perfect career path through AI-powered conversation
            </p>
          </div>

          {}
          <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md xl:max-w-lg">
            <div className="p-4 sm:p-6 lg:p-8 xl:p-10 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-white/20 shadow-2xl">
              <HumeVoiceInterface
                mode="full"
                userId="career-seeker"
                showVisualFeedback={true}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
