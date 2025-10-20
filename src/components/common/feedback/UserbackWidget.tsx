
import React, { useEffect, useRef } from "react";
import Userback from "@userback/widget";

interface UserbackWidgetProps {
  
  accessToken: string;
  
  showLauncher?: boolean;
  
  children?: React.ReactNode;
  
  options?: Record<string, any>;
  
  userData?: {
    id: string;
    info: {
      name?: string;
      email?: string;
    };
  };
}

export const UserbackWidget: React.FC<UserbackWidgetProps> = ({
  accessToken,
  showLauncher = true,
  children,
  options = {},
  userData,
}) => {
  const userbackInstance = useRef<any>(null);

  useEffect(() => {
    
    const initializeUserback = async () => {
      const userbackOptions = {
        launcher: showLauncher,
        screenshot: true,
        ...options,
        ...(userData && { user_data: userData }),
      };

      try {
        
        userbackInstance.current = await Userback(accessToken, userbackOptions);
      } catch (error) {
        console.error("Failed to initialize Userback:", error);
      }
    };

    initializeUserback();
  }, [accessToken, showLauncher, options, userData]);

  const showFeedback = (
    type: "general" | "bug" | "feature_request" = "general",
    mode: "screenshot" | "video" | "form" = "screenshot"
  ) => {
    userbackInstance.current?.open(type, mode);
  };

  const showGeneralFeedback = () => {
    userbackInstance.current?.open("general", "screenshot");
  };

  const showBugReport = () => {
    userbackInstance.current?.open("bug", "video");
  };

  const showFeatureRequest = () => {
    userbackInstance.current?.open("feature_request", "form");
  };

  
  if (children) {
    return (
      <div onClick={() => showFeedback()} style={{ cursor: "pointer" }}>
        {children}
      </div>
    );
  }

  
  return null;
};



export default UserbackWidget;
