
import React from 'react';
import { MessageSquare } from 'lucide-react';
import { Button } from '../ui/button';

interface FeedbackButtonProps {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  iconOnly?: boolean;
  className?: string;
}

export const FeedbackButton: React.FC<FeedbackButtonProps> = ({
  variant = 'outline',
  size = 'sm',
  iconOnly = false,
  className = ''
}) => {
  const showFeedback = () => {
    if (window.Userback?.show) {
      window.Userback.show();
    } else {
      window.open('https://app.userback.io/PROJ1280/feedback/?type=1', '_blank');
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={showFeedback}
      className={`${className} flex items-center space-x-2`}
      title="Send feedback"
    >
      <MessageSquare className="w-4 h-4" />
      {!iconOnly && <span>Feedback</span>}
    </Button>
  );
};

export default FeedbackButton;