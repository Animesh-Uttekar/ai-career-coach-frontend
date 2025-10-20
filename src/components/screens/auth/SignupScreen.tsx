import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { MultiStepSignup } from "../../auth/MultiStepSignup";
import { HomeBackground } from "../../common/HomeBackground";
import { useAuth } from "../../../hooks/useAuth";

export const SignupScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();

  
  const from = (location.state as { from?: string })?.from || "/dashboard";

  
  useEffect(() => {
    if (!loading && isAuthenticated) {
      
      
      const isInSignupFlow = sessionStorage.getItem('signup-flow-active');
      if (!isInSignupFlow) {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isAuthenticated, loading, navigate]);

  const handleSignupSuccess = () => {
    
    sessionStorage.removeItem('signup-flow-active');
    navigate(from, { replace: true });
  };

  const switchToLogin = () => {
    navigate("/auth/login", { replace: true, state: { from } });
  };

  return (
    <div className="min-h-screen relative overflow-x-hidden">
      {}
      <HomeBackground className="absolute inset-0" />

      {}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/80 via-primary-700/70 to-slate-900/80" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
          <div className="w-full max-w-3xl lg:max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}>
              <MultiStepSignup
                onSwitchToLogin={switchToLogin}
                onSuccess={handleSignupSuccess}
                size="normal"
              />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
