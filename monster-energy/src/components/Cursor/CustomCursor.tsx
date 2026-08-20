'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

interface CursorProps {
  isVisible?: boolean;
}

export const CustomCursor = ({ isVisible = true }: CursorProps) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const [cursorText, setCursorText] = useState('');
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const mousePos = useRef({ x: 0, y: 0 });
  const followerPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!isVisible || window.matchMedia('(pointer: coarse)').matches) return;

    const cursor = cursorRef.current;
    const follower = followerRef.current;
    if (!cursor || !follower) return;

    const updateMouse = (e: MouseEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;
    };

    const animate = () => {
      const ease = 0.15;
      followerPos.current.x += (mousePos.current.x - followerPos.current.x) * ease;
      followerPos.current.y += (mousePos.current.y - followerPos.current.y) * ease;

      if (cursor) {
        cursor.style.transform = `translate(${mousePos.current.x}px, ${mousePos.current.y}px) translate(-50%, -50%)`;
      }
      if (follower) {
        follower.style.transform = `translate(${followerPos.current.x}px, ${followerPos.current.y}px) translate(-50%, -50%)`;
      }

      requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', updateMouse);
    animate();

    return () => {
      window.removeEventListener('mousemove', updateMouse);
    };
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isVisible]);

  const setHoverState = (hovering: boolean, text?: string) => {
    setIsHovering(hovering);
    if (text) setCursorText(text);
  };

  if (!isVisible || window.matchMedia('(pointer: coarse)').matches) {
    return null;
  }

  return (
    <>
      <div
        ref={cursorRef}
        className="fixed pointer-events-none z-[9999] mix-blend-difference transition-all duration-300"
        style={{
          width: isHovering ? '60px' : isClicking ? '8px' : '12px',
          height: isHovering ? '60px' : isClicking ? '8px' : '12px',
          borderRadius: '50%',
          border: '2px solid #A8D036',
          backgroundColor: isHovering ? 'rgba(168, 208, 54, 0.15)' : isClicking ? '#A8D036' : 'transparent',
          transform: 'translate(-50%, -50%)',
          willChange: 'transform, width, height, background-color',
        }}
        aria-hidden="true"
      />
      <div
        ref={followerRef}
        className="fixed pointer-events-none z-[9998] transition-all duration-500"
        style={{
          width: isHovering ? '40px' : '8px',
          height: isHovering ? '40px' : '8px',
          borderRadius: '50%',
          backgroundColor: 'rgba(168, 208, 54, 0.3)',
          transform: 'translate(-50%, -50%)',
          willChange: 'transform, width, height',
        }}
        aria-hidden="true"
      />
      {isHovering && cursorText && (
        <div
          className="fixed pointer-events-none z-[9999] text-xs font-medium text-[#A8D036] whitespace-nowrap"
          style={{
            transform: 'translate(-50%, -50%)',
            left: mousePos.current.x,
            top: mousePos.current.y + 40,
            willChange: 'transform',
          }}
          aria-hidden="true"
        >
          {cursorText}
        </div>
      )}
    </>
  );
};

export const useCursor = () => {
  const [hoverState, setHoverState] = useState<{ hovering: boolean; text?: string }>({ hovering: false });

  const bindHover = (text?: string) => ({
    onMouseEnter: () => setHoverState({ hovering: true, text }),
    onMouseLeave: () => setHoverState({ hovering: false }),
  });

  return { hoverState, bindHover };
};