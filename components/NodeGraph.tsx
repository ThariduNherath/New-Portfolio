"use client";

/**
 * NodeGraph — living neural constellation
 *
 * - 2400 drifting dust particles (custom shader, additive glow, depth fade)
 * - ~70 glowing nodes; hubs (most-connected) are bigger
 * - connections carry comet-like energy pulses that travel node → node
 * - cursor repels + lights up everything nearby (3D, not just 2D)
 * - shockwave ring sweeps the whole network every ~8s, and on click
 * - hollow centre so your hero text stays readable
 *
 * Deps: three (>= r152), @react-three/fiber. Nothing else.
 * Made for dark backgrounds (additive blending).
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* Palette (same as before)                                            */
/* ------------------------------------------------------------------ */
const TEAL = new THREE.Color("#2DD4BF");
const VIOLET = new THREE.Color("#8B7CF6");
const AMBER = new THREE.Color("#F5A623");

const pickColor = (r: number) => (r < 0.62 ? TEAL : r < 0.9 ? VIOLET : AMBER);

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */
const COMMON = /* glsl */ `
uniform float uTime;
uniform float uIntro;
uniform vec3  uMouse;
uniform vec3  uWaveOrigin;
uniform float uWaveT;

float waveAt(vec3 p) {
  float d = distance(p, uWaveOrigin);
  float r = uWaveT * 5.0;
  float x = (d - r) / 0.9;
  return exp(-x * x) * (1.0 - smoothstep(8.0, 16.0, r));
}

// Same function for dust, nodes and lines -> everything moves together.
vec3 displace(vec3 p, float seed, float amp, out float w, out float push) {
  float t = uTime * 0.18;
  p.x += sin(t + p.y * 0.7 + seed * 6.2831) * amp;
  p.y += cos(t * 1.1 + p.z * 0.6 + seed * 12.0) * amp;
  p.z += sin(t * 0.9 + p.x * 0.5 + seed * 3.0) * amp;

  vec3 dm = p - uMouse;
  float md = length(dm);
  push = 1.0 - smoothstep(0.0, 2.4, md);
  p += dm / (md + 1e-3) * push * 0.8;

  w = waveAt(p);
  p += normalize(p - uWaveOrigin + vec3(1e-4)) * w * 0.4;
  return p;
}
`;

const POINT_VERT = /* glsl */ `
attribute float aSeed;
attribute float aSize;
attribute vec3  aColor;
uniform float uPixelRatio;
uniform float uAmp;
uniform float uBright;
varying vec3  vColor;
varying float vAlpha;
${COMMON}
void main() {
  float w; float push;
  vec3 p = displace(position, aSeed, uAmp, w, push);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float tw = 0.5 + 0.5 * sin(uTime * 1.4 + aSeed * 40.0);
  float depth = clamp(1.15 - (-mv.z - 5.0) / 9.0, 0.2, 1.0);

  gl_PointSize = aSize * (1.0 + w * 2.2 + push * 0.8 + tw * 0.25)
               * uPixelRatio * (8.0 / -mv.z);

  vColor = mix(aColor, vec3(1.0), clamp(w * 0.6 + push * 0.3, 0.0, 1.0));
  vAlpha = ((0.35 + 0.5 * tw) * uBright + w * 0.9 + push * 0.5) * depth * uIntro;
}
`;

const POINT_FRAG = /* glsl */ `
varying vec3  vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float halo = pow(1.0 - d * 2.0, 2.6);
  float core = 1.0 - smoothstep(0.0, 0.14, d);
  vec3 col = vColor + core * 0.6;
  gl_FragColor = vec4(col, (halo + core) * vAlpha);
  #include <colorspace_fragment>
}
`;

const LINE_VERT = /* glsl */ `
attribute float aSeed;
attribute float aProg;
attribute float aOffset;
attribute vec3  aColor;
uniform float uAmp;
varying float vProg;
varying float vOffset;
varying vec3  vColor;
varying float vBoost;
varying float vDepth;
${COMMON}
void main() {
  float w; float push;
  vec3 p = displace(position, aSeed, uAmp, w, push);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  vProg = aProg;
  vOffset = aOffset;
  vColor = aColor;
  vBoost = w + push * 0.6;
  vDepth = clamp(1.15 - (-mv.z - 5.0) / 9.0, 0.2, 1.0);
}
`;

const LINE_FRAG = /* glsl */ `
uniform float uTime;
uniform float uIntro;
varying float vProg;
varying float vOffset;
varying vec3  vColor;
varying float vBoost;
varying float vDepth;
void main() {
  // comet: sharp head, long tail, with idle time between runs
  float head = fract(uTime * 0.16 + vOffset) * 1.7 - 0.35;
  float d = vProg - head;
  float pulse = d < 0.0 ? exp(d * 7.0) : exp(-d * d * 500.0);

  float a = (0.11 + pulse * 0.85 + vBoost * 0.7) * vDepth * uIntro;
  vec3 col = mix(vColor, vec3(1.0), clamp(pulse * 0.55 + vBoost * 0.3, 0.0, 1.0));
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}
`;

