import * as si from "simple-icons";
import { getIconData, iconToSVG, iconToHTML } from "@iconify/utils";
import devicon from "@iconify-json/devicon/icons.json";
import logos from "@iconify-json/logos/icons.json";

export const dynamic = "force-dynamic";

const norm = (s: string) => s.toLowerCase().replace(/\+/g, "plus").replace(/&/g, "and").replace(/[^a-z0-9]/g, "");

// ඔයාගේ original Skills code එකේ colours (key = norm(නම))
const ORIGINAL: Record<string, string> = {
  react: "#61DAFB", reactjs: "#61DAFB", nextjs: "#FFFFFF", typescript: "#3178C6", javascript: "#F7DF1E",
  tailwindcss: "#38BDF8", threejs: "#FFFFFF", framermotion: "#FF0055", framer: "#FF0055", redux: "#764ABC", zustandredux: "#764ABC",
  nodejs: "#5FA04E", express: "#FFFFFF", expressjs: "#FFFFFF", php: "#777BB4", python: "#3776AB",
  mongodb: "#47A248", postgresql: "#4169E1", postgres: "#4169E1", mysql: "#4479A1", prisma: "#FFFFFF",
  firebase: "#FFCA28", firestore: "#FFCA28", flutter: "#02569B", dart: "#0175C2", jwtoauth: "#D63AFF", jwt: "#D63AFF",
  docker: "#2496ED", git: "#F05032", gitgithub: "#F05032", github: "#FFFFFF", vercel: "#FFFFFF", postman: "#FF6C37",
  figma: "#F24E1E", linux: "#FCC624", cicd: "#2088FF", githubactions: "#2088FF",
  apacheairflow: "#017CEE", airflow: "#017CEE", pyspark: "#E25A1C", spark: "#E25A1C", streamlit: "#FF4B4B",
  geminiapi: "#4285F4", gemini: "#4285F4", jenkins: "#D24939", jenkinscicd: "#D24939",
  pandas: "#8B7CF6",
};

// නිවැරදි simple-icons export එකටම pin කරන ඒවා (original react-icons වල තිබුණු icon එකම)
const PIN: Record<string, string> = { express: "siExpress", expressjs: "siExpress" };

const ALIASES: Record<string, string | string[]> = {
  framermotion: ["framer", "framermotion"], vscode: ["visualstudiocode", "vscode"], visualstudiocode: ["visualstudiocode", "vscode"],
  jwtoauth: "jsonwebtokens", jwt: "jsonwebtokens", oauth: ["auth0", "oauth"],
  cicd: "githubactions", cicdpipeline: "githubactions", zustandredux: "redux", gitgithub: "git",
  postgres: "postgresql", mongo: "mongodb", k8s: "kubernetes", js: "javascript", ts: "typescript",
  reactjs: "react", reactnative: "react", nodejs: ["nodedotjs", "nodejs"], nextjs: ["nextdotjs", "nextjs"],
  threejs: ["threedotjs", "threejs"], expressjs: "express", vuejs: ["vuedotjs", "vuejs"], vue: ["vuedotjs", "vuejs"],
  nuxtjs: ["nuxtdotjs", "nuxt"], pyspark: "apachespark", spark: "apachespark", airflow: "apacheairflow",
  kafka: "apachekafka", powerbi: "microsoftpowerbi", aws: ["amazonwebservices", "aws"], amazonwebservices: ["amazonwebservices", "aws"],
  s3: "awss3", amazons3: "awss3", ec2: "awsec2", amazonec2: "awsec2", rds: "awsrds", lambda: "awslambda",
  gcp: "googlecloud", ml: "tensorflow",
  css3: ["css3", "css"], css: ["css3", "css"], html: "html5",
  gemini: ["googlegemini", "gemini"], geminiapi: ["googlegemini", "gemini"],
  googlecloudgeminiapi: "googlecloud", googlecloud: ["googlecloud"],
  chromedevtools: ["googlechrome", "chrome"], devtools: ["googlechrome", "chrome"], chrome: ["googlechrome", "chrome"],
  firestore: "firebase", firebasefirestore: "firebase", neon: "postgresql",
  dockercompose: "docker", jenkinscicd: "jenkins", gitlabci: "gitlab",
  tailwind: "tailwindcss", mui: ["mui", "materialui"], materialui: ["mui", "materialui"],
  sklearn: "scikitlearn", matplotlib: ["matplotlib", "plotly"],
  yfinance: "yahoo", socketio: ["socketdotio", "socketio"], dotnet: ["dotnet", "dotnetcore"],
  cpp: ["cplusplus", "cpp"], golang: "go",
  restfulapis: "restapi", restapi: "restapi", rest: "restapi", api: "restapi", apis: "restapi",
  analyticaltroubleshooting: "troubleshooting", crossfunctionalcollaboration: "collaboration", teamwork: "collaboration",
};

