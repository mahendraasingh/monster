'use client';

import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const StorySection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        }
      });

      tl.fromTo('.story-line', 
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.3, ease: 'power3.out' }
      )
      .fromTo('.story-final',
        { y: 100, opacity: 0, scale: 0.8 },
        { y: 0, opacity: 1, scale: 1, duration: 1.5, ease: 'power3.out' },
        '-=0.5'
      );

      ScrollTrigger.create({
        trigger: '.story-line',
        start: 'top 80%',
        onEnter: () => gsap.to('.story-line', { opacity: 1, y: 0, duration: 1, stagger: 0.3, ease: 'power3.out' }),
        once: true,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      id="story" 
      className="relative min-h-screen w-full flex items-center justify-center px-6 overflow-hidden bg-black"
    >
      <div className="absolute inset-0 bg-radial-green" />
      
      <div className="relative z-10 text-center max-w-6xl mx-auto">
        <div className="space-y-8 mb-16">
          <p className="story-line label-text text-[#A8D036] opacity-0" style={{ willChange: 'transform, opacity' }}>
            THERE'S A BEAST
          </p>
          <h2 className="story-line section-title font-display font-bold text-white text-shadow-green opacity-0" style={{ willChange: 'transform, opacity' }}>
            INSIDE EVERYONE
          </h2>
        </div>

        <div className="space-y-6 mb-20">
          <p className="story-line body-large text-white/60 opacity-0" style={{ willChange: 'transform, opacity' }}>
            SOME CHASE SPEED.
          </p>
          <p className="story-line body-large text-white/60 opacity-0" style={{ willChange: 'transform, opacity' }}>
            SOME CHASE LIMITS.
          </p>
          <p className="story-line body-large text-white/60 opacity-0" style={{ willChange: 'transform, opacity' }}>
            SOME CHASE THE IMPOSSIBLE.
          </p>
        </div>

        <div className="story-final opacity-0" style={{ willChange: 'transform, opacity' }}>
          <h3 className="section-title font-display font-bold text-white text-shadow-green mb-8">
            WHAT DO YOU CHASE?
          </h3>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <button className="px-10 py-5 bg-[#A8D036] text-black font-bold label-text hover:bg-[#8FC02E] transition-colors magnetic-button">
              UNLEASH YOURS
            </button>
            <button className="px-10 py-5 border border-white/20 text-white font-bold label-text hover:border-white/50 hover:bg-white/5 transition-all duration-300 magnetic-button">
              EXPLORE FLAVORS
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4 text-white/40 label-text">
        <span>THE BEAST WITHIN</span>
        <span className="w-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <span>MONSTER ENERGY</span>
      </div>
    </section>
  );
};