"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "./usePointer";

const VERT = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPixelRatio;
attribute float aScale;
attribute vec3 aColor;
varying vec3 vColor;
void main() {
  vec3 p = position;
  float r = length(p.xz);
  // inner stars orbit faster than outer ones
  float a = atan(p.z, p.x) + uTime * 0.45 / (0.6 + r * 0.7);
  p.x = cos(a) * r;
  p.z = sin(a) * r;
  p.y += sin(uTime * 0.8 + r * 3.0 + aScale * 30.0) * 0.03;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * aScale * uPixelRatio * (6.0 / -mv.z);
  vColor = aColor;
}
`;

const FRAG = /* glsl */ `
varying vec3 vColor;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float s = pow(1.0 - d * 2.0, 3.0);
  gl_FragColor = vec4(vColor * 1.2, s);
  #include <colorspace_fragment>
}
`;

function Galaxy() {
  const pts = useRef<THREE.Points>(null);
  const pointer = usePointer();

  const { geo, mat } = useMemo(() => {
    const COUNT = 45000, BRANCHES = 4, RADIUS = 5, SPIN = 1.1;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const scale = new Float32Array(COUNT);
    const c = new THREE.Color();
    const inner = new THREE.Color("#F5A623");
    const mid = new THREE.Color("#8B7CF6");
    const outer = new THREE.Color("#2DD4BF");
    const jitter = (r: number) =>
      Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? 1 : -1) * (0.15 + r * 0.3);

    for (let i = 0; i < COUNT; i++) {
      const r = Math.pow(Math.random(), 1.6) * RADIUS;
      const a = ((i % BRANCHES) / BRANCHES) * Math.PI * 2 + r * SPIN;
      pos[i * 3] = Math.cos(a) * r + jitter(r);
      pos[i * 3 + 1] = jitter(r) * 0.35;
      pos[i * 3 + 2] = Math.sin(a) * r + jitter(r);

      const t = r / RADIUS;
      if (t < 0.45) c.lerpColors(inner, mid, t / 0.45);
      else c.lerpColors(mid, outer, (t - 0.45) / 0.55);
      col.set([c.r, c.g, c.b], i * 3);
      scale[i] = 0.5 + Math.random() * 1.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uSize: { value: 2.5 }, uPixelRatio: { value: 1 } },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geo, mat };
  }, []);

  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);

  useFrame((s, dt) => {
    const p = pts.current;
    if (!p) return;
    const k = Math.min(1, dt * 2);
    mat.uniforms.uTime.value = s.clock.elapsedTime;
    mat.uniforms.uPixelRatio.value = s.gl.getPixelRatio();
    p.rotation.x += (0.95 + pointer.current.y * 0.25 - p.rotation.x) * k;
    p.rotation.z += (pointer.current.x * 0.2 - p.rotation.z) * k;
  });

  return <points ref={pts} geometry={geo} material={mat} frustumCulled={false} />;
}

export default function GalaxyBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: false }}>
        <Galaxy />
      </Canvas>
    </div>
  );
}