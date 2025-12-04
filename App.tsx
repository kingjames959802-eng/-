import React, { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import Experience from './components/Experience';
import Overlay from './components/Overlay';

const App: React.FC = () => {
  const [isFormed, setIsFormed] = useState(false);

  return (
    <div className="relative w-full h-full bg-gradient-to-b from-gray-900 to-[#001a14]">
      <Canvas
        shadows
        camera={{ position: [0, 2, 14], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: false, toneMappingExposure: 1.2 }}
      >
        <Suspense fallback={null}>
          <Experience isFormed={isFormed} />
        </Suspense>
      </Canvas>
      <Loader 
        containerStyles={{ background: '#001a14' }}
        innerStyles={{ background: '#d4af37', width: '200px', height: '4px' }}
        barStyles={{ background: '#fff', height: '4px' }}
        dataStyles={{ color: '#d4af37', fontFamily: 'Cinzel', fontSize: '1.2rem' }}
      />
      <Overlay isFormed={isFormed} toggleFormed={() => setIsFormed(!isFormed)} />
    </div>
  );
};

export default App;