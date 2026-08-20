'use client';

import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, useGLTF, Environment, OrbitControls } from '@react-three/drei';
import { primitive } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

interface MonsterCanProps {
  accentColor?: string;
  onLoad?: () => void;
}

const MonsterCan = ({ accentColor = '#A8D036', onLoad }: MonsterCanProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const topRef = useRef<THREE.Mesh>(null);
  const tabRef = useRef<THREE.Mesh>(null);
  const { scene, camera } = useThree();
  const [isLoaded, setIsLoaded] = useState(false);

  useFrame((state, delta) => {
    if (!groupRef.current || !isLoaded) return;

    const time = state.clock.getElapsedTime();
    
    groupRef.current.rotation.y = Math.sin(time * 0.15) * 0.3;
    groupRef.current.rotation.x = Math.sin(time * 0.1) * 0.05;
    
    if (bodyRef.current) {
      bodyRef.current.material.color.set(accentColor);
    }
  });

  useEffect(() => {
    if (groupRef.current) {
      setIsLoaded(true);
      onLoad?.();
      
      gsap.from(groupRef.current.position, {
        z: 5,
        opacity: 0,
        duration: 1.5,
        ease: 'power3.out',
      });
      
      gsap.from(groupRef.current.scale, {
        x: 0.1,
        y: 0.1,
        z: 0.1,
        duration: 2,
        ease: 'elastic.out(1, 0.5)',
      });
    }
  }, [onLoad]);

  const createCanGeometry = () => {
    const group = new THREE.Group();
    
    const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2.2, 64, 1, true);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentColor).multiplyScalar(0.3),
      metalness: 0.9,
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 1.5,
      reflectivity: 1,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    body.receiveShadow = true;
    bodyRef.current = body;
    group.add(body);

    const topGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.15, 64);
    const topMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xCCCCCC,
      metalness: 1,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 2,
    });
    const top = new THREE.Mesh(topGeometry, topMaterial);
    top.position.y = 1.175;
    top.castShadow = true;
    topRef.current = top;
    group.add(top);

    const tabGeometry = new THREE.BoxGeometry(0.25, 0.03, 0.12);
    const tabMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xAAAAAA,
      metalness: 1,
      roughness: 0.1,
    });
    const tab = new THREE.Mesh(tabGeometry, tabMaterial);
    tab.position.set(0.35, 1.27, 0);
    tab.rotation.z = -0.3;
    tab.castShadow = true;
    tabRef.current = tab;
    group.add(tab);

    const rimGeometry = new THREE.TorusGeometry(0.5, 0.02, 16, 64);
    const rimMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      metalness: 1,
      roughness: 0.05,
    });
    const rimTop = new THREE.Mesh(rimGeometry, rimMaterial);
    rimTop.position.y = 1.1;
    rimTop.rotation.x = Math.PI / 2;
    group.add(rimTop);

    const rimBottom = new THREE.Mesh(rimGeometry, rimMaterial);
    rimBottom.position.y = -1.1;
    rimBottom.rotation.x = Math.PI / 2;
    group.add(rimBottom);

    return group;
  };

  const canGroup = createCanGeometry();
  groupRef.current = canGroup;

  return (
    <group ref={groupRef}>
      {canGroup.children.map((child, index) => (
        <primitive key={index} object={child} />
      ))}
    </group>
  );
};

const ParticleField = ({ count = 500, color = '#A8D036', speed = 0.5, size = 0.02 }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const { scene } = useThree();

  useEffect(() => {
    if (!pointsRef.current) return;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const radius = 3 + Math.random() * 5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      sizes[i] = size * (0.5 + Math.random() * 1.5);
      alphas[i] = 0.3 + Math.random() * 0.7;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.001 * speed;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.001 * speed;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.001 * speed;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size: size,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    pointsRef.current.geometry = geometry;
    pointsRef.current.material = material;
    scene.add(pointsRef.current);

    return () => {
      scene.remove(pointsRef.current!);
      geometry.dispose();
      material.dispose();
    };
  }, [count, color, size, speed, scene]);

  useFrame(() => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const velocities = pointsRef.current.geometry.attributes.velocity.array as Float32Array;
    const alphas = pointsRef.current.geometry.attributes.alpha.array as Float32Array;
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] += velocities[i * 3];
      positions[i * 3 + 1] += velocities[i * 3 + 1];
      positions[i * 3 + 2] += velocities[i * 3 + 2];
      
      const dist = Math.sqrt(
        positions[i * 3] ** 2 + 
        positions[i * 3 + 1] ** 2 + 
        positions[i * 3 + 2] ** 2
      );
      
      if (dist > 8) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 3 + Math.random() * 2;
        
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      
      alphas[i] = 0.3 + Math.sin(performance.now() * 0.001 + i) * 0.4;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.alpha.needsUpdate = true;
    pointsRef.current.material.needsUpdate = true;
  });

  return <points ref={pointsRef} />;
};

