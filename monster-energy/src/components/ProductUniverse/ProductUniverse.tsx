'use client';

import { useState, useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { products, Product } from '@/data/products';
import { ProductUniverseCanvas } from '@/components/ProductCan/ProductCan';

gsap.registerPlugin(ScrollTrigger);

export const ProductUniverse = () => {
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.universe-title', 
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

      gsap.fromTo('.universe-subtext',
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

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 60%',
        onEnter: () => setIsVisible(true),
        onLeaveBack: () => setIsVisible(false),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleProductSelect = (product: Product) => {
    setActiveProduct(product);
    setShowDetail(true);
    
    gsap.to('.product-detail-overlay', {
      opacity: 1,
      pointerEvents: 'auto',
      duration: 0.8,
      ease: 'power3.out',
    });

    gsap.fromTo('.detail-left',
      { x: -100, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.2 }
    );

    gsap.fromTo('.detail-center',
      { scale: 0.8, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1, ease: 'elastic.out(1, 0.5)', delay: 0.3 }
    );

    gsap.fromTo('.detail-right',
      { x: 100, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.4 }
    );
  };

  const closeDetail = () => {
    gsap.to('.product-detail-overlay', {
      opacity: 0,
      pointerEvents: 'none',
      duration: 0.5,
      ease: 'power3.in',
      onComplete: () => {
        setShowDetail(false);
        setActiveProduct(null);
      }
    });
  };

  if (!isVisible && !showDetail) {
    return (
      <section 
        ref={sectionRef} 
        id="flavors" 
        className="relative min-h-screen w-full overflow-hidden"
      >
        <div className="absolute inset-0 bg-black" />
      </section>
    );
  }

  return (
    <>
      <section 
        ref={sectionRef} 
        id="flavors" 
        className="relative min-h-screen w-full overflow-hidden"
      >
        <ProductUniverseCanvas
          products={products}
          activeProductId={activeProduct?.id || null}
          onProductSelect={handleProductSelect}
        />

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
          <div className="text-center mb-16 opacity-0" style={{ willChange: 'transform, opacity' }}>
            <span className="label-text text-[#A8D036] mb-6 block">ENTER THE FLAVORVERSE</span>
            <h2 className="universe-title section-title font-display font-bold text-white text-shadow-green">
              FLAVORVERSE
            </h2>
          </div>
          
          <p className="universe-subtext body-large text-white/60 max-w-2xl text-center mb-16 opacity-0" style={{ willChange: 'transform, opacity' }}>
            Each can is a portal. Each flavor, a dimension. Choose your energy.
          </p>

          <div className="flex flex-wrap justify-center gap-3 opacity-0" style={{ willChange: 'transform, opacity' }}>
            {products.map((product) => (
              <button
                key={product.id}
                onClick={() => handleProductSelect(product)}
                className="px-6 py-3 bg-black/50 border border-white/10 hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 text-white/80 hover:text-white rounded-full transition-all duration-300 text-sm font-medium"
                style={{ 
                  '--accent': product.accentColor,
                  willChange: 'transform, background-color, border-color'
                }}
              >
                {product.flavor}
              </button>
            ))}
          </div>
        </div>
      </section>

      {showDetail && activeProduct && (
        <div className="product-detail-overlay fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm pointer-events-none opacity-0">
          <div className="w-full h-full flex p-8 gap-8">
            <div className="detail-left flex-1 flex flex-col justify-center pr-8 opacity-0" style={{ willChange: 'transform, opacity' }}>
              <span className="label-text text-[#A8D036] mb-4">{activeProduct.family}</span>
              <h3 className="font-display font-bold text-5xl md:text-7xl text-white leading-tight mb-4" style={{ willChange: 'transform, opacity' }}>
                {activeProduct.flavor.toUpperCase()}
              </h3>
              <p className="body-large text-white/60 mb-8" style={{ willChange: 'transform, opacity' }}>
                {activeProduct.description}
              </p>
              <button
                onClick={closeDetail}
                className="w-fit px-8 py-4 bg-[#A8D036] text-black font-bold label-text hover:bg-[#8FC02E] transition-colors magnetic-button"
              >
                EXPERIENCE THE FLAVOR
              </button>
            </div>

            <div className="detail-center flex-1 flex items-center justify-center relative opacity-0" style={{ willChange: 'transform, opacity' }}>
              <div className="relative w-[400px] h-[400px]">
                <ProductUniverseCanvas
                  products={[activeProduct]}
                  activeProductId={activeProduct.id}
                  onProductSelect={() => {}}
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
            </div>

            <div className="detail-right flex-1 flex flex-col justify-center pl-8 opacity-0" style={{ willChange: 'transform, opacity' }}>
              <div className="space-y-6">
                <div className="border-l-2 border-white/20 pl-6">
                  <span className="label-text text-white/40">PRODUCT FAMILY</span>
                  <p className="text-2xl font-bold text-white mt-1">{activeProduct.family}</p>
                </div>
                <div className="border-l-2 border-white/20 pl-6">
                  <span className="label-text text-white/40">FLAVOR PROFILE</span>
                  <p className="text-2xl font-bold text-white mt-1">{activeProduct.flavor}</p>
                </div>
                <div className="border-l-2 border-white/20 pl-6">
                  <span className="label-text text-white/40">ENERGY STYLE</span>
                  <p className="text-2xl font-bold text-white mt-1">HIGH INTENSITY</p>
                </div>
                <div className="border-l-2 border-white/20 pl-6">
                  <span className="label-text text-white/40">ENERGY PROFILE</span>
                  <div className="flex items-center gap-4 mt-4">
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#A8D036] to-[#8FC02E] rounded-full"
                        style={{ width: '85%' }}
                      />
                    </div>
                    <span className="text-white/60 text-sm w-16">INTENSE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <button
            onClick={closeDetail}
            className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center border border-white/20 hover:border-white/50 hover:bg-white/5 rounded-full transition-all duration-300"
            aria-label="Close detail"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/80">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
};