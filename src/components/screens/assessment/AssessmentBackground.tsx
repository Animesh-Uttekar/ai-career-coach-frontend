import React from "react";

export const AssessmentBackground: React.FC = () => {
  return (
    <>
      {}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-gradient-to-br from-primary-200/30 to-primary-300/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-gradient-to-tl from-blue-200/20 to-primary-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute top-1/2 -left-16 w-32 h-32 bg-gradient-to-br from-blue-300/20 to-primary-400/20 rounded-full blur-2xl animate-pulse" />
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-gradient-to-br from-primary-200/30 to-blue-300/30 rounded-full blur-3xl animate-bounce" />
      </div>

    </>
  );
};