"use client";

/**
 * Gargantua — physically-based black hole, Interstellar look
 *
 * Pass 1 (HDR, lower resolution): ray-march light through Schwarzschild spacetime
 *   - real lensing: disk's far side bends over the top / under the bottom of the shadow
 *   - thin accretion disk, black-body colour, gravitational redshift + Doppler beaming
 *   - soft disk thickness, photon-ring glow, lensed stars, faint Milky Way
 * Pass 2 (full resolution): film post-process
 *   - bloom, lens chromatic fringe, ACES tone map, vignette, film grain
 *
 * Camera is nearly edge-on like the film; cursor tilts it, slow orbit.
 * Capped at 30fps. Deps: three, @react-three/fiber, ./usePointer
 */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { usePointer } from "./usePointer";

const SHIFT = 0; // desktop only: + moves the black hole right (0 = centred)
const FPS = 30; // lower = lighter on the GPU
const MARCH_SCALE = 0.7; // ray-march resolution vs screen (lower = faster, softer)
const DPR: [number, number] = [1, 1.25]; // final (post) resolution

const VERT = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const MARCH = /* glsl */ `
uniform float uTime;
uniform float uIntro;
uniform float uShift;
uniform vec2  uRes;
uniform vec2  uMouse;

const float RIN  = 3.0;    // inner edge of the disk (ISCO), horizon radius = 1
const float ROUT = 11.0;   // outer edge
const float CAM  = 17.0;   // camera distance

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vn3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
        mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
        mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

/* ---------- sky ---------- */
vec3 stars(vec3 d) {
  vec3 col = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float sc = 55.0 + float(k) * 70.0;
    vec3 p = d * sc;
    vec3 i = floor(p) + float(k) * 17.0;
    vec3 f = fract(p) - 0.5;
    float h = hash13(i);
    vec3 off = (vec3(hash13(i + 3.1), hash13(i + 7.7), hash13(i + 11.3)) - 0.5) * 0.4;
    float s = step(0.94 + 0.02 * float(k), h) * (1.0 - smoothstep(0.0, 0.22, length(f - off)));
    vec3 tint = mix(vec3(1.0, 0.82, 0.65), vec3(0.65, 0.82, 1.0), hash13(i + 5.3));
    col += tint * s * s * (0.5 + 2.2 * pow(hash13(i + 19.0), 3.0));
  }
  return col;
}

vec3 milky(vec3 d) {
  vec3 ax = normalize(vec3(0.35, 0.85, 0.4));
  float x = dot(d, ax);
  float band = exp(-x * x * 14.0);
  float n = vn3(d * 3.0) * 0.55 + vn3(d * 8.0) * 0.3 + vn3(d * 20.0) * 0.15;
  float dust = smoothstep(0.4, 0.75, vn3(d * 5.0 + 3.0));
  vec3 tint = mix(vec3(1.0, 0.88, 0.75), vec3(0.7, 0.8, 1.0), vn3(d * 2.0 + 9.0));
  return tint * band * (0.015 + 0.10 * n * n) * (1.0 - 0.65 * dust);
}

/* ---------- accretion disk ---------- */
vec3 fire(float t) {
  vec3 c = mix(vec3(0.16, 0.015, 0.0), vec3(0.80, 0.20, 0.03), smoothstep(0.0, 0.35, t));
  c = mix(c, vec3(1.0, 0.50, 0.15), smoothstep(0.3, 0.6, t));
  c = mix(c, vec3(1.0, 0.78, 0.46), smoothstep(0.55, 0.85, t));
  c = mix(c, vec3(1.0, 0.93, 0.82), smoothstep(0.8, 1.05, t));
  c = mix(c, vec3(0.88, 0.93, 1.0), smoothstep(1.1, 1.5, t));
  return c;
}

float flux(float r) {              // thin-disk emissivity, brightest just outside the ISCO
  float rr = r / RIN;
  return 11.0 * pow(rr, -2.3) * (1.0 - 0.8 * inversesqrt(rr)) * (1.0 - smoothstep(ROUT - 4.5, ROUT, r));
}

float shiftG(vec3 q, vec3 rd) {    // gravitational redshift x Doppler (circular orbit)
  float rq = max(length(q.xz), 1.5);
  float vel = sqrt(0.5 / (rq - 1.0));
  vec3 tang = vec3(-q.z, 0.0, q.x) / rq;
  float cd = dot(tang, -rd);
  return sqrt(max(1.0 - 1.0 / rq, 0.0)) * sqrt(1.0 - vel * vel) / (1.0 - vel * cd);
}

float streak(float rq, float a) {
  vec3 s1 = vec3(cos(a), sin(a), 0.0) * 1.4 + vec3(0.0, 0.0, rq * 4.0);
  vec3 s2 = vec3(cos(a), sin(a), 0.0) * 2.6 + vec3(0.0, 0.0, rq * 9.0 + 4.0);
  vec3 s3 = vec3(cos(a), sin(a), 0.0) * 6.0 + vec3(0.0, 0.0, rq * 20.0 + 9.0);
  return vn3(s1) * 0.58 + vn3(s2) * 0.3 + vn3(s3) * 0.12;
}

vec3 diskShade(vec3 q, vec3 rd, out float alpha) {
  float rq = length(q.xz);
  float edge = smoothstep(RIN, RIN + 0.3, rq) * (1.0 - smoothstep(ROUT - 2.0, ROUT, rq));
  float om = pow(rq, -1.5);
  float ang = atan(q.z, q.x);

  const float T = 60.0;
  float ph1 = mod(uTime, T);
  float ph2 = mod(uTime + 0.5 * T, T);
  float w1 = 1.0 - abs(2.0 * ph1 / T - 1.0);
  float w2 = 1.0 - abs(2.0 * ph2 / T - 1.0);
  float n = w1 * streak(rq, ang - om * 1.2 * ph1) + w2 * streak(rq, ang - om * 1.2 * ph2);
  float pat = 0.6 + 0.65 * smoothstep(0.15, 0.85, n);

  float g = shiftG(q, rd);
  float dop = pow(clamp(g, 0.25, 1.8), 2.3);
  float temp = pow(RIN / rq, 0.9) * mix(1.0, g, 0.65) * 0.95;

  alpha = edge * clamp(0.5 + 0.4 * pat, 0.0, 0.95);
  return fire(temp) * flux(rq) * pat * dop;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float asp = uRes.x / uRes.y;
  uv *= max(1.0, 1.05 / asp);          // portrait screens: keep the hole inside the width
  uv.x -= uShift;

  // camera: nearly edge-on like the film, slow orbit, cursor tilts it
  float az = uTime * 0.02 + uMouse.x * 0.5;
  float elev = max(0.02, 0.085 + 0.02 * sin(uTime * 0.1) + uMouse.y * 0.12);
  vec3 ro = CAM * vec3(cos(elev) * sin(az), sin(elev), cos(elev) * cos(az));
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(rt, fw);

  vec3 p = ro;
  vec3 v = normalize(uv.x * rt + uv.y * up + 1.6 * fw);
  vec3 hv = cross(p, v);
  float h2 = dot(hv, hv);

  vec3 acc = vec3(0.0);
  float trans = 1.0;
  float glow = 0.0;
  bool esc = false;
  float jit = 0.5 + 0.5 * hash12(gl_FragCoord.xy);

  for (int i = 0; i < 240; i++) {
    float r2 = dot(p, p);
    float r = sqrt(r2);
    if (r < 1.0) break;
    if (r > 30.0 && dot(p, v) > 0.0) { esc = true; break; }

    float dt = clamp(0.05 * (r - 0.7), 0.02, 1.2);
    float rxz = length(p.xz);
    if (abs(p.y) < 1.2 && rxz < ROUT + 1.0) dt = min(dt, 0.22);
    if (i == 0) dt *= jit;

    float gg = (r - 1.5) * 9.0;
    glow += dt * exp(-gg * gg);

    // soft vertical thickness of the disk (gives the edge-on glow)
    float H = 0.10 + 0.045 * rxz;
    float hz = exp(-(p.y * p.y) / (H * H));
    if (hz > 0.02 && rxz > RIN && rxz < ROUT) {
      float g2 = shiftG(p, v);
      float dop2 = pow(clamp(g2, 0.25, 1.8), 2.3);
      float temp2 = pow(RIN / rxz, 0.9) * mix(1.0, g2, 0.65) * 0.95;
      acc += trans * fire(temp2) * flux(rxz) * dop2 * hz * dt * 0.10;
    }

    // light bending (Schwarzschild, midpoint step)
    vec3 a1 = -1.5 * h2 * p / (r2 * r2 * r);
    vec3 vm = normalize(v + a1 * dt * 0.5);
    vec3 pm = p + vm * dt * 0.5;
    float rm2 = dot(pm, pm);
    vec3 a2 = -1.5 * h2 * pm / (rm2 * rm2 * sqrt(rm2));
    vec3 nv = normalize(v + a2 * dt);
    vec3 np = p + normalize(v + nv) * dt;

    // crossing the disk plane
    if (p.y * np.y < 0.0) {
      vec3 q = mix(p, np, p.y / (p.y - np.y));
      float rq = length(q.xz);
      if (rq > RIN && rq < ROUT) {
        float al;
        vec3 c = diskShade(q, nv, al);
        acc += trans * al * c;
        trans *= 1.0 - al;
        if (trans < 0.01) break;
      }
    }
    p = np;
    v = nv;
  }

  vec3 bg = esc ? stars(v) + milky(v) : vec3(0.0);
  vec3 col = min(acc, vec3(14.0)) + trans * bg + vec3(1.0, 0.82, 0.55) * smoothstep(0.3, 2.0, glow) * 0.5;

  gl_FragColor = vec4(col, 1.0);
}
`;

