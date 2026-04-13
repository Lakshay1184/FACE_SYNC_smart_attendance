import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, MeshWobbleMaterial, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const EnergyCore = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z += 0.01;
      const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      meshRef.current.scale.set(s, s, s);
    }
  });

  return (
    <Sphere ref={meshRef} args={[1.2, 32, 32]}>
      <MeshDistortMaterial
        color="#00d2ff"
        speed={2}
        distort={0.4}
        radius={1}
        emissive="#00d2ff"
        emissiveIntensity={2}
        transparent
        opacity={0.8}
      />
    </Sphere>
  );
};

const OuterShell = ({ color, radius, speed, opacity }: { color: string, radius: number, speed: number, opacity: number }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((_state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005 * speed;
      meshRef.current.rotation.x += 0.003 * speed;
    }
  });

  return (
    <Sphere ref={meshRef} args={[radius, 64, 64]}>
      <meshStandardMaterial
        color={color}
        wireframe
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </Sphere>
  );
};

const AgenticParticles = () => {
    const count = 2000;
    const positions = useMemo(() => {
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const r = 3 + Math.random() * 2;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            pos[i * 3 + 2] = r * Math.cos(phi);
        }
        return pos;
    }, [count]);

    const pointsRef = useRef<THREE.Points>(null);
    useFrame((_state) => {
        if (pointsRef.current) {
            pointsRef.current.rotation.y += 0.001;
        }
    });

    return (
        <Points ref={pointsRef} positions={positions} stride={3}>
            <PointMaterial
                transparent
                color="#00d2ff"
                size={0.02}
                sizeAttenuation={true}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </Points>
    );
};

const EnergyArcs = () => {
    const groupRef = useRef<THREE.Group>(null);
    useFrame((_state) => {
        if (groupRef.current) {
            groupRef.current.rotation.z += 0.002;
            groupRef.current.rotation.y -= 0.001;
        }
    });

    return (
        <group ref={groupRef}>
            {[...Array(6)].map((_, i) => (
                <Float key={i} speed={2} rotationIntensity={2} floatIntensity={2}>
                    <Sphere args={[2.5, 16, 16]} position={[Math.sin(i) * 2, Math.cos(i) * 2, 0]}>
                        <MeshWobbleMaterial 
                            color={i % 2 === 0 ? "#00d2ff" : "#ffb800"} 
                            factor={0.6} 
                            speed={1} 
                            wireframe
                            transparent
                            opacity={0.1}
                            blending={THREE.AdditiveBlending}
                        />
                    </Sphere>
                </Float>
            ))}
        </group>
    );
};

export const BackgroundSphere: React.FC = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-2] bg-black">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,210,255,0.05)_0%,transparent_70%)]" />
      
      {/* Ambient floating blobs for depth */}
      <div className="absolute top-[10%] left-[15%] w-[40vw] h-[40vw] bg-[#00d2ff]/10 rounded-full blur-[120px] mix-blend-screen animate-pulse" />
      <div className="absolute bottom-[10%] right-[15%] w-[45vw] h-[45vw] bg-[#ffb800]/5 rounded-full blur-[150px] mix-blend-screen" />

      <div className="absolute inset-0 opacity-90 transition-opacity duration-1000">
        <Canvas camera={{ position: [0, 0, 8], fov: 40 }}>
          <color attach="background" args={['#000000']} />
          <ambientLight intensity={0.2} />
          <pointLight position={[10, 10, 10]} intensity={2} color="#00d2ff" />
          <pointLight position={[-10, -10, -10]} intensity={1} color="#ffb800" />
          
          <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
            <EnergyCore />
            <OuterShell color="#00d2ff" radius={2.6} speed={1} opacity={0.15} />
            <OuterShell color="#ffb800" radius={2.8} speed={-0.8} opacity={0.1} />
            <AgenticParticles />
            <EnergyArcs />
          </Float>
        </Canvas>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(0,0,0,0.9)_100%)]" />
    </div>
  );
};
