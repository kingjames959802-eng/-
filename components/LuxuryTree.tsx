import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Instance, Instances } from '@react-three/drei';

// --- Configuration ---
const TREE_HEIGHT = 10;
const MAX_RADIUS = 3.5;
const FOLIAGE_COUNT = 15000;
const CHAOS_RADIUS = 18;

// --- Shaders for Foliage ---
const foliageVertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0.0 = Chaos, 1.0 = Formed
  
  attribute vec3 aChaosPos;
  attribute vec3 aTargetPos;
  attribute float aRandom;
  
  varying vec3 vColor;
  varying float vAlpha;

  float easeOutCubic(float x) {
    return 1.0 - pow(1.0 - x, 3.0);
  }

  void main() {
    float t = easeOutCubic(uProgress);
    vec3 pos = mix(aChaosPos, aTargetPos, t);
    
    // Breathing effect when formed
    if (uProgress > 0.8) {
       float breathe = sin(uTime * 1.5 + pos.y * 0.5) * 0.05 * aRandom;
       pos.x += breathe;
       pos.z += breathe;
    }

    // Sparkle/Scale effect
    float scale = (1.0 + sin(uTime * 5.0 + aRandom * 10.0) * 0.2) * (0.5 + 0.5 * uProgress);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = (6.0 * aRandom + 2.0) * scale * (20.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
    
    vec3 deepEmerald = vec3(0.0, 0.22, 0.17); 
    vec3 brightEmerald = vec3(0.0, 0.4, 0.25);
    vec3 gold = vec3(1.0, 0.84, 0.0);
    
    vColor = mix(deepEmerald, brightEmerald, aRandom);
    if (aRandom > 0.95) {
        vColor = mix(vColor, gold, 0.8);
    }
    vAlpha = 0.8 + 0.2 * sin(uTime + aRandom * 10.0);
  }
`;

const foliageFragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  
  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    if (dist > 0.5) discard;
    float alpha = smoothstep(0.5, 0.3, dist) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

// --- Materials ---
const GOLD_MAT = new THREE.MeshStandardMaterial({
  color: "#FFD700", roughness: 0.1, metalness: 1.0, emissive: "#554400", emissiveIntensity: 0.2
});
const RED_MAT = new THREE.MeshStandardMaterial({
  color: "#8B0000", roughness: 0.3, metalness: 0.4
});
const GREEN_MAT = new THREE.MeshStandardMaterial({
  color: "#004d00", roughness: 0.3, metalness: 0.4
});
const BLUE_MAT = new THREE.MeshStandardMaterial({
  color: "#00008B", roughness: 0.3, metalness: 0.4
});
const POSTCARD_MAT = new THREE.MeshStandardMaterial({
  color: "#FFF8E7", roughness: 0.8, metalness: 0.0, emissive: "#FFD700", emissiveIntensity: 0.5
});
const GLOW_MAT = new THREE.MeshStandardMaterial({
  color: "#FFFFFF", emissive: "#FFFFFF", emissiveIntensity: 2.0, toneMapped: false
});
// Material for the light strip (high emissive intensity)
const STRIP_MAT = new THREE.MeshStandardMaterial({
  color: "#FFCC00", emissive: "#FFAA00", emissiveIntensity: 4.0, toneMapped: false
});

// --- Components ---

const FoliageSystem: React.FC<{ progress: React.MutableRefObject<number> }> = ({ progress }) => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  
  const { positions, chaosPositions, targetPositions, randoms } = useMemo(() => {
    const p = new Float32Array(FOLIAGE_COUNT * 3);
    const c = new Float32Array(FOLIAGE_COUNT * 3);
    const t = new Float32Array(FOLIAGE_COUNT * 3);
    const r = new Float32Array(FOLIAGE_COUNT);

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const h = Math.random() * TREE_HEIGHT;
      const radiusAtHeight = (1 - h / TREE_HEIGHT) * MAX_RADIUS;
      const angle = Math.random() * Math.PI * 2;
      const rDist = Math.sqrt(Math.random()) * radiusAtHeight;
      
      t[i * 3] = Math.cos(angle) * rDist;
      t[i * 3 + 1] = h;
      t[i * 3 + 2] = Math.sin(angle) * rDist;

      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const chaosR = CHAOS_RADIUS * Math.cbrt(Math.random());
      
      c[i * 3] = chaosR * Math.sin(phi) * Math.cos(theta);
      c[i * 3 + 1] = chaosR * Math.sin(phi) * Math.sin(theta) + TREE_HEIGHT/2;
      c[i * 3 + 2] = chaosR * Math.cos(phi);

      p[i * 3] = c[i * 3]; p[i * 3 + 1] = c[i * 3 + 1]; p[i * 3 + 2] = c[i * 3 + 2];
      r[i] = Math.random();
    }
    return { positions: p, chaosPositions: c, targetPositions: t, randoms: r };
  }, []);

  useFrame(({ clock }) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = clock.getElapsedTime();
      shaderRef.current.uniforms.uProgress.value = progress.current;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aChaosPos" count={chaosPositions.length / 3} array={chaosPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aTargetPos" count={targetPositions.length / 3} array={targetPositions} itemSize={3} />
        <bufferAttribute attach="attributes-aRandom" count={randoms.length} array={randoms} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={foliageVertexShader}
        fragmentShader={foliageFragmentShader}
        uniforms={{ uTime: { value: 0 }, uProgress: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

// --- Ornament Logic ---

type OrnamentData = {
  id: number;
  chaosPos: THREE.Vector3;
  targetPos: THREE.Vector3;
  targetRot: THREE.Euler; 
  scale: THREE.Vector3;
  weight: number; 
};

const OrnamentGroup: React.FC<{ 
  data: OrnamentData[]; 
  geometry: THREE.BufferGeometry; 
  material: THREE.Material; 
  progress: React.MutableRefObject<number>;
}> = ({ data, geometry, material, progress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObj = new THREE.Object3D();

  useFrame((state) => {
    if (!meshRef.current) return;
    const p = progress.current;
    const time = state.clock.getElapsedTime();

    data.forEach((item, i) => {
        let localT = THREE.MathUtils.smoothstep(p, 0.0 + (item.weight * 0.2), 1.0);
        
        const pos = new THREE.Vector3().lerpVectors(item.chaosPos, item.targetPos, localT);
        
        const chaosRotX = time + item.id;
        const chaosRotY = time * 0.5 + item.id;
        
        tempObj.rotation.x = THREE.MathUtils.lerp(chaosRotX, item.targetRot.x, localT);
        tempObj.rotation.y = THREE.MathUtils.lerp(chaosRotY, item.targetRot.y, localT);
        tempObj.rotation.z = THREE.MathUtils.lerp(chaosRotX * 0.2, item.targetRot.z, localT);
        
        tempObj.position.copy(pos);
        const s = Math.min(localT * 1.5, 1); 
        tempObj.scale.copy(item.scale).multiplyScalar(0.5 + 0.5 * s);
        
        tempObj.updateMatrix();
        meshRef.current!.setMatrixAt(i, tempObj.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, material, data.length]} castShadow receiveShadow />
  );
};

const FivePointedStar: React.FC<{ isFormed: boolean }> = ({ isFormed }) => {
  const ref = useRef<THREE.Group>(null);
  
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const pts = 5;
    const outer = 1;
    const inner = 0.4;
    for (let i = 0; i < pts * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i / (pts * 2)) * Math.PI * 2 + Math.PI / 2;
        if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return s;
  }, []);

  const geom = useMemo(() => new THREE.ExtrudeGeometry(shape, {
      depth: 0.3, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 3
  }), [shape]);

  useFrame((state) => {
    if (ref.current) {
      const targetScale = isFormed ? 1 : 0;
      ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.05);
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.5;
    }
  });

  return (
    <group position={[0, TREE_HEIGHT + 0.5, 0]} ref={ref}>
       <mesh geometry={geom} material={GOLD_MAT} castShadow>
          <meshStandardMaterial 
            color="#FFD700" 
            emissive="#FFD700" 
            emissiveIntensity={1}
            roughness={0.1}
            metalness={1}
          />
       </mesh>
       <pointLight intensity={5} color="#ffd700" distance={5} />
    </group>
  );
};

const LuxuryTree: React.FC<{ isFormed: boolean }> = ({ isFormed }) => {
  const progress = useRef(0);
  
  useFrame((_, delta) => {
    const target = isFormed ? 1 : 0;
    progress.current = THREE.MathUtils.lerp(progress.current, target, delta * 1.5);
  });

  const { goldBaubles, redGifts, greenGifts, blueGifts, postcards, lights, lightStrip } = useMemo(() => {
    const createData = (count: number, type: 'ball' | 'box' | 'light' | 'card' | 'strip'): OrnamentData[] => {
      // Helper for chaos positions
      const getChaosPos = () => {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        const chaosR = CHAOS_RADIUS * (0.5 + Math.random() * 0.5);
        return new THREE.Vector3(
          chaosR * Math.sin(phi) * Math.cos(theta),
          chaosR * Math.sin(phi) * Math.sin(theta) + 5,
          chaosR * Math.cos(phi)
        );
      };

      // Strip Logic
      if (type === 'strip') {
          return Array.from({ length: count }).map((_, i) => {
             const t = i / count; 
             // Start from bottom (0) to top (1)
             const h = t * (TREE_HEIGHT - 0.5); 
             const r = (1 - h / TREE_HEIGHT) * MAX_RADIUS * 1.15; // Slightly outside
             const windings = 8; // How many times it wraps
             const angle = t * Math.PI * 2 * windings;
             
             const x = Math.cos(angle) * r;
             const z = Math.sin(angle) * r;
             const y = h + 0.5; // Lift up slightly

             const targetPos = new THREE.Vector3(x, y, z);
             
             // Calculate rotation to align with spiral path
             const nextT = (i + 1) / count;
             const nextH = nextT * (TREE_HEIGHT - 0.5);
             const nextR = (1 - nextH / TREE_HEIGHT) * MAX_RADIUS * 1.15;
             const nextAngle = nextT * Math.PI * 2 * windings;
             const nextPos = new THREE.Vector3(Math.cos(nextAngle) * nextR, nextH + 0.5, Math.sin(nextAngle) * nextR);
             
             const dummy = new THREE.Object3D();
             dummy.position.copy(targetPos);
             dummy.lookAt(nextPos);
             
             return {
                 id: i + 10000,
                 targetPos,
                 chaosPos: getChaosPos(),
                 targetRot: dummy.rotation.clone(),
                 weight: 0.2, // Assembles fast
                 scale: new THREE.Vector3(0.12, 0.12, 0.4) // Elongated segments
             };
          });
      }

      // Standard Ornaments
      return Array.from({ length: count }).map((_, i) => {
        const h = Math.random() * (TREE_HEIGHT - 1) + 0.5;
        const depthOffset = type === 'light' ? 0.6 : (type === 'ball' ? 0.8 : 0.9);
        const radiusAtHeight = (1 - h / TREE_HEIGHT) * MAX_RADIUS * depthOffset; 
        const angle = Math.random() * Math.PI * 2;
        
        const tx = Math.cos(angle) * radiusAtHeight;
        const ty = h;
        const tz = Math.sin(angle) * radiusAtHeight;

        const targetRot = new THREE.Euler(
            Math.random() * 0.5, 
            angle + Math.PI / 2, 
            Math.random() * 0.5
        );
        if (type === 'box' || type === 'card') {
            targetRot.x = Math.random() * Math.PI * 2;
            targetRot.z = Math.random() * Math.PI * 2;
        }

        let weight = 0.5;
        let s = 1.0;
        let scaleVec = new THREE.Vector3(s, s, s);

        if (type === 'box') { 
            weight = 0.8; 
            s = 0.3 + Math.random() * 0.3;
            scaleVec.set(s, s, s);
        }
        else if (type === 'card') {
            weight = 0.6;
            scaleVec.set(0.6, 0.4, 0.05);
        }
        else if (type === 'light') { 
            weight = 0.1; 
            s = 0.08; 
            scaleVec.set(s, s, s);
        }
        else if (type === 'ball') {
            s = 0.2 + Math.random() * 0.15;
            scaleVec.set(s, s, s);
        }

        return {
          id: i,
          targetPos: new THREE.Vector3(tx, ty, tz),
          chaosPos: getChaosPos(),
          targetRot,
          weight,
          scale: scaleVec
        };
      });
    };

    return {
      goldBaubles: createData(400, 'ball'),      // Reduced to 400
      redGifts: createData(150, 'box'),          // Reduced to 150
      greenGifts: createData(150, 'box'),        // Added 150
      blueGifts: createData(150, 'box'),         // Added 150
      postcards: createData(200, 'card'),        // Increased to 200
      lights: createData(600, 'light'),          // Increased to 600
      lightStrip: createData(500, 'strip')       // Added Light Strip (500 segments)
    };
  }, []);

  return (
    <group>
      <FoliageSystem progress={progress} />

      <OrnamentGroup 
        data={goldBaubles} 
        geometry={new THREE.SphereGeometry(1, 16, 16)} 
        material={GOLD_MAT} 
        progress={progress} 
      />
      
      {/* Gift Boxes */}
      <OrnamentGroup 
        data={redGifts} 
        geometry={new THREE.BoxGeometry(1, 1, 1)} 
        material={RED_MAT} 
        progress={progress} 
      />
      <OrnamentGroup 
        data={greenGifts} 
        geometry={new THREE.BoxGeometry(1, 1, 1)} 
        material={GREEN_MAT} 
        progress={progress} 
      />
      <OrnamentGroup 
        data={blueGifts} 
        geometry={new THREE.BoxGeometry(1, 1, 1)} 
        material={BLUE_MAT} 
        progress={progress} 
      />
      
      {/* Glowing Postcards */}
      <OrnamentGroup 
        data={postcards} 
        geometry={new THREE.BoxGeometry(1, 1, 1)} 
        material={POSTCARD_MAT} 
        progress={progress} 
      />

      {/* Point Lights */}
      <OrnamentGroup 
        data={lights} 
        geometry={new THREE.IcosahedronGeometry(1, 0)} 
        material={GLOW_MAT} 
        progress={progress} 
      />

      {/* Light Strip (Spiral) */}
      <OrnamentGroup 
        data={lightStrip} 
        geometry={new THREE.BoxGeometry(1, 1, 1)} 
        material={STRIP_MAT} 
        progress={progress} 
      />
      
      {/* 5-Pointed Star Topper */}
      <FivePointedStar isFormed={isFormed} />
    </group>
  );
};

export default LuxuryTree;