const POST = /* glsl */ `
uniform sampler2D tHdr;
uniform vec2  uRes;
uniform float uIntro;

vec3 S(vec2 uv) { return texture2D(tHdr, uv).rgb; }
vec3 T(vec2 uv) { return min(max(S(uv) - 0.8, 0.0), vec3(3.0)); }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;

  // subtle lens chromatic fringe
  vec2 ca = (uv - 0.5) * 0.0018;
  vec2 px = 0.8 / vec2(textureSize(tHdr, 0));
  vec3 col = vec3(S(uv + ca).r, S(uv).g, S(uv - ca).b) * 0.5
           + 0.125 * (S(uv + px) + S(uv - px) + S(uv + vec2(px.x, -px.y)) + S(uv + vec2(-px.x, px.y)));

  // soft bloom: 4 radii x 12 directions
  vec3 bloom = vec3(0.0);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 0.5236 + 0.3;
    vec2 d = vec2(cos(a) / asp, sin(a));
    bloom += T(uv + d * 0.004) * 0.50 + T(uv + d * 0.012) * 0.38
           + T(uv + d * 0.035) * 0.26 + T(uv + d * 0.090) * 0.12;
  }
  bloom /= 12.0;
  col += bloom * 0.7;

  col = aces(col * 1.12);
  col = pow(col, vec3(1.0 / 2.2));
  col *= 1.0 - smoothstep(0.3, 0.95, length(uv - 0.5)) * 0.35;
  col += (hash12(gl_FragCoord.xy + 7.0) - 0.5) * 0.014;
  gl_FragColor = vec4(col * uIntro, 1.0);
}
`;

