"use client";

/**
 * FairyLights — a little wandering light and the fireflies that adore it
 *
 * - a fairy light (soft halo + twinkling star) drifts on its own path, always
 * - fireflies get attracted to it and swirl around it, then drift back home
 * - it leaves a trail of falling pixie dust
 * - move the cursor: the fairy follows you (idle 3.5s -> it wanders off again)
 * - click / tap: a burst of glitter
 * - soft bokeh discs (depth-of-field feel) rise slowly in the background
 *
 * Deps: three (>= r152), @react-three/fiber. Nothing else.
 * Made for dark backgrounds (additive blending).
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Palette                                                             */
/* ------------------------------------------------------------------ */
const TEAL = new THREE.Color("#2DD4BF");
const VIOLET = new THREE.Color("#8B7CF6");
const AMBER = new THREE.Color("#F5A623");
const WARM = new THREE.Color("#FFD9A0");

const fireflyColor = (r: number) => (r < 0.55 ? AMBER : r < 0.8 ? TEAL : VIOLET);
const bokehColor = (r: number) => (r < 0.4 ? VIOLET : r < 0.75 ? TEAL : AMBER);
const dustColor = (r: number) =>
  r < 0.5 ? WARM : r < 0.75 ? AMBER : r < 0.9 ? TEAL : VIOLET;

const rnd = Math.random;
const tmpV = new THREE.Vector3();

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */
const COMMON = /* glsl */ `
uniform float uTime;
uniform float uIntro;
uniform float uPixelRatio;
uniform float uSpread;
uniform vec3  uLure;
`;

/* fireflies: stateless wander + attraction to the lure */
const FIREFLY_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSize;
attribute vec3  aColor;
varying vec3  vColor;
varying float vAlpha;
${COMMON}
void main() {
  float t = uTime;
  vec3 p = position;
  p.x *= uSpread;
  p.x += sin(t * 0.35 + aSeed * 40.0) * 0.6 + sin(t * 0.9 + aSeed * 17.0) * 0.15;
  p.y += cos(t * 0.30 + aSeed * 23.0) * 0.5 + sin(t * 0.5 + aSeed * 6.2831) * 0.2;
  p.z += sin(t * 0.27 + aSeed * 31.0) * 0.5;

  // attraction: swarm around the fairy light, each firefly on its own orbit
  vec3 d = uLure - p;
  float pull = exp(-dot(d, d) * 0.12);
  float ang = t * (0.6 + aSeed * 0.8) + aSeed * 6.2831;
  vec3 orbit = vec3(cos(ang), sin(ang) * 0.7, sin(ang * 0.7) * 0.8)
             * (0.5 + aSeed * 1.3);
  p = mix(p, uLure + orbit, pull * 0.9);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float flick = 0.5 + 0.5 * sin(t * (1.2 + aSeed * 2.0) + aSeed * 50.0);
  flick = flick * flick;

  gl_PointSize = aSize * (0.8 + 0.6 * flick + pull * 0.6)
               * uPixelRatio * (8.0 / -mv.z);
  vColor = mix(aColor, vec3(1.0), pull * 0.35);
  vAlpha = (0.25 + 0.75 * flick) * (1.0 + pull * 0.9) * uIntro;
}
`;

/* shared soft-glow fragment (fireflies + dust) */
const GLOW_FRAG = /* glsl */ `
varying vec3  vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float halo = pow(1.0 - d * 2.0, 3.0);
  float core = 1.0 - smoothstep(0.0, 0.12, d);
  vec3 col = vColor + core * 0.7;
  gl_FragColor = vec4(col, (halo * 0.9 + core) * vAlpha);
  #include <colorspace_fragment>
}
`;

/* bokeh: big soft discs, rising slowly, lit up near the fairy */
const BOKEH_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSize;
attribute float aSpeed;
attribute vec3  aColor;
varying vec3  vColor;
varying float vAlpha;
varying float vBlur;
${COMMON}
void main() {
  vec3 p = position;
  p.x *= uSpread;
  p.x += sin(uTime * 0.15 + aSeed * 30.0) * 0.5;
  p.y = mod(position.y + 4.5 + uTime * aSpeed, 9.0) - 4.5;
  p.z += sin(uTime * 0.12 + aSeed * 20.0) * 0.3;

  vec3 dl = uLure - p;
  float near = exp(-dot(dl, dl) * 0.06);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * (1.0 + near * 0.12) * uPixelRatio * (8.0 / -mv.z);

  vBlur = clamp(abs(p.z) / 4.0, 0.0, 1.0);      // away from focus plane = blurrier
  float edgeFade = 1.0 - smoothstep(3.2, 4.5, abs(p.y));
  vColor = aColor;
  vAlpha = (0.3 + 0.25 * fract(aSeed * 7.0) + near * 0.6) * edgeFade * uIntro;
}
`;