type Src = { get: (key: string, color?: string) => string | null; keys: string[]; label: (key: string) => string };

const siSvg = (i: any, color?: string) => {
  let fill = color;
  if (!fill) {
    const rgb = [0, 2, 4].map((o) => parseInt(i.hex.slice(o, o + 2), 16));
    fill = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 < 0.3 ? "#FFFFFF" : `#${i.hex}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="${fill}" d="${i.path}"/></svg>`;
};

// 1) simple-icons
const siMap = new Map<string, any>();
for (const i of Object.values(si) as any[]) {
  if (i && typeof i === "object" && i.slug && i.path) {
    siMap.set(norm(i.slug), i);
    if (!siMap.has(norm(i.title))) siMap.set(norm(i.title), i);
  }
}
const siSrc: Src = {
  keys: [...siMap.keys()],
  label: (k) => siMap.get(k)?.title ?? k,
  get(k, color) {
    const i = siMap.get(k);
    return i ? siSvg(i, color) : null;
  },
};

// 2) + 3) Iconify sets (devicon, logos)
function setSrc(set: any): Src {
  const best = new Map<string, { name: string; score: number }>();
  for (const name of Object.keys({ ...set.icons, ...(set.aliases || {}) })) {
    const base = norm(name.replace(/-(icon|wordmark|original|plain|line)(-wordmark)?$/, ""));
    const score = /-(icon|original|plain|line)$/.test(name) ? 1 : /wordmark/.test(name) ? 3 : 2;
    const cur = best.get(base);
    if (!cur || score < cur.score) best.set(base, { name, score });
  }
  const pretty = (n: string) =>
    n.replace(/-(icon|wordmark|original|plain|line)(-wordmark)?$/, "").split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  return {
    keys: [...best.keys()],
    label: (k) => pretty(best.get(k)!.name),
    get(k) {
      const hit = best.get(k);
      const data = hit && getIconData(set, hit.name);
      if (!data) return null;
      const r = iconToSVG(data, { height: "24" });
      let svg = iconToHTML(r.body, r.attributes).replace(/currentColor/g, "#C7CEDB");
      svg = svg.replace(/(fill|stroke)="(#[0-9a-f]{6}|#[0-9a-f]{3}|black)"/gi, (m, a, c) => {
        const h = c === "black" ? "000000" : c.slice(1).length === 3 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1);
        const l = (0.299 * parseInt(h.slice(0, 2), 16) + 0.587 * parseInt(h.slice(2, 4), 16) + 0.114 * parseInt(h.slice(4, 6), 16)) / 255;
        return l < 0.3 ? `${a}="#FFFFFF"` : m;
      });
      return svg;
    },
  };
}

