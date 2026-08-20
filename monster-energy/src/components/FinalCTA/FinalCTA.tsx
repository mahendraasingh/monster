'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { primitive } from '@react-three/fiber';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

const FinalCan = () => {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.getElapsedTime();
    groupRef.current!.rotation.y += 0.002;
    groupRef.current!.position.y = Math.sin(time * 1.5) * 0.15;
  });

  useEffect(() => {
    if (groupRef.current) {
      gsap.from(groupRef.current.position, {
        z: 5,
        opacity: 0,
        duration: 2,
        ease: 'power3.out',
      });
      gsap.from(groupRef.current.scale, {
        x: 0.1, y: 0.1, z: 0.1,
        duration: 2.5,
        ease: 'elastic.out(1, 0.5)',
      });
    }
  }, []);

  const createCan = () => {
    const group = new THREE.Group();
    
    const bodyGeometry = new THREE.CylinderGeometry(0.6, 0.6, 2.5, 64, 1, true);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1A1A1A,
      metalness: 0.9,
      roughness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 2,
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    group.add(body);

    const topGeometry = new THREE.CylinderGeometry(0.6, 0.6, 0.15, 64);
    const topMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xA8D036,
      metalness: 1,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 2,
    });
    const top = new THREE.Mesh(topGeometry, topMaterial);
    top.position.y = 1.325;
    top.castShadow = true;
    group.add(top);

    const clawGeometry = new THREE.RingGeometry(0.3, 0.55, 3);
    const clawMaterial = new THREE.MeshBasicMaterial({
      color: 0xA8D036,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const claw = new THREE.Mesh(clawGeometry, clawMaterial);
    claw.position.y = 0;
    claw.rotation.x = -Math.PI / 2;
    group.add(claw);

    return group;
  };

  const canGroup = createCan();
  groupRef.current = canGroup;

  return (
    <group ref={groupRef}>
      {canGroup.children.map((child, index) => (
        <primitive key={index} object={child} />
      ))}
    </group>
  );
};

const ParticleBurst = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const { scene } = useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.getElapsedTime();
    pointsRef.current!.rotation.y += 0.0005;
    
    const positions = pointsRef.current!.geometry.attributes.position.array as Float32Array;
    const alphas = pointsRef.current!.geometry.attributes.alpha.array as Float32Array;
    
    for (let i = 0; i < 500; i++) {
      const angle = (i / 500) * Math.PI * 2;
      const radius = 4 + Math.sin(time + i * 0.1) * 1;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(time * 0.5 + i * 0.05) * 3;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      alphas[i] = 0.5 + Math.sin(time * 2 + i * 0.1) * 0.5;
    }
    
    pointsRef.current!.geometry.attributes.position.needsUpdate = true;
    pointsRef.current!.geometry.attributes.alpha.needsUpdate = true;
  });

  useEffect(() => {
    if (!pointsRef.current) return;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(500 * 3);
    const sizes = new Float32Array(500);
    const alphas = new Float32Array(500);

    for (let i = 0; i < 500; i++) {
      const angle = (i / 500) * Math.PI * 2;
      const radius = 4 + Math.random() * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      sizes[i] = 0.02 + Math.random() * 0.04;
      alphas[i] = 0.3 + Math.random() * 0.7;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.PointsMaterial({
      color: 0xA8D036,
      size: 0.03,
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
  }, [scene]);

  return <points ref={pointsRef} />;
};

const FinalCanvas = () => {
  return (
    <Canvas
      className="fixed inset-0 z-0"
      camera={{ position: [0, 0, 6], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 0.02, 50]} />
      
      <ambientLight color="#1A1A1A" intensity={1} />
      <directionalLight position={[5, 10, 5]} color="#A8D036" intensity={1.5} castShadow />
      <pointLight position={[0, 3, 3]} color="#A8D036" intensity={1} decay={2} distance={15} />
      
      <FinalCan />
      <ParticleBurst />
    </Canvas>
  );
};

export const FinalCTA = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          onEnter: () => setShowContent(true),
          once: true,
        }
      });

      tl.fromTo('.final-title-line',
        { y: 100, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, stagger: 0.2, ease: 'power4.out' }
      )
      .fromTo('.final-subtext',
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        '-=0.5'
      )
      .fromTo('.final-cta',
        { y: 50, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 1, ease: 'elastic.out(1, 0.5)' },
        '-=0.3'
      )
      .fromTo('.footer-content',
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        '-=0.5'
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const scrollToTop = () => {
    gsap.to(window, { duration: 1.5, scrollTo: 0, ease: 'power3.inOut' });
  };

  return (
    <section 
      ref={sectionRef} 
      id="final" 
      className="relative min-h-screen w-full overflow-hidden bg-black"
    >
      <FinalCanvas />
      
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6">
        <div className="text-center mb-16" style={{ opacity: showContent ? 1 : 0, willChange: 'opacity' }}>
          <div className="final-title-line font-display font-bold text-6xl md:text-9xl text-white text-shadow-green leading-none mb-4">
            UNLEASH
          </div>
          <div className="final-title-line font-display font-bold text-6xl md:text-9xl text-white text-shadow-green leading-none">
            YOUR WORLD
          </div>
        </div>

        <p className="final-subtext body-large text-white/60 max-w-xl text-center mb-16" style={{ opacity: showContent ? 1 : 0, willChange: 'opacity' }}>
          THE BEAST IS WAITING.
        </p>

        <button
          onClick={scrollToTop}
          className="final-cta px-12 py-6 bg-[#A8D036] text-black font-bold label-text hover:bg-[#8FC02E] transition-colors magnetic-button relative overflow-hidden"
          style={{ opacity: showContent ? 1 : 0, willChange: 'opacity, transform' }}
        >
          ENTER AGAIN
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 hover:opacity-100 transition-opacity" />
        </button>
      </div>

      <footer className="footer-content absolute bottom-0 left-0 right-0 py-12 px-6 border-t border-white/10" style={{ opacity: showContent ? 1 : 0, willChange: 'opacity' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="font-display font-bold text-xl tracking-widest text-white">
            MONSTER <span className="text-[#A8D036]">//</span> EXPERIENCE
          </div>
          <div className="flex items-center gap-8 text-white/50 text-sm">
            <span>UNLEASH THE BEAST</span>
            <span className="w-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <span>2024 MONSTER ENERGY COMPANY</span>
            <span className="w-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
            <span>HACKATHON CONCEPT</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="text-white/50 hover:text-[#A8D036] transition-colors">PRIVACY</a>
            <a href="#" className="text-white/50 hover:text-[#A8D036] transition-colors">TERMS</a>
            <a href="#" className="text-white/50 hover:text-[#A8D036] transition-colors">CONTACT</a>
          </div>
        </div>
      </footer>
    </section>
  );
};