const BOKEH_FRAG = /* glsl */ `
varying vec3  vColor;
varying float vAlpha;
varying float vBlur;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  if (r > 1.0) discard;
  float edge = mix(0.06, 0.55, vBlur);
  float disc = 1.0 - smoothstep(1.0 - edge, 1.0, r);
  float ring = disc * smoothstep(0.55, 1.0 - edge * 0.5, r);
  float a = (disc * 0.22 + ring * 0.7 * (1.0 - vBlur * 0.7)) * vAlpha;
  gl_FragColor = vec4(vColor, a);
  #include <colorspace_fragment>
}
`;

/* pixie dust: CPU only spawns, GPU animates from birth time */
const DUST_VERT = /* glsl */ `
attribute vec3  aVel;
attribute float aBirth;
attribute float aSeed;
attribute float aSize;
attribute vec3  aColor;
varying vec3  vColor;
varying float vAlpha;
${COMMON}
void main() {
  float age = uTime - aBirth;
  float life = 1.8 + aSeed * 1.4;
  float k = clamp(age / life, 0.0, 1.0);
  float alive = step(0.0, age) * (1.0 - step(life, age));

  vec3 p = position + aVel * age;
  p.y -= 0.18 * age * age;                       // falls like glitter
  p.x += sin(age * 3.0 + aSeed * 30.0) * 0.05;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float tw = 0.65 + 0.35 * sin(age * 22.0 + aSeed * 50.0);
  gl_PointSize = aSize * (1.0 - k * 0.6) * tw * uPixelRatio * (8.0 / -mv.z) * alive;
  vColor = mix(aColor, vec3(1.0), (1.0 - k) * 0.5);
  vAlpha = pow(1.0 - k, 1.5) * alive * uIntro;
}
`;

/* the fairy light itself: halo + bright core + rotating 4-point star */
const LURE_VERT = /* glsl */ `
varying float vPulse;
${COMMON}
void main() {
  vec4 mv = modelViewMatrix * vec4(uLure, 1.0);
  gl_Position = projectionMatrix * mv;
  vPulse = 0.85 + 0.15 * sin(uTime * 3.0);
  gl_PointSize = 150.0 * uPixelRatio * (8.0 / -mv.z) * (0.9 + 0.1 * vPulse);
}
`;

