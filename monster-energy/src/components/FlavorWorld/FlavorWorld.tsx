'use client';

import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { products, Product } from '@/data/products';

gsap.registerPlugin(ScrollTrigger);

interface FlavorWorldProps {
  product: Product;
  isActive: boolean;
  onComplete: () => void;
}

const FlavorEnvironment = ({ product, intensity }: { product: Product; intensity: number }) => {
  const particlesRef = useRef<THREE.Points>(null);
  const { scene } = useThree();

  useEffect(() => {
    if (!particlesRef.current) return;

    const count = Math.floor(product.particles.count * intensity);
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const velocities = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const accentColor = new THREE.Color(product.accentColor);

    for (let i = 0; i < count; i++) {
      const radius = 5 + Math.random() * 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
      
      sizes[i] = product.particles.size * (0.3 + Math.random() * 1.5);
      alphas[i] = 0.2 + Math.random() * 0.6;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.002 * product.particles.speed;
      velocities[i * 3 + 1] = Math.random() * 0.003 * product.particles.speed;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002 * product.particles.speed;

      const colorVariation = 0.7 + Math.random() * 0.3;
      colors[i * 3] = accentColor.r * colorVariation;
      colors[i * 3 + 1] = accentColor.g * colorVariation;
      colors[i * 3 + 2] = accentColor.b * colorVariation;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: product.particles.size,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    particlesRef.current.geometry = geometry;
    particlesRef.current.material = material;
    scene.add(particlesRef.current);

    return () => {
      scene.remove(particlesRef.current!);
      geometry.dispose();
      material.dispose();
    };
  }, [product, intensity, scene]);

  useFrame(() => {
    if (!particlesRef.current) return;
    
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const velocities = particlesRef.current.geometry.attributes.velocity.array as Float32Array;
    const alphas = particlesRef.current.geometry.attributes.alpha.array as Float32Array;
    const count = Math.floor(product.particles.count * intensity);
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] += velocities[i * 3];
      positions[i * 3 + 1] += velocities[i * 3 + 1];
      positions[i * 3 + 2] += velocities[i * 3 + 2];
      
      if (positions[i * 3 + 1] > 10) {
        positions[i * 3] = (Math.random() - 0.5) * 30;
        positions[i * 3 + 1] = -10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      }
      
      alphas[i] = 0.2 + Math.sin(performance.now() * 0.001 + i * 0.1) * 0.4 * intensity;
    }
    
    particlesRef.current.geometry.attributes.position.needsUpdate = true;
    particlesRef.current.geometry.attributes.alpha.needsUpdate = true;
  });

  return <points ref={particlesRef} />;
};

const EnergyRing = ({ product, progress }: { product: Product; progress: number }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (!ringRef.current) return;
    ringRef.current.rotation.z += 0.001 * progress;
    ringRef.current.material.opacity = 0.3 * progress;
    ringRef.current.scale.setScalar(1 + progress * 0.5);
  });

  return (
    <mesh ref={ringRef}>
      <ringGeometry args={[3, 5, 64]} />
      <meshBasicMaterial
        color={product.accentColor}
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
};

export const FlavorWorldCanvas = ({ product, progress }: { product: Product; progress: number }) => {
  const { scene, camera } = useThree();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    scene.background = new THREE.Color(product.environment.fogColor);
    scene.fog = new THREE.FogExp2(product.environment.fogColor, product.environment.fogDensity);
    
    const ambientLight = new THREE.AmbientLight(product.environment.ambientLight, 1);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(product.environment.directionalLight, product.lighting.intensity);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(product.accentColor, product.lighting.intensity, 20, 2);
    pointLight.position.set(0, 3, 3);
    scene.add(pointLight);

    setIsLoaded(true);

    return () => {
      scene.remove(ambientLight, dirLight, pointLight);
    };
  }, [product, scene]);

  useFrame(() => {
    if (!camera) return;
    camera.position.z = THREE.MathUtils.lerp(8, 4, progress);
    camera.position.y = THREE.MathUtils.lerp(0, 1, progress);
    camera.lookAt(0, 0, 0);
  });

  if (!isLoaded) return null;

  return (
    <Canvas
      className="fixed inset-0 z-0"
      camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={[product.environment.fogColor, product.environment.fogDensity, 100]} />
      
      <ambientLight color={product.environment.ambientLight} intensity={1} />
      <directionalLight 
        position={[5, 10, 5]} 
        color={product.environment.directionalLight} 
        intensity={product.lighting.intensity}
        castShadow
      />
      <pointLight position={[0, 3, 3]} color={product.accentColor} intensity={product.lighting.intensity} decay={2} distance={20} />
      
      <FlavorEnvironment product={product} intensity={progress} />
      <EnergyRing product={product} progress={progress} />
      
      <Html
        transform
        position={[0, -3, 0]}
        style={{ transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}
      >
        <div className="text-center" style={{ opacity: progress }}>
          <h3 className="font-display font-bold text-6xl md:text-8xl text-white text-shadow-green leading-none" style={{ willChange: 'transform, opacity' }}>
            {product.flavor.toUpperCase()}
          </h3>
          <p className="label-text text-[#A8D036] mt-4" style={{ willChange: 'transform, opacity' }}>
            {product.family}
          </p>
        </div>
      </Html>
    </Canvas>
  );
};

