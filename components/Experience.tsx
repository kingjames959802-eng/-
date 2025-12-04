import React from 'react';
import { OrbitControls, Environment, PerspectiveCamera, ContactShadows } from '@react-three/drei';
import LuxuryTree from './LuxuryTree';
import PostProcessingEffects from './PostProcessingEffects';

interface ExperienceProps {
  isFormed: boolean;
}

const Experience: React.FC<ExperienceProps> = ({ isFormed }) => {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 15]} />
      <OrbitControls 
        enablePan={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.6}
        minDistance={8}
        maxDistance={20}
        autoRotate={isFormed} // Only rotate when formed
        autoRotateSpeed={0.5}
      />

      {/* Lighting - High Contrast & Warmth */}
      <ambientLight intensity={0.1} color="#004225" />
      <spotLight 
        position={[10, 20, 10]} 
        angle={0.25} 
        penumbra={1} 
        intensity={300} 
        castShadow 
        color="#fff5cc"
        shadow-bias={-0.0001}
      />
      <pointLight position={[-10, 5, -10]} intensity={80} color="#d4af37" />
      <pointLight position={[5, -5, 5]} intensity={40} color="#ffaa00" />
      
      {/* Rim light for that 'gold' edge */}
      <spotLight position={[0, 10, -10]} intensity={100} color="#00ffcc" angle={0.5} />

      {/* Environment for reflections */}
      <Environment preset="city" background={false} />

      <group position={[0, -4, 0]}>
        {/* The Intelligent Tree System */}
        <LuxuryTree isFormed={isFormed} />

        {/* Floor Reflections */}
        <ContactShadows 
          resolution={1024} 
          scale={50} 
          blur={2.5} 
          opacity={0.5} 
          far={10} 
          color="#000000" 
        />
      </group>

      <PostProcessingEffects />
    </>
  );
};

export default Experience;