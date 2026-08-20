'use client';

import { useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      gsap.to('.menu-overlay', {
        opacity: 1,
        pointerEvents: 'auto',
        duration: 0.8,
        ease: 'power3.out',
      });
      gsap.fromTo('.menu-item', 
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo('.menu-divider',
        { scaleX: 0 },
        { scaleX: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out', delay: 0.3 }
      );
    } else {
      gsap.to('.menu-overlay', {
        opacity: 0,
        pointerEvents: 'none',
        duration: 0.5,
        ease: 'power3.in',
      });
    }
  }, [isMenuOpen]);

  const navItems = [
    { label: 'EXPERIENCE', href: '#experience' },
    { label: 'FLAVORS', href: '#flavors' },
    { label: 'WORLDS', href: '#worlds' },
    { label: 'STORY', href: '#story' },
    { label: 'EXPLORE', href: '#explore' },
  ];

  const handleMenuClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    setIsMenuOpen(false);
    const target = document.querySelector(href);
    if (target) {
      gsap.to(window, { duration: 1.2, scrollTo: { y: target, offsetY: 0 }, ease: 'power3.inOut' });
    }
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 transition-all duration-500 ${isScrolled ? 'bg-black/80 backdrop-blur-md border-b border-white/10' : 'bg-transparent'}`}
        style={{ willChange: 'transform, opacity, background-color' }}
      >
        <div className="font-display font-bold text-xl tracking-widest text-white">
          MONSTER <span className="text-[#A8D036]">//</span> EXPERIENCE
        </div>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="relative z-60 p-2 mix-blend-difference"
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          <span className="block w-8 h-px bg-white mb-2 transition-all duration-300"
            style={{ transform: isMenuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
          <span className="block w-8 h-px bg-white mb-2 transition-all duration-300"
            style={{ opacity: isMenuOpen ? 0 : 1 }} />
          <span className="block w-8 h-px bg-white transition-all duration-300"
            style={{ transform: isMenuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
        </button>
      </nav>

      <div className="menu-overlay fixed inset-0 z-40 flex items-center justify-center bg-black pointer-events-none opacity-0" style={{ willChange: 'opacity' }}>
        <div className="text-center">
          <div className="flex flex-col items-center gap-8">
            {navItems.map((item, index) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleMenuClick(e, item.href)}
                className="menu-item font-display font-bold text-5xl md:text-7xl tracking-widest text-white hover:text-[#A8D036] transition-colors duration-300 relative"
              >
                {item.label}
                <span className="menu-divider absolute bottom-[-8px] left-0 w-full h-px bg-white/20 origin-left" style={{ transformOrigin: 'left center' }} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};