import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";

function Rings({ color, active }: { color: string; active: boolean }) {
  const ref = useRef<Group>(null);
  const reduced = useRef(false);
  useEffect(() => { reduced.current = matchMedia('(prefers-reduced-motion: reduce)').matches; }, []);
  useFrame(({ clock }, delta) => {
    if (!ref.current || reduced.current) return;
    ref.current.children.forEach((ring, index) => {
      ring.rotation.z += Math.min(delta, .05) * (index % 2 ? -.22 : .18) * (active ? 1.8 : 1);
      ring.rotation.x = Math.sin(clock.elapsedTime * .25 + index) * .12;
    });
  });
  return <group ref={ref} rotation={[.1, -.1, 0]}>
    {[1.15, 1.5, 1.8, 2.05].map((radius, index) => <group key={radius} position-z={index * -.13}>
      <mesh><torusGeometry args={[radius, index === 0 ? .033 : .012, 8, 128]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={3} metalness={.7} roughness={.2} /></mesh>
      <mesh><torusGeometry args={[radius + .07, .026, 6, 64, Math.PI * (index % 2 ? 1.1 : .65)]} /><meshBasicMaterial color={color} /></mesh>
      {Array.from({ length: 32 }, (_, tick) => <mesh key={tick} position={[Math.cos(tick * Math.PI / 16) * radius, Math.sin(tick * Math.PI / 16) * radius, .02]} rotation-z={tick * Math.PI / 16}><boxGeometry args={[.06, .018, .018]} /><meshBasicMaterial color={color} transparent opacity={tick % 3 ? .4 : .95} /></mesh>)}
    </group>)}
  </group>;
}

export function ReactorHUD({ active = false }: { active?: boolean }) {
  const [color, setColor] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => { if (host.current) setColor(getComputedStyle(host.current).getPropertyValue('--hud-cyan').trim()); }, []);
  return <div ref={host} className="reactor-hud" aria-label="Rotating blue reactor rings">
    {color ? <Canvas dpr={1} camera={{ position: [0, 0, 6], fov: 46 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={.6} /><Environment resolution={64}><Lightformer intensity={2} position={[0, 3, 3]} scale={[5, 5, 1]} /></Environment>
      <Rings color={color} active={active} />
    </Canvas> : null}
  </div>;
}