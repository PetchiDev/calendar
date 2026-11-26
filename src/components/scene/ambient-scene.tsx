import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { useMediaQuery } from '@/hooks/use-media-query';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { createGopuramGeometry } from './gopuram';

interface GopuramProps {
  position: [number, number, number];
  scale: number;
  tiers: number;
  factor: number;
}

const Gopuram = ({ position, scale, tiers, factor }: GopuramProps) => {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => createGopuramGeometry(tiers), [tiers]);
  useEffect(
    () => () => {
      geo.stone.dispose();
      geo.gold.dispose();
    },
    [geo],
  );
  useFrame(() => {
    if (!group.current) return;
    group.current.position.y = position[1] + Math.sin(window.scrollY * 0.00055) * factor;
  });
  return (
    <group ref={group} position={position} scale={scale}>
      <mesh geometry={geo.stone}>
        <meshStandardMaterial color="#6b2a1c" roughness={0.82} metalness={0.15} flatShading />
      </mesh>
      <mesh geometry={geo.gold}>
        <meshStandardMaterial color="#f2c55e" roughness={0.3} metalness={0.9} emissive="#6a4510" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
};

const createSparkTexture = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,240,190,1)');
  r.addColorStop(0.28, 'rgba(255,180,70,.75)');
  r.addColorStop(0.62, 'rgba(255,130,30,.16)');
  r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
};

const Diyas = ({ count }: { count: number }) => {
  const lamps = useRef<THREE.InstancedMesh>(null);
  const flames = useRef<THREE.Points>(null);
  const spark = useMemo(createSparkTexture, []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        return {
          x: side * (7 + Math.random() * 12),
          y: -8 + Math.random() * 16,
          z: -7 + Math.random() * 11,
          s: 0.34 + Math.random() * 0.34,
          p: Math.random() * Math.PI * 2,
        };
      }),
    [count],
  );
  const lampGeo = useMemo(() => {
    const points: [number, number][] = [
      [0.001, 0],
      [0.22, 0.02],
      [0.48, 0.14],
      [0.62, 0.3],
      [0.54, 0.3],
      [0.36, 0.2],
      [0.001, 0.16],
    ];
    return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 18);
  }, []);
  const flameGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return geo;
  }, [count]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);

  useEffect(
    () => () => {
      spark.dispose();
      lampGeo.dispose();
      flameGeo.dispose();
    },
    [flameGeo, lampGeo, spark],
  );

  useFrame(({ clock }) => {
    if (!lamps.current) return;
    const t = clock.elapsedTime;
    const position = flameGeo.attributes.position as THREE.BufferAttribute;
    const scroll = window.scrollY * 0.0014;
    seeds.forEach((d, i) => {
      const y = ((d.y + scroll * (0.6 + d.s) + 12) % 24) - 12 + Math.sin(t * 0.5 + d.p) * 0.35;
      v.set(d.x + Math.sin(t * 0.22 + d.p) * 0.4, y, d.z);
      e.set(Math.sin(t * 0.7 + d.p) * 0.1, 0, Math.cos(t * 0.5 + d.p) * 0.1);
      q.setFromEuler(e);
      s.setScalar(d.s);
      m.compose(v, q, s);
      lamps.current!.setMatrixAt(i, m);
      position.setXYZ(i, v.x, v.y + d.s * 0.56, v.z);
    });
    lamps.current.instanceMatrix.needsUpdate = true;
    position.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={lamps} args={[lampGeo, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#a8682a" metalness={0.55} roughness={0.5} emissive="#4a2408" emissiveIntensity={0.8} />
      </instancedMesh>
      <points ref={flames} geometry={flameGeo} frustumCulled={false}>
        <pointsMaterial map={spark} size={1.05} transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation color="#ffffff" />
      </points>
    </>
  );
};

const Dust = ({ count }: { count: number }) => {
  const points = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = -22 + Math.random() * 24;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);
  const spark = useMemo(createSparkTexture, []);
  useEffect(
    () => () => {
      geo.dispose();
      spark.dispose();
    },
    [geo, spark],
  );
  useFrame(({ clock }) => {
    if (!points.current) return;
    points.current.position.y = ((clock.elapsedTime * 0.14 + window.scrollY * 0.0009) % 8) - 4;
    points.current.rotation.y = Math.sin(clock.elapsedTime * 0.05) * 0.06;
  });
  return (
    <points ref={points} geometry={geo} frustumCulled={false}>
      <pointsMaterial map={spark} size={0.2} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation color="#ffd98a" />
    </points>
  );
};

const Parallax = () => {
  const { camera } = useThree();
  const target = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth - 0.5) * 1.5;
      target.current.y = -(e.clientY / window.innerHeight - 0.5) * 0.9;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
  useFrame((_, delta) => {
    const k = Math.min(1, delta * 2);
    camera.position.x += (target.current.x - camera.position.x) * k;
    camera.position.y += (target.current.y - camera.position.y) * k;
    camera.lookAt(0, 0, -6);
  });
  return null;
};

const AmbientScene = () => {
  const mobile = useMediaQuery('(max-width: 767px)');
  const reduced = useReducedMotion();
  const [hidden, setHidden] = useState(document.hidden);
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5));

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const running = !hidden;

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={reduced ? 'demand' : running ? 'always' : 'never'}
        gl={{ alpha: true, antialias: false, powerPreference: 'low-power', stencil: false }}
        camera={{ fov: 36, position: [0, 0, 22], near: 0.1, far: 90 }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <AdaptiveDpr />
        <fog attach="fog" args={['#2a0808', 22, 62]} />
        <ambientLight intensity={0.55} color="#ffc9a0" />
        <directionalLight position={[8, 6, 10]} intensity={1.7} color="#ffcf8a" />
        <directionalLight position={[-10, 2, 6]} intensity={0.6} color="#ff8a4a" />
        {!reduced ? <Parallax /> : null}
        {mobile ? (
          <Gopuram position={[0, -9.5, -12]} scale={1.8} tiers={6} factor={1.1} />
        ) : (
          <>
            <Gopuram position={[-17, -10, -8]} scale={1.75} tiers={7} factor={1.4} />
            <Gopuram position={[17.5, -10.5, -12]} scale={1.65} tiers={6} factor={0.9} />
            <Gopuram position={[0, -13, -30]} scale={2.6} tiers={7} factor={0.5} />
          </>
        )}
        <Diyas count={mobile ? 5 : 16} />
        <Dust count={mobile ? 120 : 400} />
      </Canvas>
    </div>
  );
};

export default AmbientScene;