/* ------------------------------------------------------------------ */
/* Geometry builders                                                   */
/* ------------------------------------------------------------------ */
function randomDir() {
  const z = Math.random() * 2 - 1;
  const a = Math.random() * Math.PI * 2;
  const s = Math.sqrt(1 - z * z);
  return new THREE.Vector3(s * Math.cos(a), s * Math.sin(a), z);
}

function buildScene(nodeCount: number, dustCount: number) {
  /* nodes — ellipsoid shell with a hollow centre */
  const nodes: THREE.Vector3[] = [];
  const nodeSeeds: number[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const dir = randomDir();
    const r = 0.42 + 0.58 * Math.cbrt(Math.random());
    nodes.push(new THREE.Vector3(dir.x * r * 5.4, dir.y * r * 3.1, dir.z * r * 2.8));
    nodeSeeds.push(Math.random());
  }

  /* edges — 3 nearest neighbours each, de-duplicated */
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  const degree = new Array<number>(nodeCount).fill(0);
  nodes.forEach((p, i) => {
    nodes
      .map((q, j) => ({ j, d: p.distanceTo(q) }))
      .filter(({ j, d }) => j !== i && d < 3.4)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        edges.push([i, j]);
        degree[i]++;
        degree[j]++;
      });
  });

  /* node geometry */
  const nPos = new Float32Array(nodeCount * 3);
  const nSeed = new Float32Array(nodeCount);
  const nSize = new Float32Array(nodeCount);
  const nCol = new Float32Array(nodeCount * 3);
  const nodeColors = nodeSeeds.map((s) => pickColor(s));
  nodes.forEach((p, i) => {
    nPos.set([p.x, p.y, p.z], i * 3);
    nSeed[i] = nodeSeeds[i];
    nSize[i] = 5 + Math.min(degree[i], 6) * 1.6; // hubs glow bigger
    nCol.set([nodeColors[i].r, nodeColors[i].g, nodeColors[i].b], i * 3);
  });
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nPos, 3));
  nodeGeo.setAttribute("aSeed", new THREE.BufferAttribute(nSeed, 1));
  nodeGeo.setAttribute("aSize", new THREE.BufferAttribute(nSize, 1));
  nodeGeo.setAttribute("aColor", new THREE.BufferAttribute(nCol, 3));

  /* line geometry — two vertices per edge */
  const eCount = edges.length * 2;
  const lPos = new Float32Array(eCount * 3);
  const lSeed = new Float32Array(eCount);
  const lProg = new Float32Array(eCount);
  const lOff = new Float32Array(eCount);
  const lCol = new Float32Array(eCount * 3);
  edges.forEach(([a, b], e) => {
    const off = Math.random();
    [a, b].forEach((n, k) => {
      const v = e * 2 + k;
      lPos.set([nodes[n].x, nodes[n].y, nodes[n].z], v * 3);
      lSeed[v] = nodeSeeds[n];
      lProg[v] = k; // 0 at start, 1 at end -> interpolated along the line
      lOff[v] = off;
      lCol.set([nodeColors[n].r, nodeColors[n].g, nodeColors[n].b], v * 3);
    });
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(lPos, 3));
  lineGeo.setAttribute("aSeed", new THREE.BufferAttribute(lSeed, 1));
  lineGeo.setAttribute("aProg", new THREE.BufferAttribute(lProg, 1));
  lineGeo.setAttribute("aOffset", new THREE.BufferAttribute(lOff, 1));
  lineGeo.setAttribute("aColor", new THREE.BufferAttribute(lCol, 3));

  /* dust */
  const dPos = new Float32Array(dustCount * 3);
  const dSeed = new Float32Array(dustCount);
  const dSize = new Float32Array(dustCount);
  const dCol = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const dir = randomDir();
    const r = Math.cbrt(Math.random());
    dPos.set([dir.x * r * 7.5, dir.y * r * 4.4, dir.z * r * 4.5], i * 3);
    dSeed[i] = Math.random();
    dSize[i] = 0.9 + Math.pow(Math.random(), 3) * 2.2;
    const c = pickColor(Math.random());
    dCol.set([c.r, c.g, c.b], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
  dustGeo.setAttribute("aSeed", new THREE.BufferAttribute(dSeed, 1));
  dustGeo.setAttribute("aSize", new THREE.BufferAttribute(dSize, 1));
  dustGeo.setAttribute("aColor", new THREE.BufferAttribute(dCol, 3));

  return { nodeGeo, lineGeo, dustGeo };
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */
function Scene() {
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const mobile = useThree((s) => s.size.width < 768);

  const pointer = useRef({ x: 0, y: 0, active: false });
  const clickPending = useRef(false);
  const sinceWave = useRef(7.5); // first wave fires right at load
  const smoothMouse = useRef(new THREE.Vector3());
  const hasMouse = useRef(false);
  const parallax = useRef(new THREE.Vector2());
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const reduced = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  const { nodeGeo, lineGeo, dustGeo } = useMemo(
    () => buildScene(mobile ? 38 : 72, mobile ? 900 : 2400),
    [mobile]
  );

  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uPixelRatio: { value: 1 },
      uMouse: { value: new THREE.Vector3(999, 999, 999) },
      uWaveOrigin: { value: new THREE.Vector3() },
      uWaveT: { value: 100 },
    }),
    []
  );

  const { dustMat, nodeMat, lineMat } = useMemo(() => {
    const additive = {
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    } as const;
    return {
      dustMat: new THREE.ShaderMaterial({
        ...additive,
        uniforms: { ...shared, uAmp: { value: 0.35 }, uBright: { value: 0.55 } },
        vertexShader: POINT_VERT,
        fragmentShader: POINT_FRAG,
      }),
      nodeMat: new THREE.ShaderMaterial({
        ...additive,
        uniforms: { ...shared, uAmp: { value: 0.25 }, uBright: { value: 1.0 } },
        vertexShader: POINT_VERT,
        fragmentShader: POINT_FRAG,
      }),
      lineMat: new THREE.ShaderMaterial({
        ...additive,
        uniforms: { ...shared, uAmp: { value: 0.25 } },
        vertexShader: LINE_VERT,
        fragmentShader: LINE_FRAG,
      }),
    };
  }, [shared]);

  /* cleanup GPU resources */
  useEffect(
    () => () => {
      [nodeGeo, lineGeo, dustGeo].forEach((g) => g.dispose());
    },
    [nodeGeo, lineGeo, dustGeo]
  );
  useEffect(
    () => () => {
      [dustMat, nodeMat, lineMat].forEach((m) => m.dispose());
    },
    [dustMat, nodeMat, lineMat]
  );

  /* pointer: window listeners so it works even under your hero content */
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
    };
    const down = (e: PointerEvent) => {
      update(e);
      if (m.active) clickPending.current = true;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") m.active = false;
    };
    const leave = () => {
      m.active = false;
    };

    window.addEventListener("pointermove", update, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("pointermove", update);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;

    const speed = reduced ? 0.25 : 1;
    const t = state.clock.elapsedTime * speed;
    const m = pointer.current;

    shared.uTime.value = t;
    shared.uPixelRatio.value = state.gl.getPixelRatio();

    /* intro: fade in + gentle scale-up */
    const k = Math.min(1, state.clock.elapsedTime / 2.4);
    const intro = 1 - Math.pow(1 - k, 3);
    shared.uIntro.value = intro;

    /* parallax follows the cursor */
    const ease = 1 - Math.exp(-delta * 3);
    parallax.current.x += ((m.active ? m.x : 0) - parallax.current.x) * ease;
    parallax.current.y += ((m.active ? m.y : 0) - parallax.current.y) * ease;

    const base = THREE.MathUtils.clamp(state.viewport.width / 11, 0.6, 1.25);
    g.scale.setScalar(base * (0.86 + 0.14 * intro));
    g.rotation.y = t * 0.04 + parallax.current.x * 0.28;
    g.rotation.x = Math.sin(t * 0.1) * 0.06 - parallax.current.y * 0.16;
    g.updateMatrixWorld();

    /* cursor -> network-local space (so rotation/scale don't break it) */
    if (m.active) {
      tmp.set((m.x * state.viewport.width) / 2, (m.y * state.viewport.height) / 2, 0);
      g.worldToLocal(tmp);
      if (!hasMouse.current) {
        smoothMouse.current.copy(tmp);
        hasMouse.current = true;
      } else {
        smoothMouse.current.lerp(tmp, 1 - Math.exp(-delta * 12));
      }
      shared.uMouse.value.copy(smoothMouse.current);
    } else {
      hasMouse.current = false;
      shared.uMouse.value.set(999, 999, 999);
    }

    /* shockwaves: auto + on click */
    sinceWave.current += delta;
    shared.uWaveT.value += delta * (reduced ? 0.4 : 1);

    if (clickPending.current && hasMouse.current) {
      shared.uWaveOrigin.value.copy(smoothMouse.current);
      shared.uWaveT.value = 0;
      sinceWave.current = 0;
    } else if (!reduced && sinceWave.current > 8) {
      shared.uWaveOrigin.value.set(0, 0, 0);
      shared.uWaveT.value = 0;
      sinceWave.current = 0;
    }
    clickPending.current = false;
  });

  return (
    <group ref={group}>
      <points geometry={dustGeo} material={dustMat} frustumCulled={false} />
      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} />
      <points geometry={nodeGeo} material={nodeMat} frustumCulled={false} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Export                                                              */
/* ------------------------------------------------------------------ */
export default function NodeGraph() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {/* soft colour depth behind the 3D layer */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 72% 38%, rgba(139,124,246,0.13), transparent 70%)," +
            "radial-gradient(50% 45% at 24% 66%, rgba(45,212,191,0.10), transparent 70%)",
        }}
      />
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 50 }}
        dpr={[1, 1.75]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}