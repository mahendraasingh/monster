'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from '@/components/Navbar/Navbar';
import { Hero } from '@/components/Hero/Hero';
import { ProductUniverse } from '@/components/ProductUniverse/ProductUniverse';
import { FlavorWorld, FlavorTransition } from '@/components/FlavorWorld/FlavorWorld';
import { StorySection } from '@/components/StorySection/StorySection';
import { LifestyleSection } from '@/components/LifestyleSection/LifestyleSection';
import { FinalCTA } from '@/components/FinalCTA/FinalCTA';
import { LoadingScreen } from '@/components/Loading/LoadingScreen';
import { CustomCursor } from '@/components/Cursor/CustomCursor';
import { GlobalEnergySystem } from '@/components/EnergyExperience/EnergyExperience';
import { products, Product } from '@/data/products';

gsap.registerPlugin(ScrollTrigger);

type Section = 'hero' | 'flavors' | 'flavor-world' | 'story' | 'lifestyle' | 'final';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<Section>('hero');
  const [activeFlavor, setActiveFlavor] = useState<Product | null>(null);
  const [previousFlavor, setPreviousFlavor] = useState<Product | null>(null);
  const [showFlavorTransition, setShowFlavorTransition] = useState(false);
  const [cursorColor, setCursorColor] = useState('#A8D036');
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleFlavorSelect = useCallback((product: Product) => {
    if (activeFlavor && activeFlavor.id !== product.id) {
      setPreviousFlavor(activeFlavor);
      setShowFlavorTransition(true);
      setTimeout(() => {
        setActiveFlavor(product);
        setActiveSection('flavor-world');
        setShowFlavorTransition(false);
      }, 1500);
    } else {
      setActiveFlavor(product);
      setActiveSection('flavor-world');
    }
    setCursorColor(product.accentColor);
  }, [activeFlavor]);

  const handleFlavorWorldComplete = useCallback(() => {
    setActiveSection('flavors');
    setActiveFlavor(null);
    setPreviousFlavor(null);
    setCursorColor('#A8D036');
  }, []);

  const handleHeroComplete = useCallback(() => {
    setActiveSection('flavors');
  }, []);

  useEffect(() => {
    ScrollTrigger.create({
      trigger: '#flavors',
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive && activeSection === 'hero') {
          setActiveSection('flavors');
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#story',
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive && activeSection === 'flavors') {
          setActiveSection('story');
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#lifestyle',
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive && activeSection === 'story') {
          setActiveSection('lifestyle');
        }
      },
    });

    ScrollTrigger.create({
      trigger: '#final',
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) {
          setActiveSection('final');
        }
      },
    });

    ScrollTrigger.addEventListener('scroll', () => {
      scrollProgressRef.current = ScrollTrigger.getAll()
        .filter(t => t.trigger && document.body.contains(t.trigger as Element))
        .reduce((max, t) => Math.max(max, t.progress), 0);
    });

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, [activeSection]);

  return (
    <>
      <CustomCursor isVisible={!window.matchMedia('(pointer: coarse)').matches} />
      
      <GlobalEnergySystem 
        activeColor={cursorColor} 
        scrollProgress={scrollProgressRef.current}
      />
      
      {isLoading && (
        <LoadingScreen 
          isComplete={!isLoading} 
          onComplete={() => setIsLoading(false)} 
        />
      )}

      <Navbar />

      <main className="relative">
        <Hero onHeroComplete={handleHeroComplete} />

        {activeSection === 'flavors' || activeSection === 'flavor-world' ? (
          <>
            <ProductUniverse />
            
            {activeFlavor && activeSection === 'flavor-world' && (
              <FlavorWorld
                product={activeFlavor}
                isActive={true}
                onComplete={handleFlavorWorldComplete}
              />
            )}
          </>
        ) : null}

        {showFlavorTransition && previousFlavor && activeFlavor && (
          <FlavorTransition
            fromProduct={previousFlavor}
            toProduct={activeFlavor}
            onComplete={() => setShowFlavorTransition(false)}
          />
        )}

        <StorySection />
        <LifestyleSection />
        <FinalCTA />
      </main>
    </>
  );
}