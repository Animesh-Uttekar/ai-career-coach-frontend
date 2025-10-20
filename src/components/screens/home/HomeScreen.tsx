import React from "react";
import { useNavigate } from "react-router-dom";
import { CaseyLogo } from "@/components/common/logo/CaseyLogo";
import { HomeBackground } from "@/components/common/HomeBackground";
import { Button } from "@/components/common/ui/button";
import { ArrowRight } from "lucide-react";

interface HomeScreenProps {}

export const HomeScreen: React.FC<HomeScreenProps> = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    navigate("/auth/signup");
  };

  return (
    <div className="relative h-screen overflow-hidden">
      <HomeBackground className="absolute top-0 left-0 w-full h-full" />

      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-b from-white to-secondary-50" />

      <div className="relative z-10 h-full flex flex-col px-4 lg:px-8 pt-16 max-sm:pb-16 lg:pt-0 lg:-mt-6 pb-4 lg:pb-6">
        {}
        <header className="flex justify-center pt-2 lg:pt-24 pb-2 lg:pb-4 ">
          <div className="flex flex-col items-center space-y-4">
            <CaseyLogo
              className="bg-white px-[20%] rounded-md lg:px-[10%]"
              size="xxl"
              showText={false}
              animated={true}
            />
            <p className="text-white/90 text-lg lg:text-xl font-medium drop-shadow-lg">
              Career Intelligence Platform
            </p>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center max-w-2xl lg:max-w-4xl mx-auto pb-8 lg:pb-12">
          <div className="text-center space-y-4 sm:space-y-5 md:space-y-4 lg:space-y-6 xl:space-y-8 mb-6 sm:mb-7 md:mb-6 lg:mb-8 xl:mb-10">
            <h1 className="font-bold leading-tight">
              <span className="block text-white mb-2 sm:mb-2 md:mb-2 lg:mb-3 xl:mb-4 tracking-tight drop-shadow-lg text-3xl sm:text-4xl md:text-3xl lg:text-4xl xl:text-5xl max-sm:-mt-20">
                Welcome to Your
              </span>
              <span className="block text-white/90 font-light tracking-wide drop-shadow-lg text-xl sm:text-2xl md:text-xl lg:text-2xl xl:text-3xl">
                AI Career Intelligence Platform
              </span>
            </h1>
            <p className="text-white/90 font-light max-w-lg lg:max-w-xl mx-auto leading-relaxed drop-shadow-lg text-base sm:text-lg md:text-base lg:text-lg xl:text-xl">
              Your AI Career Coach on your journey to finding Professional
              Fullfillment
            </p>
          </div>
          <Button
            variant="roundedfull"
            className="flex items-center gap-2 sm:gap-3 md:gap-2 lg:gap-3 xl:gap-4 px-6 sm:px-8 md:px-6 lg:px-8 xl:px-10 py-3 sm:py-4 md:py-3 lg:py-5 xl:py-6 text-base sm:text-lg md:text-base lg:text-lg xl:text-xl font-semibold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300"
            onClick={handleGetStarted}>
            Get Started
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 md:w-5 md:h-5 lg:w-6 lg:h-6 xl:w-7 xl:h-7" />
          </Button>
        </div>
      </div>
    </div>
  );
};
