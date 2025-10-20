
import React from "react";
import { useAuth } from "../../hooks/useAuth";
import ResumeManager from "../resume/ResumeManager";
import ScreenLayout from "../layouts/ScreenLayout";

export const ResumeScreen: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <ScreenLayout
        background="gray"
        fullHeight="screen"
        className="flex items-center justify-center">
        <div className="text-center px-4">
          <div className="text-4xl text-gray-400 mb-4">⚠</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Authentication Required
          </h2>
          <p className="text-gray-600">
            Please log in to access the resume parser.
          </p>
        </div>
      </ScreenLayout>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {}
      <div className="bg-white shadow-sm border-b fixed top-16 left-0 right-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 space-y-2 sm:space-y-0">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                Resume
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 truncate">
                Welcome, {user.email?.split("@")[0]}
              </span>
            </div>
          </div>
        </div>
      </div>

      {}
      <div
        className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
        style={{ paddingTop: "120px" }}>
        <ResumeManager userId={user.id} />
      </div>
    </div>
  );
};

export default ResumeScreen;