// 4) Custom icons (library එකක නැති ඒවාට)
const CUSTOM: Record<string, { label: string; color: string; body: string }> = {
  restapi: { label: "REST API", color: "#2DD4BF", body: `<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>` },
  emailjs: { label: "EmailJS", color: "#F5A623", body: `<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>` },
  troubleshooting: { label: "Troubleshooting", color: "#2DD4BF", body: `<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>` },
  systemsthinking: { label: "Systems Thinking", color: "#8B7CF6", body: `<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>` },
  collaboration: { label: "Collaboration", color: "#F5A623", body: `<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>` },
  aws: { label: "AWS", color: "#FF9900", body: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>` },
  vscode: { label: "VS Code", color: "#007ACC", body: `<path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/>` },
  cloud: { label: "Cloud", color: "#4285F4", body: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>` },
};
const customSrc: Src = {
  keys: Object.keys(CUSTOM),
  label: (k) => CUSTOM[k].label,
  get(k) {
    const c = CUSTOM[k];
    return c ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${c.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${c.body}</svg>` : null;
  },
};

const SOURCES: Src[] = [siSrc, setSrc(devicon), setSrc(logos), customSrc];
const arr = (v?: string | string[]) => (v ? (Array.isArray(v) ? v : [v]) : []);

function lookup(name: string): string | null {
  const base = name.replace(/\(.*?\)/g, " ").trim();
  const inner = [...name.matchAll(/\((.*?)\)/g)].map((m) => m[1]);
  const fulls = [...new Set([norm(name), norm(base)])].filter(Boolean);
  const words = [base, ...inner].join(" ").split(/[\s/,&|()-]+/).filter(Boolean).map(norm).filter(Boolean);

  // pin කරපු icon (Express)
  for (const f of fulls) {
    const ex = PIN[f] && (si as any)[PIN[f]];
    if (ex) return siSvg(ex, ORIGINAL[f]);
  }

  // original colour
  const color = [...fulls, ...words].map((k) => ORIGINAL[k]).find(Boolean);

  const keys: string[] = [];
  for (const f of fulls) keys.push(...arr(ALIASES[f]), f);
  for (const w of words) keys.push(...arr(ALIASES[w]), w);

  // original colour තියෙනවා නම් simple-icons මුලින් (colour එක හරියටම වැටෙනවා)
  if (color) {
    for (const k of [...new Set(keys)]) { const svg = siSrc.get(k, color); if (svg) return svg; }
  }
  for (const k of [...new Set(keys)]) for (const s of SOURCES) { const svg = s.get(k); if (svg) return svg; }

  for (const full of fulls) {
    if (full.length < 4) continue;
    let pick: { s: Src; k: string } | null = null;
    for (const s of SOURCES) for (const k of s.keys) if (k.includes(full) && (!pick || k.length < pick.k.length)) pick = { s, k };
    if (pick) return pick.s.get(pick.k, pick.s === siSrc ? color : undefined);
  }
  return null;
}

// Dashboard search catalog
const CATALOG: { key: string; label: string }[] = [];
{
  const seen = new Set<string>();
  for (const src of SOURCES) for (const k of src.keys) if (!seen.has(k)) { seen.add(k); CATALOG.push({ key: k, label: src.label(k) }); }
}
function search(q: string) {
  const nq = norm(q);
  if (!nq) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  const hits = CATALOG.filter((c) => c.key.includes(nq))
    .sort((a, b) => Number(b.key.startsWith(nq)) - Number(a.key.startsWith(nq)) || a.key.length - b.key.length);
  for (const c of hits) {
    const k = norm(c.label);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c.label);
    if (out.length >= 60) break;
  }
  return out;
}

const cache = new Map<string, string | null>();

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  if (params.has("search")) return Response.json({ results: search(params.get("search") || ""), total: CATALOG.length });
  const name = (params.get("name") || "").trim().slice(0, 60);
  if (!name) return new Response("Bad request", { status: 400 });
  const key = norm(name);
  let svg = cache.get(key);
  if (svg === undefined) { svg = lookup(name); cache.set(key, svg); }
  if (!svg) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=600" } });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable" } });
}