import React, { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import background2 from "../assets/background2.png";

/* ─────────────────────────────────────────────────────────────
   ParticleGalaxy
   600 particles arranged in a spiral galaxy shape that slowly
   rotates and pulses, mimicking the swirl in the background.
───────────────────────────────────────────────────────────── */
function ParticleGalaxy() {
  const mesh = useRef();
  const count = 600;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 8;
      const radius = (i / count) * 14 + 0.5;
      const spread = (Math.random() - 0.5) * 2.5;

      pos[i * 3 + 0] = Math.cos(angle) * radius + spread;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = Math.sin(angle) * radius + spread;

      // Purple → blue → cyan gradient matching the image
      const t = i / count;
      if (t < 0.33) color.setHSL(0.78, 1.0, 0.65);       // purple
      else if (t < 0.66) color.setHSL(0.62, 1.0, 0.6);   // blue
      else color.setHSL(0.55, 1.0, 0.75);                 // cyan

      col[i * 3 + 0] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.y = state.clock.elapsedTime * 0.04;
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.015) * 0.15;
    }
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" array={colors} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} vertexColors transparent opacity={0.85} sizeAttenuation />
    </points>
  );
}

/* ─────────────────────────────────────────────────────────────
   ShootingStar
   A single fast-moving streak that loops across the scene.
───────────────────────────────────────────────────────────── */
function ShootingStar({ startPos, speed = 0.6, color = "#ffffff" }) {
  const ref = useRef();
  const progress = useRef(Math.random());

  useFrame((_, delta) => {
    if (!ref.current) return;
    progress.current = (progress.current + delta * speed) % 1;
    const t = progress.current;
    ref.current.position.x = startPos[0] - t * 18;
    ref.current.position.y = startPos[1] - t * 6;
    ref.current.position.z = startPos[2];
    ref.current.material.opacity = t < 0.15 ? t / 0.15 : t > 0.8 ? (1 - t) / 0.2 : 1;
  });

  return (
    <mesh ref={ref} position={startPos}>
      <sphereGeometry args={[0.04, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={1} />
    </mesh>
  );
}

/* ─────────────────────────────────────────────────────────────
   AnimatedOrb
   A glowing distorted sphere (planet/nebula effect).
───────────────────────────────────────────────────────────── */
function AnimatedOrb({ position, color, speed = 1, distort = 0.4, scale = 1 }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.18 * speed;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.28 * speed;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.05}
          metalness={0.7}
          distort={distort}
          speed={2.5}
          transparent
          opacity={0.82}
        />
      </mesh>
    </Float>
  );
}

/* ─────────────────────────────────────────────────────────────
   TorusRing
   Spinning luminous orbital ring around an orb.
───────────────────────────────────────────────────────────── */
function TorusRing({ position, color, tiltX = 0.6, tiltZ = 0 }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.22;
      meshRef.current.rotation.z = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <Float speed={1.2} floatIntensity={0.4}>
      <mesh ref={meshRef} position={position} rotation={[tiltX, 0, tiltZ]}>
        <torusGeometry args={[1.55, 0.035, 16, 120]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.2}
          transparent
          opacity={0.7}
        />
      </mesh>
    </Float>
  );
}

/* ─────────────────────────────────────────────────────────────
   FloatingBalloon
   A small sphere that slowly floats upward like the hot-air
   balloons in the background image.
───────────────────────────────────────────────────────────── */
function FloatingBalloon({ position, color }) {
  const ref = useRef();
  const offset = useRef(Math.random() * Math.PI * 2);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime + offset.current;
    ref.current.position.y = position[1] + Math.sin(t * 0.4) * 0.8;
    ref.current.position.x = position[0] + Math.sin(t * 0.2) * 0.3;
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.18, 16, 16]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.9}
        transparent
        opacity={0.75}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────────────────────────
   CameraRig
   Smooth mouse-parallax that makes the scene feel 3-dimensional.
