'use client';

import { useEffect, useState } from 'react';
import { gsap } from 'gsap';

interface LoadingScreenProps {
  isComplete: boolean;
  onComplete: () => void;
}

export const LoadingScreen = ({ isComplete, onComplete }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isComplete) {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete();
        }
      });

      tl.to('.loading-progress-fill', {
        width: '100%',
        duration: 0.5,
        ease: 'power2.out',
      })
      .to('.loading-screen', {
        opacity: 0,
        pointerEvents: 'none',
        duration: 1,
        ease: 'power3.inOut',
      }, '-=0.3');

      return;
    }

    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += Math.random() * 15;
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        setShowContent(true);
      }
      setProgress(currentProgress);
    }, 100);

    return () => clearInterval(interval);
  }, [isComplete, onComplete]);

  return (
    <div className="loading-screen fixed inset-0 z-[200] flex items-center justify-center bg-black transition-opacity duration-1000">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-8">
          <svg viewBox="0 0 100 100" className="w-full h-full text-[#A8D036]">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="#A8D036"
              strokeWidth="3"
              strokeDasharray="282.74"
              strokeDashoffset={282.74 * (1 - progress / 100)}
              strokeLinecap="round"
              className="transition-all duration-300"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
            />
            <path
              d="M50 20 C30 20 20 40 20 50 C20 60 30 75 50 80 C70 75 80 60 80 50 C80 40 70 20 50 20 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.5"
            />
            <path
              d="M50 35 L40 48 M50 35 L60 48"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 border-2 border-[#A8D036] rounded-full animate-pulse-slow opacity-50" />
        </div>
        
        <p className="label-text text-white/60 mb-6">LOADING ENERGY...</p>
        
        <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden mx-auto">
          <div 
            className="loading-progress-fill h-full bg-gradient-to-r from-[#A8D036] to-[#8FC02E] rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        
        <p className="label-text text-white/40 mt-4">{Math.floor(progress)}%</p>
      </div>
    </div>
  );
};