export const FlavorWorld = ({ product, isActive, onComplete }: FlavorWorldProps) => {
  const [progress, setProgress] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive) {
      setProgress(0);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.to({ value: 0 }, {
        value: 1,
        duration: 2,
        ease: 'power2.inOut',
        onUpdate: function() {
          setProgress(this.targets()[0].value);
        },
        onComplete: () => {
          setTimeout(onComplete, 3000);
        },
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          pin: true,
        }
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isActive, onComplete]);

  return (
    <section 
      ref={sectionRef} 
      id={`flavor-${product.id}`} 
      className="relative min-h-screen w-full overflow-hidden"
      style={{ display: isActive ? 'block' : 'none' }}
    >
      <FlavorWorldCanvas product={product} progress={progress} />
      
      <div className="relative z-10 flex items-center justify-center min-h-screen px-6">
        <div className="text-center" style={{ opacity: 1 - progress, willChange: 'opacity' }}>
          <span className="label-text text-[#A8D036] block mb-4">SCROLL TO EXIT</span>
          <div className="w-px h-24 bg-gradient-to-b from-[#A8D036] to-transparent animate-pulse-slow mx-auto" />
        </div>
      </div>
    </section>
  );
};

export const FlavorTransition = ({ 
  fromProduct, 
  toProduct, 
  onComplete 
}: { 
  fromProduct: Product | null; 
  toProduct: Product; 
  onComplete: () => void; 
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!fromProduct) {
      onComplete();
      return;
    }

    setIsAnimating(true);
    
    const tl = gsap.timeline({
      onComplete: () => {
        setIsAnimating(false);
        onComplete();
      }
    });

    tl.to('.transition-overlay', {
      opacity: 1,
      pointerEvents: 'auto',
      duration: 0.5,
      ease: 'power3.in',
    })
    .fromTo('.transition-particles',
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.8, ease: 'power2.out' },
      '-=0.3'
    )
    .to('.from-product-name', {
      opacity: 0,
      y: -50,
      duration: 0.5,
      ease: 'power3.in',
    }, '-=0.5')
    .fromTo('.to-product-name',
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
      '-=0.3'
    )
    .to('.transition-particles', {
      scale: 2,
      opacity: 0,
      duration: 0.5,
      ease: 'power3.in',
    }, '+=0.5')
    .to('.transition-overlay', {
      opacity: 0,
      pointerEvents: 'none',
      duration: 0.5,
      ease: 'power3.out',
    }, '-=0.3');

    return () => tl.kill();
  }, [fromProduct, toProduct, onComplete]);

  if (!isAnimating) return null;

  return (
    <div className="transition-overlay fixed inset-0 z-[200] flex items-center justify-center bg-black pointer-events-none opacity-0">
      <div className="text-center">
        <div className="transition-particles relative w-64 h-64 mx-auto mb-8">
          <div className="absolute inset-0 border-2 border-[var(--from-color)] rounded-full animate-pulse-slow" style={{ '--from-color': fromProduct?.accentColor }} />
          <div className="absolute inset-0 border-2 border-[var(--to-color)] rounded-full animate-pulse-slow" style={{ '--to-color': toProduct.accentColor, animationDelay: '0.5s' }} />
        </div>
        <h3 className="from-product-name font-display font-bold text-5xl md:text-7xl text-white leading-none" style={{ willChange: 'transform, opacity' }}>
          {fromProduct?.flavor.toUpperCase()}
        </h3>
        <h3 className="to-product-name font-display font-bold text-5xl md:text-7xl text-white leading-none opacity-0" style={{ willChange: 'transform, opacity' }}>
          {toProduct.flavor.toUpperCase()}
        </h3>
        <p className="label-text text-[var(--to-color)] mt-4" style={{ '--to-color': toProduct.accentColor, willChange: 'transform, opacity' }}>
          {toProduct.family}
        </p>
      </div>
    </div>
  );
};