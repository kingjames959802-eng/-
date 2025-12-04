import React from 'react';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

const PostProcessingEffects: React.FC = () => {
  return (
    <EffectComposer disableNormalPass>
      {/* Cinematic Bloom - "Golden Glow" */}
      <Bloom 
        luminanceThreshold={0.8} // Requested threshold
        intensity={1.2}          // Requested intensity
        mipmapBlur 
        radius={0.7}
      />
      
      {/* Additional subtle bloom for softer fill */}
      <Bloom 
        luminanceThreshold={0.5} 
        intensity={0.4} 
        mipmapBlur 
        radius={0.3}
      />
      
      {/* Vignette for dramatic focus */}
      <Vignette 
        eskil={false} 
        offset={0.1} 
        darkness={1.1} 
      />
      
      {/* Subtle Noise for film grain texture */}
      <Noise 
        opacity={0.02} 
        blendFunction={BlendFunction.OVERLAY}
      />
    </EffectComposer>
  );
};

export default PostProcessingEffects;