'use client';

import { useRef, useEffect, useState } from 'react';
import { useFrame, useThree, Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { primitive } from '@react-three/fiber';
import { gsap } from 'gsap';
import * as THREE from 'three';
import { products, Product } from '@/data/products';

interface ProductCanProps {
  product: Product;
  isActive?: boolean;
  onSelect?: () => void;
  index?: number;
}

export const ProductCan = ({ product, isActive = false, onSelect, index = 0 }: ProductCanProps) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const { camera, mouse, raycaster } = useThree();
  const [isHovered, setIsHovered] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useFrame((state) => {
    if (!groupRef.current || !isLoaded) return;

    const time = state.clock.getElapsedTime();
    
    if (isActive) {
      groupRef.current.rotation.y += 0.003;
      groupRef.current.position.y = Math.sin(time * 1.5) * 0.1;
    } else {
      groupRef.current.rotation.y = Math.sin(time * 0.2 + index) * 0.15;
      groupRef.current.position.y = Math.sin(time * 0.5 + index) * 0.05;
    }

    if (bodyRef.current) {
      const targetColor = new THREE.Color(product.accentColor);
      const currentColor = bodyRef.current.material.color;
      currentColor.lerp(targetColor, 0.05);
    }
  });

  useEffect(() => {
    if (groupRef.current) {
      setIsLoaded(true);
      
      gsap.from(groupRef.current.position, {
        z: isActive ? 0 : 3,
        opacity: 0,
        duration: 1,
        delay: index * 0.1,
        ease: 'power3.out',
      });

      gsap.from(groupRef.current.scale, {
        x: 0.1,
        y: 0.1,
        z: 0.1,
        duration: 1.5,
        delay: index * 0.1,
        ease: 'elastic.out(1, 0.5)',
      });
    }
  }, [isActive, index]);

  useEffect(() => {
    if (!groupRef.current || !camera) return;

    const checkIntersection = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(groupRef.current!, true);
      setIsHovered(intersects.length > 0);
    };

    window.addEventListener('mousemove', checkIntersection);
    return () => window.removeEventListener('mousemove', checkIntersection);
  }, [camera, mouse, raycaster]);

  const handleClick = () => {
    if (onSelect) {
      gsap.to(groupRef.current!.scale, {
        x: 1.2, y: 1.2, z: 1.2,
        duration: 0.15,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out',
        onComplete: onSelect,
      });
    }
  };

  const createCan = () => {
    const group = new THREE.Group();
    
    const bodyGeometry = new THREE.CylinderGeometry(0.45, 0.45, 2, 64, 1, true);
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(product.accentColor).multiplyScalar(0.4),
      metalness: 0.85,
      roughness: 0.2,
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

    const topGeometry = new THREE.CylinderGeometry(0.45, 0.45, 0.12, 64);
    const topMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xE0E0E0,
      metalness: 1,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0,
      envMapIntensity: 2,
    });
    const top = new THREE.Mesh(topGeometry, topMaterial);
    top.position.y = 1.06;
    top.castShadow = true;
    group.add(top);

    const tabGeometry = new THREE.BoxGeometry(0.22, 0.025, 0.1);
    const tabMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xB0B0B0,
      metalness: 1,
      roughness: 0.1,
    });
    const tab = new THREE.Mesh(tabGeometry, tabMaterial);
    tab.position.set(0.32, 1.15, 0);
    tab.rotation.z = -0.3;
    tab.castShadow = true;
    group.add(tab);

    const rimGeometry = new THREE.TorusGeometry(0.45, 0.015, 16, 64);
    const rimMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xFFFFFF,
      metalness: 1,
      roughness: 0.05,
    });
    const rimTop = new THREE.Mesh(rimGeometry, rimMaterial);
    rimTop.position.y = 1.0;
    rimTop.rotation.x = Math.PI / 2;
    group.add(rimTop);

    return group;
  };

  const canGroup = createCan();

  return (
    <group
      ref={groupRef}
      onPointerOver={() => setIsHovered(true)}
      onPointerOut={() => setIsHovered(false)}
      onClick={handleClick}
      style={{ cursor: onSelect ? 'pointer' : 'default' }}
    >
      {canGroup.children.map((child, i) => (
        <primitive key={i} object={child} />
      ))}
      {isHovered && onSelect && (
        <Html
          transform
          position={[0, -1.8, 0]}
          style={{
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }}
        >
          <div className="text-center">
            <span className="label-text text-[#A8D036]">EXPLORE</span>
          </div>
        </Html>
      )}
    </group>
  );
};

interface ProductUniverseCanvasProps {
  products: Product[];
  activeProductId: string | null;
  onProductSelect: (product: Product) => void;
}

export const ProductUniverseCanvas = ({ products, activeProductId, onProductSelect }: ProductUniverseCanvasProps) => {
  const { scene, camera } = useThree();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const ambientLight = new THREE.AmbientLight(0x1A1A1A, 1);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xFFFFFF, 1.5);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);

    const pointLight1 = new THREE.PointLight(0xA8D036, 1, 15, 2);
    pointLight1.position.set(0, 3, 3);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xFFFFFF, 0.5, 20, 2);
    pointLight2.position.set(-5, -2, -5);
    scene.add(pointLight2);

    return () => {
      scene.remove(ambientLight, dirLight, pointLight1, pointLight2);
    };
  }, [scene]);

  useFrame(() => {
    if (!camera) return;
    camera.position.z = 8;
    camera.position.y = 0;
    camera.lookAt(0, 0, 0);
  });

  const activeProduct = products.find(p => p.id === activeProductId);
  const envColor = activeProduct?.environment.fogColor || '#000000';
  const fogDensity = activeProduct?.environment.fogDensity || 0.015;

  return (
    <Canvas
      className="fixed inset-0 z-0"
      camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'none' }}
    >
      <color attach="background" args={[envColor]} />
      <fog attach="fog" args={[envColor, fogDensity, 100]} />
      
      <ambientLight color="#1A1A1A" intensity={1} />
      <directionalLight 
        position={[5, 10, 5]} 
        color={activeProduct?.environment.directionalLight || '#FFFFFF'} 
        intensity={1.5}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <pointLight position={[0, 3, 3]} color={activeProduct?.accentColor || '#A8D036'} intensity={1} decay={2} distance={15} />
      <pointLight position={[-5, -2, -5]} color="#FFFFFF" intensity={0.3} decay={2} distance={20} />
      
      {products.map((product, index) => (
        <ProductCan
          key={product.id}
          product={product}
          isActive={product.id === activeProductId}
          onSelect={() => onProductSelect(product)}
          index={index}
        />
      ))}
    </Canvas>
  );
};