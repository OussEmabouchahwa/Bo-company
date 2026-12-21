"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshDistortMaterial } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

function Knot({ light, scrollRef }: { light: boolean; scrollRef: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null!);
  const mesh = useRef<THREE.Mesh>(null!);
  const lime = useRef<THREE.PointLight>(null!);
  const size = useThree((s) => s.size);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = state.pointer;
    const s = scrollRef.current ?? 0;
    const g = group.current;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, p.x * 0.7 + s * 2.2, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -p.y * 0.45 + s * 0.8, 3, dt);
    mesh.current.rotation.z = t * 0.12;
    mesh.current.rotation.y = t * 0.08;
    const wide = size.width > 900;
    const dir = document.documentElement.dir === "rtl" ? -1 : 1;
    const sc = (wide ? 0.74 : 0.62) * (1 - s * 0.35);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, sc, 4, dt));
    g.position.x = THREE.MathUtils.damp(g.position.x, wide ? 1.55 * dir : 0.5 * dir, 4, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, wide ? 0.1 : -0.3, 4, dt);
    lime.current.position.set(p.x * 5, p.y * 3, 3.5);
  });
  return (
    <group ref={group}>
      <mesh ref={mesh}>
        <torusKnotGeometry args={[1, 0.36, light ? 140 : 280, light ? 28 : 64, 2, 3]} />
        <MeshDistortMaterial color="#e6e8ea" metalness={1} roughness={0.11} distort={0.26} speed={1.4} envMapIntensity={1.7} />
      </mesh>
      <pointLight ref={lime} color="#C5FF3D" intensity={55} distance={14} decay={2} />
    </group>
  );
}

export default function HeroScene({ light, active, reduce }: { light: boolean; active: boolean; reduce: boolean }) {
  const scroll = useRef(0);
  useEffect(() => {
    const on = () => {
      const h = window.innerHeight;
      scroll.current = Math.min(1, Math.max(0, window.scrollY / h));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <Canvas
      dpr={light ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 38 }}
      gl={{ antialias: !light, alpha: true, powerPreference: "high-performance" }}
      frameloop={reduce ? "demand" : active ? "always" : "never"}
      style={{ background: "transparent" }}
    >
      <Environment resolution={256} frames={1}>
        {/* a procedural studio: nothing is downloaded, everything is lit by these panels */}
        <color attach="background" args={["#050607"]} />
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 5, -4]} scale={[14, 2.4, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#ffffff" position={[-6, 0.5, 2]} scale={[1.6, 8, 1]} />
        <Lightformer form="rect" intensity={4.2} color="#C5FF3D" position={[6, -0.5, 1]} scale={[1.1, 9, 1]} />
        <Lightformer form="ring" intensity={3} color="#cfe0ff" position={[0, -3, 4]} scale={4} />
        <Lightformer form="circle" intensity={2} color="#ffffff" position={[0, 0, 6]} scale={3} />
      </Environment>
      <Knot light={light} scrollRef={scroll} />
    </Canvas>
  );
}