function Hole() {
  const pointer = usePointer();
  const gl = useThree((s) => s.gl);
  const m = useRef(new THREE.Vector2());

  const rig = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });
    const quad = new THREE.PlaneGeometry(2, 2);
    const base = { vertexShader: VERT, depthTest: false, depthWrite: false };
    const march = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: MARCH,
      uniforms: {
        uTime: { value: 0 },
        uShift: { value: 0 },
        uRes: { value: new THREE.Vector2(2, 2) },
        uMouse: { value: new THREE.Vector2() },
      },
    });
    const post = new THREE.ShaderMaterial({
      ...base,
      fragmentShader: POST,
      uniforms: {
        tHdr: { value: rt.texture },
        uRes: { value: new THREE.Vector2(2, 2) },
        uIntro: { value: 0 },
      },
    });
    const mk = (mat: THREE.ShaderMaterial) => {
      const mesh = new THREE.Mesh(quad, mat);
      mesh.frustumCulled = false;
      const scene = new THREE.Scene();
      scene.add(mesh);
      return scene;
    };
    return { rt, quad, march, post, camera: new THREE.Camera(), sceneA: mk(march), sceneB: mk(post) };
  }, []);

  useEffect(
    () => () => {
      rig.rt.dispose();
      rig.quad.dispose();
      rig.march.dispose();
      rig.post.dispose();
    },
    [rig]
  );

  /* priority 1 = we render ourselves (R3F skips its own render) */
  useFrame((s, dt) => {
    const pr = gl.getPixelRatio();
    const W = Math.max(2, Math.round(s.size.width * pr));
    const H = Math.max(2, Math.round(s.size.height * pr));
    const mw = Math.max(2, Math.round(W * MARCH_SCALE));
    const mh = Math.max(2, Math.round(H * MARCH_SCALE));
    if (rig.rt.width !== mw || rig.rt.height !== mh) rig.rt.setSize(mw, mh);

    const p = pointer.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 2);
    m.current.x += ((p.active ? p.x : 0) - m.current.x) * k;
    m.current.y += ((p.active ? p.y : 0) - m.current.y) * k;

    const t = s.clock.elapsedTime;
    const a = rig.march.uniforms;
    a.uTime.value = t;
    a.uRes.value.set(mw, mh);
    a.uMouse.value.copy(m.current);
    a.uShift.value = s.size.width > 900 ? SHIFT : 0;

    const b = rig.post.uniforms;
    b.uRes.value.set(W, H);
    b.uIntro.value = 1 - Math.pow(1 - Math.min(1, t / 2.5), 3);

    gl.setRenderTarget(rig.rt);
    gl.render(rig.sceneA, rig.camera);
    gl.setRenderTarget(null);
    gl.render(rig.sceneB, rig.camera);
  }, 1);

  return null;
}

/* render at a fixed fps instead of every display frame */
function Throttle() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const id = setInterval(() => invalidate(), 1000 / FPS);
    return () => clearInterval(id);
  }, [invalidate]);
  return null;
}

export default function Gargantua() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 bg-black">
      <Canvas dpr={DPR} frameloop="demand" gl={{ antialias: false }}>
        <Throttle />
        <Hole />
      </Canvas>
    </div>
  );
}