───────────────────────────────────────────────────────────── */
function CameraRig() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    const handleMove = (e) => {
      mouse.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: -(e.clientY / window.innerHeight - 0.5) * 2,
      };
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  useFrame(() => {
    camera.position.x += (mouse.current.x * 1.8 - camera.position.x) * 0.025;
    camera.position.y += (mouse.current.y * 1.2 - camera.position.y) * 0.025;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ─────────────────────────────────────────────────────────────
   Scene3D — main exported component
   Renders the background2.png image as a fixed CSS layer, then
   places a transparent WebGL canvas with 3-D animations on top.
   z-index layering:
     0  → background2.png  (CSS fixed background)
     1  → Three.js Canvas  (transparent, pointer-events none)
     10+ → all page UI
───────────────────────────────────────────────────────────── */
function Scene3D() {
  return (
    <>
      {/* ── CSS background image layer ── */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          backgroundImage: `url(${background2})`,
          backgroundSize: "cover",
          backgroundPosition: "center center",
          backgroundRepeat: "no-repeat",
          pointerEvents: "none",
          // Dark overlay so UI stays readable
          filter: "brightness(0.35) saturate(1.5) contrast(1.1)",
        }}
      />

      {/* ── Gradient darkening vignette ── */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1,
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(5,8,22,0.0) 0%, rgba(5,8,22,0.55) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ── Three.js canvas with 3D animations ── */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 2,
          pointerEvents: "none",
        }}
      >
        <Canvas
          camera={{ position: [0, 0, 10], fov: 55 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: "transparent" }}
          dpr={[1, 1.5]}
        >
          <Suspense fallback={null}>
            {/* Lighting */}
            <ambientLight intensity={0.15} />
            <directionalLight position={[5, 8, 5]} intensity={0.6} color="#9b6fff" />
            <pointLight position={[-6, -4, -3]} intensity={1.0} color="#5f9cff" />
            <pointLight position={[6, 6, 2]} intensity={0.7} color="#8ee4ff" />
            <pointLight position={[0, -8, 0]} intensity={0.4} color="#c060ff" />

            {/* Camera parallax */}
            <CameraRig />

            {/* Background star field */}
            <Stars radius={90} depth={60} count={4000} factor={3.5} saturation={0.6} fade speed={0.3} />

            {/* Spiral galaxy particle system (mirrors the image) */}
            <ParticleGalaxy />

            {/* Large glowing planet — left (like the big moon in the image) */}
            <AnimatedOrb position={[-5, 3.5, -5]} color="#5030b0" speed={0.6} distort={0.3} scale={2.6} />
            <TorusRing position={[-5, 3.5, -5]} color="#7b57ff" tiltX={0.5} tiltZ={0.3} />

            {/* Saturn-like planet — right top */}
            <AnimatedOrb position={[5.5, 3, -6]} color="#2a4080" speed={0.9} distort={0.25} scale={1.6} />
            <TorusRing position={[5.5, 3, -6]} color="#5f9cff" tiltX={1.1} tiltZ={0.5} />

            {/* Small accent orb — top center (star/comet area) */}
            <AnimatedOrb position={[1.5, 5, -8]} color="#8ee4ff" speed={0.5} distort={0.5} scale={0.8} />

            {/* Floating balloons (5 balloons mirroring the image) */}
            <FloatingBalloon position={[-3.5, 1.5, -2]} color="#c060ff" />
            <FloatingBalloon position={[-2.5, 0.5, -3]} color="#8b5cf6" />
            <FloatingBalloon position={[-4.5, 2.5, -4]} color="#60a5fa" />
            <FloatingBalloon position={[-1.8, 3.5, -3]} color="#a78bfa" />
            <FloatingBalloon position={[-3.0, -0.5, -2]} color="#e879f9" />

            {/* Shooting stars */}
            <ShootingStar startPos={[8, 5, -4]} speed={0.5} color="#ffffff" />
            <ShootingStar startPos={[6, 7, -6]} speed={0.35} color="#c4b5fd" />
            <ShootingStar startPos={[10, 3, -3]} speed={0.7} color="#93c5fd" />
          </Suspense>
        </Canvas>
      </div>
    </>
  );
}

export default Scene3D;
