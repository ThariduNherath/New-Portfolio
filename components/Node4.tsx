"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "./usePointer";

const VERT = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uMouse;
uniform vec3 uClick;       // xy = position on plane, z = start time
varying float vH;
varying float vFade;
void main() {
  vec3 p = position;
  float t = uTime;

  // base swell
  float h = sin(p.x * 0.55 + t * 0.9) * 0.28
          + cos(p.z * 0.45 + t * 0.7) * 0.28
          + sin((p.x + p.z) * 0.9 + t * 1.4) * 0.12;

  // cursor ripples
  float dm = distance(p.xz, uMouse);
  h += sin(dm * 5.0 - t * 4.0) * exp(-dm * 0.8) * 0.5;

  // click shockwave
  float ct = t - uClick.z;
  float q = (distance(p.xz, uClick.xy) - ct * 5.0) * 1.6;
  h += exp(-q * q) * exp(-ct * 0.45) * 0.9 * step(0.0, ct);

  p.y = h;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  vH = h;
  vFade = (1.0 - smoothstep(8.0, 32.0, -mv.z)) * smoothstep(1.5, 4.0, -mv.z);
  float sz = (2.0 + max(h, 0.0) * 2.5) * (8.0 / -mv.z);
  gl_PointSize = clamp(sz, 1.0, 9.0) * uPixelRatio;
}
`;

const FRAG = /* glsl */ `
varying float vH;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = 1.0 - smoothstep(0.1, 0.5, d);
  float k = clamp((vH + 0.7) / 1.5, 0.0, 1.0);
  vec3 teal   = vec3(0.176, 0.831, 0.749);
  vec3 violet = vec3(0.545, 0.486, 0.965);
  vec3 amber  = vec3(0.961, 0.651, 0.137);
  vec3 col = mix(teal, violet, smoothstep(0.25, 0.6, k));
  col = mix(col, amber, smoothstep(0.78, 1.0, k));
  gl_FragColor = vec4(col, soft * vFade * (0.3 + 0.7 * k));
}
`;

function Ocean() {
  const pointer = usePointer();
  const clicked = useRef(false);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  const { geo, mat } = useMemo(() => {
    const NX = 170, NZ = 240, SX = 30, SZ = 44;
    const pos = new Float32Array(NX * NZ * 3);
    let k = 0;
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NZ; j++) {
        pos[k++] = (i / (NX - 1) - 0.5) * SX;
        pos[k++] = 0;
        pos[k++] = 8 - (j / (NZ - 1)) * SZ;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uClick: { value: new THREE.Vector3(0, 0, -100) },
      },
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
    const down = () => (clicked.current = true);
    window.addEventListener("pointerdown", down);
    return () => window.removeEventListener("pointerdown", down);
  }, []);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const p = pointer.current;
    const u = mat.uniforms;
    u.uTime.value = t;
    u.uPixelRatio.value = s.gl.getPixelRatio();

    // cursor -> point on the water plane
    ndc.set(p.x, p.y);
    ray.setFromCamera(ndc, s.camera);
    if (ray.ray.intersectPlane(plane, hit)) {
      const k = Math.min(1, dt * 10);
      u.uMouse.value.x += (hit.x - u.uMouse.value.x) * k;
      u.uMouse.value.y += (hit.z - u.uMouse.value.y) * k;
    }

    if (clicked.current) {
      u.uClick.value.set(u.uMouse.value.x, u.uMouse.value.y, t);
      clicked.current = false;
    }

    // camera sway
    const cam = s.camera;
    cam.position.x += (p.x * 1.5 - cam.position.x) * Math.min(1, dt * 2);
    cam.lookAt(0, 0, -4);
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

export default function OceanBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <Canvas camera={{ position: [0, 3.4, 9], fov: 55 }} dpr={[1, 1.75]} gl={{ antialias: false }}>
        <Ocean />
      </Canvas>
    </div>
  );
}