import React from "react";

interface VoiceButtonProps {
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  ariaLabel?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  icon: Icon,
  onClick,
  ariaLabel,
}) => {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-200 to-primary-700 hover:from-primary-500 hover:to-primary-600 flex items-center justify-center shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 border border-primary-500/30">
      <Icon className="w-7 h-7 text-white" />
    </button>
  );
};
