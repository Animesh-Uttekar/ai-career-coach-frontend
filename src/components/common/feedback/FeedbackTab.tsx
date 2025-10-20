
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { MessageSquare, X, Bug, HelpCircle, Lightbulb, Eye, Move } from 'lucide-react';

interface FeedbackTabProps {
  className?: string;
}

export const FeedbackTab: React.FC<FeedbackTabProps> = ({
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 200 });
  const [side, setSide] = useState<'left' | 'right' | 'top' | 'bottom'>('left');

  const snapToEdge = (x: number, y: number) => {
    const buttonWidth = 100;
    const buttonHeight = 50;
    const margin = 10;
    
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    
    const centerX = x + buttonWidth / 2;
    const centerY = y + buttonHeight / 2;
    
    const distToLeft = centerX;
    const distToRight = windowWidth - centerX;
    const distToTop = centerY;
    const distToBottom = windowHeight - centerY;
    
    const minDist = Math.min(distToLeft, distToRight, distToTop, distToBottom);
    
    let newX = x;
    let newY = y;
    let newSide: 'left' | 'right' | 'top' | 'bottom' = 'left';
    
    if (minDist === distToLeft) {
      newX = margin;
      newY = Math.max(margin, Math.min(y, windowHeight - buttonHeight - margin));
      newSide = 'left';
    } else if (minDist === distToRight) {
      newX = windowWidth - buttonWidth - margin;
      newY = Math.max(margin, Math.min(y, windowHeight - buttonHeight - margin));
      newSide = 'right';
    } else if (minDist === distToTop) {
      newX = Math.max(margin, Math.min(x, windowWidth - buttonWidth - margin));
      newY = margin;
      newSide = 'top';
    } else {
      newX = Math.max(margin, Math.min(x, windowWidth - buttonWidth - margin));
      newY = windowHeight - buttonHeight - margin;
      newSide = 'bottom';
    }
    
    return { x: newX, y: newY, side: newSide };
  };

  const showUserback = () => {
    if (window.Userback?.show) {
      window.Userback.show();
    } else {
      window.open('https://app.userback.io/PROJ1280/feedback/?type=1', '_blank');
    }
    setIsExpanded(false);
  };

  const feedbackOptions = [
    {
      icon: Bug,
      title: 'Found a bug?',
      description: 'Oh, let us know what\'s broken',
      color: 'text-red-500',
      bgColor: 'hover:bg-red-50',
      action: () => showUserback()
    },
    {
      icon: HelpCircle,
      title: 'Any questions?',
      description: 'Ask us anything',
      color: 'text-blue-500',
      bgColor: 'hover:bg-blue-50',
      action: () => showUserback()
    },
    {
      icon: Lightbulb,
      title: 'Have an idea?',
      description: 'Tell us how we can improve',
      color: 'text-green-500',
      bgColor: 'hover:bg-green-50',
      action: () => showUserback()
    },
    {
      icon: Eye,
      title: 'View all feedback',
      description: 'See what\'s already been submitted',
      color: 'text-purple-500',
      bgColor: 'hover:bg-purple-50',
      action: () => window.open('https://app.userback.io/PROJ1280/feedback/', '_blank')
    }
  ];

  return (
    <>
      <motion.div
        className="fixed z-50"
        drag
        dragMomentum={false}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={(event, info) => {
          setIsDragging(false);
          const newX = position.x + info.offset.x;
          const newY = position.y + info.offset.y;
          
          const snapped = snapToEdge(newX, newY);
          setPosition({ x: snapped.x, y: snapped.y });
          setSide(snapped.side);
        }}
        animate={{ 
          x: position.x, 
          y: position.y 
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 25 
        }}
        whileDrag={{ scale: 1.1 }}
      >
        <div className="relative group">
          <motion.button
            onClick={() => !isDragging && setIsExpanded(!isExpanded)}
            className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 shadow-lg transition-all duration-300 flex items-center space-x-2 cursor-move ${
              side === 'left' ? 'rounded-r-lg rounded-l-none' :
              side === 'right' ? 'rounded-l-lg rounded-r-none' :
              side === 'top' ? 'rounded-b-lg rounded-t-none' :
              'rounded-t-lg rounded-b-none'
            }`}
            whileTap={{ scale: 0.95 }}
          >
            <MessageSquare className="w-4 h-4" />
            <span className="text-sm font-medium">Feedback</span>
            <Move className="w-3 h-3 text-white/70" />
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-40 border-l border-gray-200"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="h-full flex flex-col">
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Feedback</h3>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="flex-1 p-6">
                <div className="space-y-3">
                  {feedbackOptions.map((option, index) => {
                    const Icon = option.icon;
                    return (
                      <motion.button
                        key={index}
                        onClick={option.action}
                        className={`w-full text-left p-4 rounded-xl border border-gray-200 transition-all duration-200 ${option.bgColor} hover:border-gray-300 hover:shadow-md group`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-start space-x-3">
                          <Icon className={`w-6 h-6 mt-0.5 ${option.color} transition-transform group-hover:scale-110`} />
                          <div>
                            <h4 className="font-medium text-gray-900 text-base">
                              {option.title}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="p-6 border-t border-gray-100">
                <p className="text-sm text-gray-500 text-center">
                  Help us improve Casey AI
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsExpanded(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default FeedbackTab;