const LURE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uIntro;
varying float vPulse;
void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float a = uTime * 0.25;
  float c = cos(a);
  float s = sin(a);
  uv = mat2(c, -s, s, c) * uv;

  float d = length(uv);
  float halo = exp(-d * d * 60.0) * 0.55;
  float core = exp(-d * d * 900.0);
  float h = exp(-abs(uv.x) * 55.0) * exp(-abs(uv.y) * 9.0);
  float v = exp(-abs(uv.y) * 55.0) * exp(-abs(uv.x) * 9.0);
  float star = (h + v) * 0.9;

  vec3 col = vec3(1.0, 0.85, 0.55) * (halo + star) + vec3(1.0) * core;
  float alpha = clamp(halo + star + core, 0.0, 1.0) * vPulse * uIntro;
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
function Scene() {
  const mobile = useThree((s) => s.size.width < 768);
  const gl = useThree((s) => s.gl);

  const pointer = useRef({ x: 0, y: 0, active: false, last: -1e9 });
  const burst = useRef(0);
  const lure = useRef(new THREE.Vector3(0, 0, 0));
  const prevLure = useRef(new THREE.Vector3(0, 0, 0));
  const userMix = useRef(0);
  const head = useRef(0);
  const acc = useRef(0);

  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  /* ---------- geometry ---------- */
  const built = useMemo(() => {
    const FIRE = mobile ? 120 : 240;
    const BOKEH = mobile ? 30 : 56;
    const DUST = mobile ? 300 : 500;

    /* fireflies */
    const fPos = new Float32Array(FIRE * 3);
    const fSeed = new Float32Array(FIRE);
    const fSize = new Float32Array(FIRE);
    const fCol = new Float32Array(FIRE * 3);
    for (let i = 0; i < FIRE; i++) {
      fPos.set([(rnd() * 2 - 1) * 7.5, (rnd() * 2 - 1) * 3.8, (rnd() * 2 - 1) * 3], i * 3);
      fSeed[i] = rnd();
      fSize[i] = 6 + rnd() * 8;
      const c = fireflyColor(rnd());
      fCol.set([c.r, c.g, c.b], i * 3);
    }
    const fireGeo = new THREE.BufferGeometry();
    fireGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
    fireGeo.setAttribute("aSeed", new THREE.BufferAttribute(fSeed, 1));
    fireGeo.setAttribute("aSize", new THREE.BufferAttribute(fSize, 1));
    fireGeo.setAttribute("aColor", new THREE.BufferAttribute(fCol, 3));

    /* bokeh */
    const bPos = new Float32Array(BOKEH * 3);
    const bSeed = new Float32Array(BOKEH);
    const bSize = new Float32Array(BOKEH);
    const bSpeed = new Float32Array(BOKEH);
    const bCol = new Float32Array(BOKEH * 3);
    for (let i = 0; i < BOKEH; i++) {
      bPos.set([(rnd() * 2 - 1) * 8, (rnd() * 2 - 1) * 4.5, rnd() * 7 - 4], i * 3);
      bSeed[i] = rnd();
      bSize[i] = 45 + Math.pow(rnd(), 1.5) * 85;
      bSpeed[i] = 0.05 + rnd() * 0.13;
      const c = bokehColor(rnd());
      bCol.set([c.r, c.g, c.b], i * 3);
    }
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute("position", new THREE.BufferAttribute(bPos, 3));
    bokehGeo.setAttribute("aSeed", new THREE.BufferAttribute(bSeed, 1));
    bokehGeo.setAttribute("aSize", new THREE.BufferAttribute(bSize, 1));
    bokehGeo.setAttribute("aSpeed", new THREE.BufferAttribute(bSpeed, 1));
    bokehGeo.setAttribute("aColor", new THREE.BufferAttribute(bCol, 3));

    /* pixie dust ring buffer */
    const dPos = new Float32Array(DUST * 3);
    const dVel = new Float32Array(DUST * 3);
    const dBirth = new Float32Array(DUST).fill(-1000);
    const dSeed = new Float32Array(DUST);
    const dSize = new Float32Array(DUST);
    const dCol = new Float32Array(DUST * 3);
    const dustGeo = new THREE.BufferGeometry();
    const attrs = {
      position: new THREE.BufferAttribute(dPos, 3).setUsage(THREE.DynamicDrawUsage),
      aVel: new THREE.BufferAttribute(dVel, 3).setUsage(THREE.DynamicDrawUsage),
      aBirth: new THREE.BufferAttribute(dBirth, 1).setUsage(THREE.DynamicDrawUsage),
      aSeed: new THREE.BufferAttribute(dSeed, 1).setUsage(THREE.DynamicDrawUsage),
      aSize: new THREE.BufferAttribute(dSize, 1).setUsage(THREE.DynamicDrawUsage),
      aColor: new THREE.BufferAttribute(dCol, 3).setUsage(THREE.DynamicDrawUsage),
    };
    Object.entries(attrs).forEach(([k, a]) => dustGeo.setAttribute(k, a));

    /* the fairy light = one point */
    const lureGeo = new THREE.BufferGeometry();
    lureGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));

    return {
      DUST,
      fireGeo,
      bokehGeo,
      dustGeo,
      lureGeo,
      dust: { dPos, dVel, dBirth, dSeed, dSize, dCol, attrs },
    };
  }, [mobile]);

  const { DUST, fireGeo, bokehGeo, dustGeo, lureGeo, dust } = built;

  /* ---------- materials ---------- */
  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uPixelRatio: { value: 1 },
      uSpread: { value: 1 },
      uLure: { value: new THREE.Vector3() },
    }),
    []
  );

  const mats = useMemo(() => {
    const base = {
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: shared,
    } as const;
    return {
      fire: new THREE.ShaderMaterial({ ...base, vertexShader: FIREFLY_VERT, fragmentShader: GLOW_FRAG }),
      bokeh: new THREE.ShaderMaterial({ ...base, vertexShader: BOKEH_VERT, fragmentShader: BOKEH_FRAG }),
      dust: new THREE.ShaderMaterial({ ...base, vertexShader: DUST_VERT, fragmentShader: GLOW_FRAG }),
      lure: new THREE.ShaderMaterial({ ...base, vertexShader: LURE_VERT, fragmentShader: LURE_FRAG }),
    };
  }, [shared]);

  /* ---------- cleanup ---------- */
  useEffect(
    () => () => {
      [fireGeo, bokehGeo, dustGeo, lureGeo].forEach((g) => g.dispose());
    },
    [fireGeo, bokehGeo, dustGeo, lureGeo]
  );
  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
    },
    [mats]
  );

  /* ---------- pointer (window listeners: works under your content) ---------- */
  useEffect(() => {
    const el = gl.domElement;
    const m = pointer.current;
    const update = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 2 - 1;
      const y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      m.x = x;
      m.y = y;
      m.active = Math.abs(x) <= 1.1 && Math.abs(y) <= 1.1;
      if (m.active) m.last = performance.now();
    };
    const down = (e: PointerEvent) => {
      update(e);
      if (m.active) burst.current = 36;
    };
    window.addEventListener("pointermove", update, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    return () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerdown", down);
    };
  }, [gl]);

  /* ---------- frame loop ---------- */
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = reduced ? 0.3 : 1;
    const t = state.clock.elapsedTime * speed;
    const m = pointer.current;

    shared.uTime.value = t;
    shared.uPixelRatio.value = state.gl.getPixelRatio();
    const k = Math.min(1, state.clock.elapsedTime / 2.5);
    shared.uIntro.value = 1 - Math.pow(1 - k, 3);

    const spread = THREE.MathUtils.clamp(state.viewport.width / 13.3, 0.3, 1.1);
    shared.uSpread.value = spread;

    /* who leads the fairy: cursor (if recently moved) or its own path */
    const wants = m.active && performance.now() - m.last < 3500;
    userMix.current += ((wants ? 1 : 0) - userMix.current) * (1 - Math.exp(-dt * 2.5));
    const u = userMix.current;

    const ax = Math.sin(t * 0.37) * 3.2 * spread + Math.sin(t * 0.91) * 0.5;
    const ay = Math.sin(t * 0.53 + 1.3) * 1.7 + Math.cos(t * 1.1) * 0.3;
    const az = Math.sin(t * 0.29) * 1.2;
    const ux = (m.x * state.viewport.width) / 2 * 0.92;
    const uy = (m.y * state.viewport.height) / 2 * 0.92;

    const tx = ax + (ux - ax) * u;
    const ty = ay + (uy - ay) * u;
    const tz = az + (0.3 - az) * u;

    prevLure.current.copy(lure.current);
    lure.current.lerp(tmpV.set(tx, ty, tz), 1 - Math.exp(-dt * 5));
    shared.uLure.value.copy(lure.current);

    const vx = (lure.current.x - prevLure.current.x) / Math.max(dt, 1e-3);
    const vy = (lure.current.y - prevLure.current.y) / Math.max(dt, 1e-3);
    const sp = Math.hypot(vx, vy);

    /* camera parallax = real depth for the bokeh layers */
    const cam = state.camera;
    const ease = 1 - Math.exp(-dt * 2);
    cam.position.x += (u * m.x * 0.7 - cam.position.x) * ease;
    cam.position.y += (u * m.y * 0.4 - cam.position.y) * ease;
    cam.lookAt(0, 0, 0);

    /* pixie dust spawning */
    acc.current += (50 + sp * 60) * speed * dt;
    const n = Math.min(8, Math.floor(acc.current));
    acc.current -= n;
    const burstN = burst.current;
    burst.current = 0;
    const total = n + burstN;

    if (total > 0) {
      const { dPos, dVel, dBirth, dSeed, dSize, dCol, attrs } = dust;
      for (let j = 0; j < total; j++) {
        const i = head.current;
        head.current = (head.current + 1) % DUST;
        const isBurst = j >= n;

        const L = lure.current;
        dPos[i * 3] = L.x + (rnd() - 0.5) * 0.12;
        dPos[i * 3 + 1] = L.y + (rnd() - 0.5) * 0.12;
        dPos[i * 3 + 2] = L.z + (rnd() - 0.5) * 0.12;

        const a = rnd() * Math.PI * 2;
        const z = rnd() * 2 - 1;
        const s = Math.sqrt(1 - z * z);
        const power = isBurst ? 0.8 + rnd() * 1.6 : 0.1 + rnd() * 0.35;
        dVel[i * 3] = s * Math.cos(a) * power + vx * 0.12;
        dVel[i * 3 + 1] = s * Math.sin(a) * power + vy * 0.12;
        dVel[i * 3 + 2] = z * power * 0.6;

        dBirth[i] = t;
        dSeed[i] = rnd();
        dSize[i] = 3 + rnd() * 6;
        const c = dustColor(rnd());
        dCol[i * 3] = c.r;
        dCol[i * 3 + 1] = c.g;
        dCol[i * 3 + 2] = c.b;
      }
      Object.values(attrs).forEach((a) => (a.needsUpdate = true));
    }
  });

  return (
    <>
      <points geometry={bokehGeo} material={mats.bokeh} frustumCulled={false} renderOrder={0} />
      <points geometry={fireGeo} material={mats.fire} frustumCulled={false} renderOrder={1} />
      <points geometry={dustGeo} material={mats.dust} frustumCulled={false} renderOrder={2} />
      <points geometry={lureGeo} material={mats.lure} frustumCulled={false} renderOrder={3} />
    </>
  );
}


/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */
export default function FairyLights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* twilight colour behind the 3D layer */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 55% at 50% 108%, rgba(245,166,35,0.12), transparent 70%)," +
            "radial-gradient(60% 50% at 18% 18%, rgba(139,124,246,0.13), transparent 70%)," +
            "radial-gradient(50% 45% at 86% 34%, rgba(45,212,191,0.08), transparent 70%)",
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        dpr={[1, 1.75]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}