const HeroCanvas = ({ onCanLoad }: { onCanLoad?: () => void }) => {
  const { camera } = useThree();
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    ScrollTrigger.create({
      trigger: '#hero-section',
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
      onUpdate: (self) => {
        setScrollProgress(self.progress);
      },
    });

    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, []);

  useFrame(() => {
    if (!camera) return;
    
    const progress = scrollProgress;
    
    camera.position.z = THREE.MathUtils.lerp(4, 1.5, progress);
    camera.position.y = THREE.MathUtils.lerp(0, 0.3, progress);
    camera.lookAt(0, 0, 0);
    
    if (progress > 0.3) {
      const rotProgress = THREE.MathUtils.clamp((progress - 0.3) / 0.3, 0, 1);
      camera.rotation.y = THREE.MathUtils.lerp(0, Math.PI, rotProgress);
    }
  });

  return (
    <Canvas
      className="fixed inset-0 z-0"
      camera={{ position: [0, 0, 4], fov: 45 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 0.01, 50]} />
      
      <Environment
        preset="city"
        background={false}
        ground={false}
      >
        <prime><meshStandardMaterial envMapIntensity={1.5} /></prime>
      </Environment>
      
      <ambientLight color="#1A1A1A" intensity={1} />
      <directionalLight 
        position={[5, 10, 5]} 
        color="#A8D036" 
        intensity={2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={20}
        shadow-camera-near={0.1}
        shadow-bias={-0.001}
      />
      <pointLight position={[0, 3, 2]} color="#A8D036" intensity={1.5} decay={2} distance={10} />
      <pointLight position={[-3, -2, -3]} color="#FFFFFF" intensity={0.5} decay={2} distance={15} />
      
      <MonsterCan accentColor="#A8D036" onLoad={onCanLoad} />
      <ParticleField count={600} color="#A8D036" speed={0.3} size={0.015} />
    </Canvas>
  );
};

export const Hero = ({ onHeroComplete }: { onHeroComplete?: () => void }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        onHeroComplete?.();
      }
    });

    tl.to('.loading-screen', {
      opacity: 0,
      pointerEvents: 'none',
      duration: 1,
      ease: 'power3.inOut',
    })
    .from('.hero-title-line', {
      y: '100%',
      opacity: 0,
      duration: 1.2,
      stagger: 0.15,
      ease: 'power4.out',
    }, '-=0.5')
    .from('.hero-subtext', {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    }, '-=0.8')
    .from('.scroll-indicator', {
      y: 30,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    }, '-=0.5')
    .to('.energy-pulse', {
      scale: 1,
      opacity: 1,
      duration: 1.5,
      ease: 'power2.out',
    }, '-=1.5');

    setIsLoaded(true);
    setTimeout(() => setShowContent(true), 300);

    return () => tl.kill();
  }, [onHeroComplete]);

  if (!isLoaded) {
    return (
      <div className="loading-screen fixed inset-0 z-[100] flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-8 relative">
            <svg viewBox="0 0 100 100" className="w-full h-full text-[#A8D036]">
              <path
                d="M50 10 C20 10 10 30 10 50 C10 70 30 85 50 90 C70 85 90 70 90 50 C90 30 70 10 50 10 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M50 30 L35 45 M50 30 L65 45"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="energy-pulse absolute inset-0 border-2 border-[#A8D036] rounded-full opacity-0" style={{ transform: 'scale(0.5)' }} />
          </div>
          <p className="label-text text-white/60">LOADING ENERGY...</p>
        </div>
      </div>
    );
  }

  return (
    <section id="hero-section" ref={heroRef} className="relative min-h-screen w-full overflow-hidden">
      <HeroCanvas onCanLoad={() => {}} />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        <div className="text-center mb-16">
          <div className="hero-title-line font-display font-bold text-white text-shadow-green leading-none">
            UNLEASH
          </div>
          <div className="hero-title-line font-display font-bold text-white text-shadow-green leading-none">
            THE BEAST
          </div>
        </div>
        
        <div className="hero-subtext max-w-2xl mx-auto text-center mb-16 space-y-4">
          <p className="body-large text-white/80">ENERGY IS NOT CONSUMED.</p>
          <p className="body-large text-white/80">IT IS UNLEASHED.</p>
        </div>

        <div className="scroll-indicator flex flex-col items-center gap-4 text-white/50">
          <span className="label-text">SCROLL TO ENTER</span>
          <div className="w-px h-16 bg-gradient-to-b from-[#A8D036] to-transparent animate-pulse-slow" />
        </div>
      </div>

      <div 
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-4 text-white/40 label-text"
        style={{ willChange: 'transform, opacity' }}
      >
        <span>MONSTER ENERGY</span>
        <span className="w-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        <span>UNLEASH THE BEAST</span>
      </div>
    </section>
  );
};