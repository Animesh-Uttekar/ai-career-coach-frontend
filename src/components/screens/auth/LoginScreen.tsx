import React from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { LoginForm } from "../../auth/LoginForm";
import { HomeBackground } from "../../common/HomeBackground";
import { CaseyLogo } from "../../common/logo/CaseyLogo";

export const LoginScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  
  const from = (location.state as { from?: string })?.from || "/dashboard";

  const handleLoginSuccess = () => {
    
    navigate(from, { replace: true });
  };

  const switchToSignup = () => {
    navigate("/auth/signup", { replace: true, state: { from } });
  };

  return (
    <div className="h-screen relative overflow-hidden">
      {}
      <HomeBackground className="absolute inset-0" />

      {}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/80 via-primary-800/70 to-slate-900/80" />

      <div className="relative z-10 h-full flex flex-col pt-16 items-center">
        {}
        <header className="flex justify-center pt-4">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center space-y-4">
            <CaseyLogo
              className="bg-white px-[25%] rounded-md"
              size="xl"
              showText={false}
              animated={true}
            />
            <p className="text-white/80 text-lg font-medium">
              Career Intelligence Platform
            </p>
          </motion.div>
        </header>

        {}
        <div className="flex-1 flex items-center justify-center px-4 py-2">
          <div className="w-full max-w-3xl lg:max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}>
              <LoginForm
                onSwitchToSignup={switchToSignup}
                onSuccess={handleLoginSuccess}
                size="large"
              />
            </motion.div>
          </div>
        </div>

        {}
        <footer className="text-center py-3 lg:py-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-white/60 text-xs lg:text-sm">
            Discover your perfect career path with AI-powered guidance
          </motion.p>
        </footer>
      </div>
    </div>
  );
};
