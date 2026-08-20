'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface LifestyleItem {
  id: string;
  title: string;
  category: string;
  color: string;
  image?: string;
}

const lifestyleItems: LifestyleItem[] = [
  { id: 'motorsport', title: 'MOTORSPORT', category: 'SPEED', color: '#FF1A1A' },
  { id: 'bmx', title: 'BMX', category: 'AIR', color: '#FF6B00' },
  { id: 'skateboarding', title: 'SKATEBOARDING', category: 'STREET', color: '#A8D036' },
  { id: 'mma', title: 'MMA', category: 'POWER', color: '#FF1A5A' },
  { id: 'gaming', title: 'GAMING', category: 'DIGITAL', color: '#007BFF' },
  { id: 'music', title: 'MUSIC', category: 'SOUND', color: '#8B5CF6' },
  { id: 'snow', title: 'SNOW SPORTS', category: 'FROST', color: '#4ECDC4' },
  { id: 'surf', title: 'SURF', category: 'FLOW', color: '#00BFFF' },
  { id: 'night', title: 'NIGHT CULTURE', category: 'ENERGY', color: '#FFD700' },
];

export const LifestyleSection = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.lifestyle-title',
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            end: 'top 30%',
            scrub: 1,
          }
        }
      );

      gsap.fromTo('.lifestyle-subtext',
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            end: 'top 20%',
            scrub: 1,
          }
        }
      );

      const cards = gsap.utils.toArray('.lifestyle-card') as HTMLElement[];
      
      cards.forEach((card, index) => {
        gsap.fromTo(card,
          { y: 100, opacity: 0, scale: 0.9 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 85%',
              end: 'top 50%',
              scrub: 1,
            }
          }
        );

        ScrollTrigger.create({
          trigger: card,
          start: 'top center',
          end: 'bottom center',
          onEnter: () => setActiveIndex(index),
          onLeaveBack: () => setActiveIndex(prev => prev === index ? -1 : prev),
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={sectionRef} 
      id="lifestyle" 
      className="relative min-h-screen w-full overflow-hidden bg-black"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black to-black" />
      
      <div className="relative z-10 min-h-screen flex flex-col">
        <div className="flex-1 flex items-start justify-center pt-20 px-6 pb-16">
          <div className="text-center max-w-4xl mb-16">
            <span className="lifestyle-title label-text text-[#A8D036] block mb-6">THE ECOSYSTEM</span>
            <h2 className="lifestyle-title section-title font-display font-bold text-white text-shadow-green">
              EXTREME LIFESTYLE
            </h2>
            <p className="lifestyle-subtext body-large text-white/60 mt-6 max-w-2xl mx-auto">
              From the track to the streets. From the digital arena to the mountain peak. 
              Monster fuels the culture that refuses to settle.
            </p>
          </div>
        </div>

        <div className="flex-1 relative">
          <div className="relative h-full w-full overflow-hidden">
            {lifestyleItems.map((item, index) => (
              <LifestyleCard
                key={item.id}
                item={item}
                index={index}
                isActive={activeIndex === index}
                total={lifestyleItems.length}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4 text-white/40 label-text">
        <span>ECOSYSTEM</span>
        <span className="w-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <span>UNLEASH THE BEAST</span>
      </div>
    </section>
  );
};

interface LifestyleCardProps {
  item: LifestyleItem;
  index: number;
  isActive: boolean;
  total: number;
}

const LifestyleCard = ({ item, index, isActive, total }: LifestyleCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const startY = (index / total) * 100;
    const endY = startY - 100;

    gsap.set(card, { yPercent: startY });

    ScrollTrigger.create({
      trigger: card,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
      onUpdate: (self) => {
        const progress = self.progress;
        const yPercent = startY - (progress * 100);
        gsap.set(card, { yPercent });
      },
    });
  }, [index, total]);

  const bgStyle = {
    background: `linear-gradient(135deg, ${item.color}22 0%, transparent 50%, ${item.color}11 100%)`,
    borderColor: `${item.color}44`,
    willChange: 'transform, opacity, background, border-color',
  };

  return (
    <div
      ref={cardRef}
      className="lifestyle-card absolute left-0 right-0 h-[60vh] min-h-[400px] flex items-center justify-center px-6 transition-all duration-500"
      style={bgStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <div 
          className={`flex items-center gap-8 p-8 md:p-12 rounded-2xl transition-all duration-500 ${
            isActive ? 'bg-white/5 border border-white/20' : 'bg-black/50 border border-white/10'
          }`}
          style={{
            transform: isHovered ? 'scale(1.02)' : 'none',
            boxShadow: isActive ? `0 0 60px ${item.color}33` : 'none',
            willChange: 'transform, box-shadow, background-color, border-color',
          }}
        >
          <div className="flex-1 text-left">
            <span className="label-text text-white/60 mb-2 block">{item.category}</span>
            <h3 className="font-display font-bold text-4xl md:text-6xl text-white leading-tight mb-4" style={{ willChange: 'transform, opacity' }}>
              {item.title}
            </h3>
            <p className="body-large text-white/50 max-w-md">
              Pushing boundaries. Breaking limits. Living without compromise. 
              This is where energy meets excellence.
            </p>
          </div>
          
          <div className="relative w-32 h-32 md:w-48 md:h-48 flex-shrink-0">
            <div className="absolute inset-0 border-2 border-[var(--color)] rounded-full opacity-30 animate-pulse-slow" style={{ '--color': item.color }} />
            <div className="absolute inset-0 border-2 border-[var(--color)] rounded-full opacity-50 animate-pulse-slow" style={{ '--color': item.color, animationDelay: '1s' }} />
            <div className="relative w-full h-full rounded-full flex items-center justify-center" style={{ background: `radial-gradient(circle at 30% 30%, ${item.color}44, transparent 70%)` }}>
              <span className="font-display font-bold text-2xl md:text-3xl text-white" style={{ textShadow: `0 0 30px ${item.color}` }}>
                {item.title.charAt(0)}
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="absolute left-6 bottom-6 label-text text-white/30" style={{ willChange: 'transform, opacity' }}>
        {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </div>
    </div>
  );
};