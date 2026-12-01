"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "./usePointer";

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uPulse;

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.0) / k;
  return min(a, b) - h * h * h * k * (1.0 / 6.0);
}

float map(vec3 p) {
  float t = uTime * 0.6;
  float d = 1e5;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec3 c = vec3(
      sin(t * (0.7 + fi * 0.13) + fi * 2.1) * 1.7,
      cos(t * (0.9 + fi * 0.11) + fi * 1.3) * 1.0,
      sin(t * (0.5 + fi * 0.17) + fi * 0.7) * 0.9
    );
    float r = 0.38 + 0.12 * sin(fi * 3.0 + t);
    d = smin(d, length(p - c) - r, 0.9);
  }
  // cursor blob (camera at z=4.5, focal 1.6 -> plane scale 2.81)
  vec2 muv = uMouse * vec2(uRes.x / uRes.y, 1.0) * 0.5;
  vec3 m = vec3(muv * 2.81, 0.0);
  d = smin(d, length(p - m) - (0.45 + uPulse * 0.45), 0.9);
  return d;
}

vec3 calcNormal(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 0.0015;
  return normalize(
    e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
    e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)
  );
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec3 ro = vec3(0.0, 0.0, 4.5);
  vec3 rd = normalize(vec3(uv, -1.6));

  float t = 0.0;
  float glow = 0.0;
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    float d = map(ro + rd * t);
    glow += exp(-d * 2.5) * 0.018;
    if (d < 0.002) { hit = true; break; }
    t += d;
    if (t > 12.0) break;
  }

  vec3 teal   = vec3(0.176, 0.831, 0.749);
  vec3 violet = vec3(0.545, 0.486, 0.965);
  vec3 amber  = vec3(0.961, 0.651, 0.137);

  vec3 bg = mix(vec3(0.015, 0.02, 0.05), vec3(0.045, 0.03, 0.11), uv.y + 0.5);
  vec3 col = bg + mix(teal, violet, uv.x * 0.5 + 0.5) * glow * 0.45;

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = calcNormal(p);
    vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
    vec3 refl = reflect(rd, n);

    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(refl, L), 0.0), 40.0);

    // iridescent "environment": palette driven by the reflection direction
    float k = refl.y * 0.5 + 0.5 + sin(uTime * 0.3) * 0.1;
    vec3 env = mix(teal, violet, smoothstep(0.2, 0.7, k));
    env = mix(env, amber, smoothstep(0.75, 1.0, k));

    col = env * (0.25 + 0.6 * diff) + fres * vec3(0.9, 0.95, 1.0) * 0.6 + spec;
    col += violet * glow * 0.15;
  }

  col *= 1.0 - smoothstep(0.4, 1.3, length(uv)) * 0.5;
  gl_FragColor = vec4(col, 1.0);
}
`;

function Liquid() {
  const pointer = usePointer();
  const m = useRef(new THREE.Vector2());
  const pulse = useRef(0);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uRes: { value: new THREE.Vector2(1, 1) },
          uMouse: { value: new THREE.Vector2() },
          uPulse: { value: 0 },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        depthTest: false,
        depthWrite: false,
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);

  useEffect(() => {
    const down = () => (pulse.current = 1);
    window.addEventListener("pointerdown", down);
    return () => window.removeEventListener("pointerdown", down);
  }, []);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const p = pointer.current;
    const pr = s.gl.getPixelRatio();

    // no cursor? blob flies on autopilot
    const tx = p.active ? p.x : Math.sin(t * 0.4) * 0.6;
    const ty = p.active ? p.y : Math.cos(t * 0.3) * 0.4;
    const k = Math.min(1, dt * 4);
    m.current.x += (tx - m.current.x) * k;
    m.current.y += (ty - m.current.y) * k;

    pulse.current *= Math.exp(-dt * 3);

    const u = mat.uniforms;
    u.uTime.value = t;
    u.uRes.value.set(s.size.width * pr, s.size.height * pr);
    u.uMouse.value.copy(m.current);
    u.uPulse.value = pulse.current;
  });

  return (
    <mesh frustumCulled={false} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

export default function LiquidBg() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* raymarching is GPU heavy -> keep the pixel ratio low */}
      <Canvas dpr={[0.6, 1]} gl={{ antialias: false }}>
        <Liquid />
      </Canvas>
    </div>
  );
}