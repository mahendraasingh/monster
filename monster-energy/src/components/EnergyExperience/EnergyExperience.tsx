'use client';

import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface EnergySystemProps {
  accentColor?: string;
  intensity?: number;
  particleCount?: number;
}

export const EnergyField = ({ accentColor = '#A8D036', intensity = 1, particleCount = 300 }: EnergySystemProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const { scene } = useThree();
  const [scrollVelocity, setScrollVelocity] = useState(0);
  let lastScrollY = 0;

  useEffect(() => {
    if (!pointsRef.current) return;

    const count = Math.floor(particleCount * intensity);
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const velocities = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);

    const color = new THREE.Color(accentColor);

    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = (Math.random() - 0.5) * 30;
      const z = radius * Math.sin(phi) * Math.sin(theta);
      
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      
      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;
      
      sizes[i] = 0.01 + Math.random() * 0.03;
      alphas[i] = 0.1 + Math.random() * 0.5;
      
      velocities[i * 3] = (Math.random() - 0.5) * 0.001;
      velocities[i * 3 + 1] = Math.random() * 0.002;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.001;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('alpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('basePosition', new THREE.BufferAttribute(basePositions, 3));

    const material = new THREE.PointsMaterial({
      color: color,
      size: 0.02,
      transparent: true,
      opacity: 0.6,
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
  }, [accentColor, intensity, particleCount, scene]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const velocity = Math.abs(currentScrollY - lastScrollY);
      lastScrollY = currentScrollY;
      setScrollVelocity(Math.min(velocity / 10, 5));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const velocities = pointsRef.current.geometry.attributes.velocity.array as Float32Array;
    const alphas = pointsRef.current.geometry.attributes.alpha.array as Float32Array;
    const basePositions = pointsRef.current.geometry.attributes.basePosition.array as Float32Array;
    const count = Math.floor(particleCount * intensity);
    
    const time = state.clock.getElapsedTime();
    const speedMultiplier = 1 + scrollVelocity * 0.5;
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] += velocities[i * 3] * speedMultiplier;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * speedMultiplier;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * speedMultiplier;
      
      const noise = Math.sin(time * 0.5 + i * 0.1) * 0.1;
      positions[i * 3] += noise * Math.cos(i);
      positions[i * 3 + 2] += noise * Math.sin(i);
      
      if (positions[i * 3 + 1] > 15) {
        positions[i * 3] = basePositions[i * 3] + (Math.random() - 0.5) * 5;
        positions[i * 3 + 1] = -15;
        positions[i * 3 + 2] = basePositions[i * 3 + 2] + (Math.random() - 0.5) * 5;
      }
      
      alphas[i] = 0.1 + Math.sin(time * 0.8 + i * 0.05) * 0.3 * intensity;
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.alpha.needsUpdate = true;
    pointsRef.current.rotation.y += 0.0001 * intensity;
  });

  return <points ref={pointsRef} />;
};

export const EnergySystemCanvas = ({ 
  accentColor = '#A8D036', 
  intensity = 1,
  particleCount = 300 
}: EnergySystemProps) => {
  return (
    <Canvas
      className="fixed inset-0 -z-10 pointer-events-none"
      camera={{ position: [0, 0, 15], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#000000', 0]} />
      <EnergyField accentColor={accentColor} intensity={intensity} particleCount={particleCount} />
    </Canvas>
  );
};

export const GlobalEnergySystem = ({ 
  activeColor = '#A8D036',
  scrollProgress = 0 
}: { 
  activeColor?: string;
  scrollProgress?: number;
}) => {
  const [currentColor, setCurrentColor] = useState(activeColor);

  useEffect(() => {
    gsap.to({ r: 0, g: 0, b: 0 }, {
      r: parseInt(activeColor.slice(1, 3), 16) / 255,
      g: parseInt(activeColor.slice(3, 5), 16) / 255,
      b: parseInt(activeColor.slice(5, 7), 16) / 255,
      duration: 1,
      ease: 'power2.out',
      onUpdate: function() {
        const { r, g, b } = this.targets()[0];
        setCurrentColor(`rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`);
      }
    });
  }, [activeColor]);

  return (
    <EnergySystemCanvas 
      accentColor={currentColor} 
      intensity={0.5 + scrollProgress * 0.5}
      particleCount={200}
    />
  );
};

export const MouseDistortionField = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <Canvas
      className="fixed inset-0 -z-10 pointer-events-none"
      camera={{ position: [0, 0, 5], fov: 75 }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#000000', 0]} />
      <DistortionPlane mousePos={mousePos} />
    </Canvas>
  );
};

const DistortionPlane = ({ mousePos }: { mousePos: { x: number; y: number } }) => {
  const planeRef = useRef<THREE.Mesh>(null);
  const { scene } = useThree();

  useEffect(() => {
    if (!planeRef.current) return;

    const geometry = new THREE.PlaneGeometry(100, 100, 64, 64);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uColor: { value: new THREE.Color('#A8D036') },
        uIntensity: { value: 0.02 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uIntensity;
        
        void main() {
          vUv = uv;
          vPosition = position;
          
          float dist = distance(uv, vec2(0.5 + uMouse.x * 0.5, 0.5 + uMouse.y * 0.5));
          float wave = sin(dist * 20.0 - uTime * 3.0) * uIntensity * (1.0 - dist);
          
          vec3 pos = position;
          pos.z += wave;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        uniform vec3 uColor;
        uniform float uTime;
        
        void main() {
          float dist = length(vUv - 0.5);
          float alpha = smoothstep(0.5, 0.0, dist) * 0.1;
          
          vec3 color = uColor * (1.0 + sin(vPosition.z * 10.0 + uTime) * 0.1);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    planeRef.current.geometry = geometry;
    planeRef.current.material = material;
    planeRef.current.rotation.x = -Math.PI / 2;
    planeRef.current.position.y = -5;
    scene.add(planeRef.current);

    return () => {
      scene.remove(planeRef.current!);
      geometry.dispose();
      material.dispose();
    };
  }, [scene]);

  useFrame((state) => {
    if (!planeRef.current) return;
    const material = planeRef.current.material as THREE.ShaderMaterial;
    material.uniforms.uTime.value = state.clock.getElapsedTime();
    material.uniforms.uMouse.value.set(mousePos.x, mousePos.y);
  });

  return <mesh ref={planeRef} />;
};