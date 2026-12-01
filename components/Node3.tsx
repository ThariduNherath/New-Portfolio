"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "./usePointer";

const COUNT = 2200;
const DEPTH = 70;
const PALETTE = ["#2DD4BF", "#8B7CF6", "#F5A623"].map((c) => new THREE.Color(c));
const pick = (r: number) => (r < 0.6 ? PALETTE[0] : r < 0.9 ? PALETTE[1] : PALETTE[2]);

const VERT = /* glsl */ `
attribute float aEnd;
attribute float aPhase;
attribute vec3 aColor;
uniform float uDist;
uniform float uSpeed;
varying float vEnd;
varying float vFade;
varying vec3 vColor;
const float DEPTH = ${DEPTH.toFixed(1)};
void main() {
  float z = mod(aPhase + uDist, DEPTH) - DEPTH;       // -DEPTH .. 0
  float len = 0.3 + uSpeed * 0.12;                    // streak grows with speed
  vec3 p = vec3(position.xy, z - (1.0 - aEnd) * len);
  vFade = (1.0 - smoothstep(DEPTH * 0.35, DEPTH, -z)) * smoothstep(0.2, 4.0, -z);
  vEnd = aEnd;
  vColor = aColor;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const FRAG = /* glsl */ `
varying float vEnd;
varying float vFade;
varying vec3 vColor;
void main() {
  vec3 col = mix(vColor, vec3(1.0), vEnd * 0.6);
  gl_FragColor = vec4(col, vEnd * vEnd * vFade);
  #include <colorspace_fragment>
}
`;

function Tunnel() {
  const group = useRef<THREE.Group>(null);
  const pointer = usePointer();
  const warping = useRef(false);
  const speed = useRef(10);
  const dist = useRef(0);

  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(COUNT * 2 * 3);
    const end = new Float32Array(COUNT * 2);
    const phase = new Float32Array(COUNT * 2);
    const col = new Float32Array(COUNT * 2 * 3);

    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.9 + Math.pow(Math.random(), 0.8) * 8; // hollow centre = tunnel
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const ph = Math.random() * DEPTH;
      const c = pick(Math.random());
      for (let k = 0; k < 2; k++) {
        const v = i * 2 + k;
        pos.set([x, y, 0], v * 3);
        end[v] = k;
        phase[v] = ph;
        col.set([c.r, c.g, c.b], v * 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aEnd", new THREE.BufferAttribute(end, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uDist: { value: 0 }, uSpeed: { value: 10 } },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useEffect(() => {
    const down = () => (warping.current = true);
    const up = () => (warping.current = false);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const p = pointer.current;
    const k = Math.min(1, dt * 2);

    speed.current += ((warping.current ? 55 : 10) - speed.current) * Math.min(1, dt * 2.5);
    dist.current = (dist.current + speed.current * dt) % DEPTH;
    mat.uniforms.uDist.value = dist.current;
    mat.uniforms.uSpeed.value = speed.current;

    // steering
    g.rotation.y += (-p.x * 0.35 - g.rotation.y) * k;
    g.rotation.x += (p.y * 0.2 - g.rotation.x) * k;
    g.rotation.z = s.clock.elapsedTime * 0.03 + p.x * 0.12;

    // FOV stretch while warping
    const cam = s.camera as THREE.PerspectiveCamera;
    cam.fov = 70 + ((speed.current - 10) / 45) * 28;
    cam.updateProjectionMatrix();
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}

export default function TunnelBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(35% 35% at 50% 50%, rgba(45,212,191,0.10), transparent 70%)",
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 0], fov: 70, near: 0.05, far: 100 }}
        dpr={[1, 1.75]}
        gl={{ antialias: false }}
      >
        <Tunnel />
      </Canvas>
    </div>
  );
}