// Static site generator (zero dependencies). Run: node build.mjs   (DEV=1 shows TODO markers)
import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const DEV = process.env.DEV === "1";
const j = (f) => JSON.parse(readFileSync(join(ROOT, "content", f), "utf8"));
const site = j("site.json");
const exp = j("experience.json");
const skills = j("skills.json");
const achievements = j("achievements.json");
const talks = j("talks.json");
const speaking = j("speaking.json");
const URL_BASE = (process.env.SITE_URL || site.url).replace(/\/$/, "");
const FORM = process.env.FORM_ENDPOINT || site.formEndpoint;
const TURNSTILE = process.env.TURNSTILE_SITE_KEY || site.turnstileSiteKey;
const ANALYTICS = process.env.ANALYTICS_DOMAIN || site.analyticsDomain;

const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BUILD_ID = Date.now().toString(36);
const svgFile = (p) => readFileSync(join(ROOT, p), "utf8");

/* ---------- icons ---------- */
const brand = (name) => svgFile(`assets/icons/${name}.svg`).replace("<svg ", '<svg aria-hidden="true" fill="currentColor" ');
const CAREER_START = new Date("2024-08-01");
const yearsPlus = (d = new Date()) => { const m = (d.getFullYear() - 2024) * 12 + d.getMonth() - 7 - (d.getDate() < 1 ? 1 : 0); const y = Math.floor(m / 6) / 2; return (Number.isInteger(y) ? y : y.toFixed(1)) + "+"; };
const ICON = {
  linkedin: brand("linkedin"), github: brand("github"), leetcode: brand("leetcode"), medium: `<img src="@@/assets/logos/medium-icon.png" alt="" width="22" height="14" style="width:22px;height:auto" />`, devto: brand("devdotto"),
  aws: brand("amazonaws"), docker: brand("docker"),
  grafana: `<img src="@@/assets/logos/grafana.svg" alt="" width="18" height="18" />`,
  mail: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
  download: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14"/></svg>`,
  arrow: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`,
  copy: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>`,
  pin: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
  grant: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 15 8.5l7 1-5 4.9 1.2 7L12 18l-6.2 3.4L7 14.4 2 9.5l7-1L12 2Z"/></svg>`,
  medal: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M8.5 9.5 6 3h4l2 4 2-4h4l-2.5 6.5"/></svg>`,
  users: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.6 3-6 7-6s7 2.4 7 6M17 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2.4.6 4 2.4 4 5.8"/></svg>`,
  briefcase: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/></svg>`,
  cert: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 9h8M8 13h5M9 17l-1 4 4-2 4 2-1-4"/></svg>`,
  code: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>`,
  star: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="m12 2 3 6.5 7 1-5 4.9 1.2 7L12 18l-6.2 3.4L7 14.4 2 9.5l7-1L12 2Z"/></svg>`,
  sun: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/></svg>`,
  moon: `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/></svg>`,
};
const linkIcon = (k) => ICON[k] || ICON.code;

// skill logo: coloured devicon files via <img>; monochrome simple-icons inlined so they follow the theme
const logo = (item) => {
  if (!item.logo) return `<span class="mono-ico" aria-hidden="true">${esc(item.n.replace(/[^A-Za-z]/g, "").slice(0, 2))}</span>`;
  if (item.inline) return `<span class="ico-inline">${svgFile("assets/logos/" + item.logo).replace("<svg ", '<svg aria-hidden="true" fill="currentColor" ')}</span>`;
  return `<img src="@@/assets/logos/${item.logo}" alt="" width="22" height="22" loading="lazy" />`;
};

/* ---------- build-time data ---------- */
async function getJson(url, headers = {}) {
  const r = await fetch(url, { headers: { "user-agent": "portfolio-build", ...headers }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(url + " " + r.status);
  return r;
}
async function loadBlog() {
  const fallback = j("blog-fallback.json");
  const cachePath = join(ROOT, "content", ".blog-cache.json");
  const posts = [];
  try {
    const arr = await (await getJson("https://dev.to/api/articles?username=rashi_dashore07&per_page=30")).json();
    for (const a of arr) posts.push({ title: a.title, url: a.url, date: a.published_at?.slice(0, 10), source: "Dev.to", tags: a.tag_list || [], excerpt: a.description || "", minutes: a.reading_time_minutes });
  } catch (e) { console.warn("! Dev.to fetch failed:", e.message); }
  try {
    const xml = await (await getJson("https://medium.com/feed/@dash.rashi07")).text();
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const it = m[1], pick = (re) => (it.match(re) || [])[1] || "";
      const strip = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, "").trim();
      const content = strip(pick(/<content:encoded>([\s\S]*?)<\/content:encoded>/));
      const text = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      posts.push({
        title: strip(pick(/<title>([\s\S]*?)<\/title>/)),
        url: strip(pick(/<link>([\s\S]*?)<\/link>/)).split("?")[0],
        date: new Date(strip(pick(/<pubDate>([\s\S]*?)<\/pubDate>/))).toISOString().slice(0, 10),
        source: "Medium",
        tags: [...it.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((c) => strip(c[1])),
        excerpt: text.slice(0, 170) + (text.length > 170 ? "…" : ""),
        minutes: Math.max(1, Math.round(text.split(" ").length / 220)),
      });
    }
  } catch (e) { console.warn("! Medium fetch failed:", e.message); }
  if (posts.length) writeFileSync(cachePath, JSON.stringify(posts, null, 2));
  let out = posts;
  if (!out.length && existsSync(cachePath)) out = JSON.parse(readFileSync(cachePath, "utf8"));
  if (!out.length) out = fallback;
  let aws = j("aws-builder-posts.json");
  try {
    const d = await (await getJson("https://api.builder.aws.com/cs/v2/articles/user/545cb0bd-6e72-44b9-a131-03a03d2a6175", { origin: "https://builder.aws.com" })).json();
    const fresh = (d.articles || []).filter((a) => a.status === "LIVE").map((a) => ({
      title: a.title, url: "https://builder.aws.com" + a.uri, date: new Date(a.lastPublishedAt || a.createdAt).toISOString().slice(0, 10),
      tags: a.tags || [], excerpt: (a.description || "").replace(/\s+/g, " ").trim().slice(0, 170) + ((a.description || "").length > 170 ? "…" : ""),
    }));
    if (fresh.length) { aws = fresh; writeFileSync(join(ROOT, "content", "aws-builder-posts.json"), JSON.stringify(fresh, null, 2)); }
  } catch (e) { console.warn("! AWS Builder fetch failed:", e.message); }
  out = [...out, ...aws.map((p) => ({ source: "AWS Builder", tags: [], excerpt: "", ...p }))];
  return out.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}
async function loadRepos() {
  try {
    const arr = await (await getJson("https://api.github.com/users/rashi07dashore/repos?per_page=100&sort=pushed", process.env.GITHUB_TOKEN ? { authorization: "Bearer " + process.env.GITHUB_TOKEN } : {})).json();
    const list = arr.filter((r) => !r.fork && !r.archived)
      .sort((a, b) => b.stargazers_count - a.stargazers_count || (b.pushed_at > a.pushed_at ? 1 : -1))
      .map((r) => ({ slug: slug(r.name), name: r.name, description: r.description, url: r.html_url, homepage: r.homepage, language: r.language, stars: r.stargazers_count, topics: r.topics || [] }));
    if (list.length) writeFileSync(join(ROOT, "content", ".repos-cache.json"), JSON.stringify(list, null, 2));
    return list;
  } catch (e) {
    console.warn("! GitHub fetch failed:", e.message);
    const c = join(ROOT, "content", ".repos-cache.json");
    return existsSync(c) ? JSON.parse(readFileSync(c, "utf8")) : [];
  }
}
const [posts, repos] = await Promise.all([loadBlog(), loadRepos()]);
console.log(`blog posts: ${posts.length} · repos: ${repos.length}`);

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" }) : "");

/* ---------- architecture diagrams (simplified, illustrative) ---------- */
function diagram(kind) {
  const box = (x, y, w, h, t, cls = "") => `<g class="dn ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle">${t}</text></g>`;
  const line = ([a, b, c, d]) => `<path class="flow" d="M${a} ${b} L${c} ${d}" marker-end="url(#ar)"/>`;
  const bar = (x, y, w, t) => `<g class="dl"><rect x="${x}" y="${y}" width="${w}" height="22" rx="6"/><text x="${x + w / 2}" y="${y + 15}" text-anchor="middle">${t}</text></g>`;
  const defs = `<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor"/></marker></defs>`;
  let body = "", label = "";
  if (kind === "rakuten") {
    label = "Simplified ROC to AWS migration architecture";
    body = [
      box(8, 100, 80, 40, "Clients"), box(120, 100, 100, 40, "Load balancer"), box(260, 85, 160, 70, "EKS / EC2 services", "hi"),
      box(480, 14, 150, 40, "Aurora MySQL"), box(480, 100, 150, 40, "ElastiCache (Redis)"), box(480, 186, 150, 40, "Kafka on AWS"),
      [[88, 120, 118, 120], [220, 120, 258, 120], [420, 105, 478, 36], [420, 120, 478, 120], [420, 135, 478, 206]].map(line).join(""),
      bar(260, 164, 160, "Pod + node autoscaling"), bar(8, 238, 622, "Observability · CI/CD with rollback"),
    ].join("");
  } else {
    label = "Simplified T&E platform architecture";
    body = [
      box(8, 95, 80, 40, "Client"), box(116, 80, 140, 70, "Reactive API (Vert.x)", "hi"), box(296, 80, 124, 70, "Async parallel dispatch"),
      box(480, 14, 140, 36, "Cleartrip"), box(480, 68, 140, 36, "MakeMyTrip"),
      box(296, 178, 124, 36, "Kafka events"), box(480, 178, 140, 36, "Consumers"), box(116, 178, 120, 36, "Redis cache"),
      [[88, 115, 114, 115], [256, 115, 294, 115], [420, 95, 478, 38], [420, 110, 478, 86], [330, 150, 330, 176], [420, 196, 478, 196], [176, 150, 176, 176]].map(line).join(""),
      bar(8, 238, 612, "Grafana dashboards · CloudWatch alarms · P50/P95/P99"),
    ].join("");
  }
  return `<figure class="diagram"><svg viewBox="0 0 640 266" role="img" aria-label="${label}">${defs}${body}</svg><figcaption>${label}. Illustrative, not an exact production topology.</figcaption></figure>`;
}

/* ---------- layout ---------- */
const NAV = [["Home", ""], ["About", "about/"], ["Experience", "experience/"], ["Skills", "skills/"], ["Projects", "projects/"], ["Talks", "talks/"], ["Blog", "blog/"], ["Achievements", "achievements/"], ["Contact", "contact/"]];
const pages = []; // for sitemap

function layout({ path, title, desc, body, depth = 0, jsonld = "", bodyClass = "", noindex = false }) {
  const P = "../".repeat(depth);
  const canonical = `${URL_BASE}/${path}`;
  const nav = NAV.map(([l, h]) => `<a href="${P}${h}"${(h === "" ? path === "" : path.startsWith(h.replace(/\/$/, ""))) ? ' aria-current="page"' : ""}>${l}</a>`).join("");
  const socials = site.links.map((l) => `<a class="icon-link" href="${l.url}" target="_blank" rel="me noopener" aria-label="${l.label}" title="${l.label}">${linkIcon(l.key)}</a>`).join("");
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<link rel="canonical" href="${canonical}" />
${noindex ? '<meta name="robots" content="noindex" />' : ""}
<meta name="theme-color" content="#070a10" />
<meta property="og:type" content="website" /><meta property="og:site_name" content="${site.name}" />
<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${canonical}" /><meta property="og:image" content="${URL_BASE}/${existsSync(join(ROOT, "public/og-image.png")) ? "og-image.png" : "assets/img/me.png"}" />
<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${esc(title)}" /><meta name="twitter:description" content="${esc(desc)}" />
<link rel="icon" href="${P}assets/img/favicon.svg" type="image/svg+xml" />
<link rel="stylesheet" href="${P}assets/css/style.css?v=${BUILD_ID}" />
${jsonld}
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"></div>
<header class="header">
  <div class="wrap header-in">
    <a class="brand" href="${P}" aria-label="${site.name} home"><span class="brand-mark">RD</span><span class="brand-name">${site.name}</span></a>
    <nav class="nav" id="nav" aria-label="Primary">${nav}</nav>
    <div class="header-actions">
      <a class="btn btn-sm btn-ghost hide-sm" href="${P}resume.pdf" download data-track="resume">${ICON.download}<span>Resume</span></a>
      <button class="icon-btn burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="nav"><i></i><i></i><i></i></button>
    </div>
  </div>
</header>
<main id="main">${body}</main>
<footer class="footer">
  <div class="wrap footer-in">
    <div>
      <p class="footer-name">${site.name}</p>
      <p class="muted">${esc(site.title)}</p>
      <p><a href="mailto:${site.email}">${site.email}</a></p>
    </div>
    <div class="socials">${socials}</div>
    <p class="muted small">&copy; ${new Date().getFullYear()} ${site.name}.</p>
  </div>
</footer>
<script src="${P}assets/js/main.js?v=${BUILD_ID}" defer></script>
${ANALYTICS ? `<script defer data-domain="${ANALYTICS}" src="https://plausible.io/js/script.js"></script>` : ""}
</body>
</html>`.replaceAll("@@/", P);
  const out = path === "404.html" ? "404.html" : join(path, "index.html");
  mkdirSync(join(ROOT, dirname(out)), { recursive: true });
  writeFileSync(join(ROOT, out), html);
  if (!noindex) pages.push(path);
}

/* ---------- shared fragments ---------- */
const orgLogo = (e) => (e.logo ? `<img class="org-logo" src="@@/assets/img/logos/${e.logo}" alt="" width="44" height="44" loading="lazy" />` : "");
const chips = (arr) => `<ul class="tags">${arr.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const badge = (b) => `<li class="badge"><span class="badge-ico">${ICON[b.icon]}</span><span>${esc(b.label)}</span></li>`;
const head = (eyebrow, h, sub = "") => `<header class="sec-head reveal"><p class="eyebrow">${eyebrow}</p><h1>${h}</h1>${sub ? `<p class="lede">${sub}</p>` : ""}</header>`;
const h2head = (eyebrow, h, sub = "") => `<header class="sec-head reveal"><p class="eyebrow">${eyebrow}</p><h2>${h}</h2>${sub ? `<p class="lede">${sub}</p>` : ""}</header>`;
const postCard = (p) => `<a class="card post reveal" href="${p.url}" target="_blank" rel="noopener" data-title="${esc(p.title.toLowerCase())}" data-source="${p.source}" data-tags="${esc((p.tags || []).join(",").toLowerCase())}">
  <div class="post-meta"><span class="src src-${slug(p.source)}">${p.source === "Medium" ? `<img class="src-logo" src="@@/assets/logos/medium-wordmark.png" alt="Medium" height="14" />` : p.source}</span><span>${fmtDate(p.date)}</span>${p.minutes ? `<span>${p.minutes} min read</span>` : ""}</div>
  <h3>${esc(p.title)}</h3><p class="muted">${esc(p.excerpt)}</p>${(p.tags || []).length ? chips(p.tags.slice(0, 4)) : ""}
  <span class="more">Read on ${p.source} ${ICON.arrow}</span></a>`;

function roleCard(r, open = true) {
  const bullets = r.bullets.map((b) => `<li>${esc(b.text)} ${b.sub ? `<ul>${b.sub.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}</li>`).join("");
  return `<article class="card role reveal" id="${r.id}"><details${open ? " open" : ""}>
    <summary><div class="role-top"><div>${r.logo ? `<span class="co-logo${r.logoBare ? ' bare' : ''}"><img src="@@/assets/img/logos/${r.logo}" alt="${esc(r.company)} logo" height="30" loading="lazy" /></span>` : ""}<h3>${esc(r.title)} <span class="at">@ ${esc(r.company)}</span></h3><p class="muted">${esc(r.location)}</p></div><p class="dates mono">${esc(r.dates)}${r.duration ? ` · ${r.duration}` : ""}</p></div></summary>
    <p class="role-sum">${esc(r.summary)}</p><ul class="bullets">${bullets}</ul>${chips(r.tags)}
    <details class="arch"><summary>View architecture</summary>${diagram(r.diagram)}</details>
  </details></article>`;
}

/* ---------- pages ---------- */
// HOME
{
  const jsonld = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: "Software Engineer II", url: URL_BASE, email: site.email,
    image: `${URL_BASE}/assets/img/me.png`, description: site.tagline,
    worksFor: { "@type": "Organization", name: "Rakuten" }, alumniOf: { "@type": "CollegeOrUniversity", name: "Devi Ahilya Vishwavidyalaya (DAVV)" },
    knowsAbout: ["Java", "Kotlin", "Apache Kafka", "Distributed Systems", "AWS", "Microservices", "Fintech Payments"], sameAs: site.links.map((l) => l.url),
  })}</script>`;
  const stats = site.stats.map((s) => `<li class="stat reveal"><b class="grad" data-count="${s.value}" data-prefix="${s.prefix || ""}" data-suffix="${esc(s.suffix)}">${s.prefix || ""}${s.value.toLocaleString("en-US")}${esc(s.suffix)}</b><span>${s.label}</span><em>${s.note}</em></li>`).join("");
  const feat = exp.roles.map((r) => `<a class="card feat reveal tilt" href="experience/#${r.id}">${r.logo ? `<span class="co-logo${r.logoBare ? ' bare' : ''}"><img src="@@/assets/img/logos/${r.logo}" alt="${esc(r.company)} logo" height="30" loading="lazy" /></span>` : ""}<p class="mono dates">${r.dates}</p><h3>${r.title}</h3><p class="at">${r.company} · ${r.location.split(",")[0]}</p><p class="muted">${esc(r.summary.split(". ")[0])}.</p>${chips(r.tags.slice(0, 6))}<span class="more">Full experience ${ICON.arrow}</span></a>`).join("");
  const projects = repos.length
    ? repos.slice(0, 3).map((p) => `<a class="card reveal tilt" href="${p.url}" target="_blank" rel="noopener"><p class="mono dates">${p.language || "Repository"}</p><h3>${esc(p.name)}</h3><p class="muted">${esc(p.description || "Public repository on GitHub.")}</p><span class="more">View on GitHub ${ICON.arrow}</span></a>`).join("")
    : `<div class="card empty reveal"><h3>Projects coming soon</h3><p class="muted">Public work is on GitHub in the meantime.</p><a class="btn btn-ghost" href="${site.links[1].url}" target="_blank" rel="noopener">${ICON.github} GitHub</a></div>`;
  const mq = skills.marquee.map((f) => `<img src="assets/logos/${f}" alt="" height="34" loading="lazy" />`).join("");
  const body = `
<section class="hero">
  <canvas id="net" aria-hidden="true"></canvas>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="pill reveal"><span class="live"></span> Software Engineer II · Rakuten, Bengaluru</p>
      <h1 class="hero-h reveal">Hi, I'm <span class="grad">${site.name}</span>.</h1>
      <p class="typed reveal" aria-live="off"><span class="mono">&gt; </span><span id="typed" data-words='${JSON.stringify(["Backend Software Engineer", "Java · Kotlin · Vert.x", "Apache Kafka · Event-Driven Systems", "Fintech Payments at Scale", "Docker Captain", "Grafana Champion", "AWS Community Builder"])}'>Backend Software Engineer</span></p>
      <p class="lede reveal">${site.tagline}</p>
      <p class="avail reveal">${site.availability}</p>
      <div class="cta reveal">
        <a class="btn btn-primary magnetic" href="contact/">Contact me ${ICON.arrow}</a>
        <a class="btn btn-ghost magnetic" href="resume.pdf" download data-track="resume">${ICON.download} Resume</a>
        <a class="icon-link" href="${site.links[1].url}" target="_blank" rel="me noopener" aria-label="GitHub">${ICON.github}</a>
        <a class="icon-link" href="${site.links[0].url}" target="_blank" rel="me noopener" aria-label="LinkedIn">${ICON.linkedin}</a>
      </div>
    </div>
    <div class="hero-photo reveal">
      <div class="photo-ring"><img src="assets/img/me.png" alt="Portrait of Rashi Dashore, backend software engineer" width="420" height="525" fetchpriority="high" /></div>
      <span class="float f1">${ICON.docker}<b>Docker Captain</b></span>
      <span class="float f2">${ICON.aws}<b>AWS Community Builder</b></span>
      <span class="float f3"><img src="assets/logos/grafana.svg" alt="" width="18" height="18" /><b>Grafana Champion</b></span>
    </div>
  </div>
</section>
<div class="marquee" aria-label="Core technologies"><div class="track">${mq}${mq}</div></div>
<section class="sec wrap"><ul class="stats">${stats}</ul></section>
<section class="sec wrap">
  <ul class="badges reveal">${site.badges.map(badge).join("")}</ul>
</section>
<section class="sec wrap">${h2head("Experience", "Where I build", "Production payment platforms and enterprise systems, at scale.")}<div class="grid-2">${feat}</div></section>
<section class="sec wrap">${h2head("Projects", "Featured work")}<div class="grid-3">${projects}</div><p class="center reveal"><a class="btn btn-ghost" href="projects/">All projects ${ICON.arrow}</a></p></section>
<section class="sec wrap">${h2head("Writing", "Latest from the blog", "Dev.to and Medium, merged.")}<div class="grid-3">${posts.slice(0, 3).map(postCard).join("")}</div><p class="center reveal"><a class="btn btn-ghost" href="blog/">All posts ${ICON.arrow}</a></p></section>
<section class="sec wrap"><div class="cta-band reveal"><h2>Let's build something <span class="grad">reliable</span>.</h2><p>Hiring for a backend, platform or distributed systems role, or inviting me to speak? I reply fast.</p><div class="cta"><a class="btn btn-primary magnetic" href="contact/">Get in touch ${ICON.arrow}</a><a class="btn btn-ghost magnetic" href="contact/?subject=Speaking">Invite me to speak</a></div></div></section>`;
  layout({ path: "", title: "Rashi Dashore | Backend Software Engineer (Java, Kafka, AWS, Payments)", desc: "Rashi Dashore is a backend software engineer (Software Engineer II, Rakuten Pay) building high-throughput payment systems with Java, Kotlin, Kafka and AWS. Docker Captain, Grafana Champion and AWS Community Builder.", body, jsonld, bodyClass: "home" });
}

// ABOUT
{
  const edu = exp.education.map((e) => `<li class="card reveal">${orgLogo(e)}<p class="mono dates">${e.dates}</p><h3>${e.degree}</h3><p>${e.school}</p>${e.note ? `<p class="muted">${e.note}</p>` : ""}</li>`).join("");
  const body = `<div class="wrap">${head("About", "Backend engineer, community builder")}
<div class="about-grid">
  <div class="reveal"><div class="photo-ring sm about-photo"><img src="@@/assets/img/about-docker.jpg" alt="Rashi Dashore presenting in front of the Docker logo as a Docker Captain" width="1100" height="1465" loading="lazy" /></div></div>
  <div class="prose reveal">
    <p>Backend engineer with <span data-years-since="2024-08-01">${yearsPlus()}</span> years of production experience building high-throughput payment systems, reactive microservices and event-driven distributed architectures. At Rakuten Payments I build and scale microservices for Rakuten Pay, one of Japan's largest digital payment platforms. Before that, at Dice, I engineered reactive Java and Vert.x APIs serving 50+ enterprise clients across APAC.</p>
    <p>As a Docker Captain, Grafana Champion and AWS Community Builder, I help engineers adopt cloud-native and containerization practices. I treat developer experience as a first-class engineering concern, not an afterthought.</p>
    <ul class="badges">${site.badges.map(badge).join("")}</ul>
  </div>
</div>
<section class="sec">${h2head("Approach", "How I work, in short")}<ul class="how">${site.howIWork.map((h, i) => `<li class="card reveal"><span class="num mono">0${i + 1}</span><p>${h}</p></li>`).join("")}</ul></section>
<section class="sec">${h2head("Education", "Education")}<figure class="campus reveal"><img src="@@/assets/img/iips-campus.jpg" alt="International Institute of Professional Studies (IIPS), DAVV campus, Indore" loading="lazy" /><figcaption>IIPS, Devi Ahilya Vishwavidyalaya, Indore</figcaption></figure><ul class="grid-2 plain">${edu}</ul></section>
<section class="sec">${h2head("Community & leadership", "Beyond the code", "Docker Captain · Grafana Champion · AWS Community Builder · open-source program leadership.")}
<ul class="grid-3 plain">
  <li class="card reveal"><div class="org-logos"><img class="org-logo" src="@@/assets/img/logos/winter-of-blockchain.png" alt="" width="44" height="44" loading="lazy" /></div><h3>Winter of Blockchain</h3><p class="mono dates">Program Manager · 2024</p><p class="muted">Led 1,500+ contributors and 200+ mentors across distributed open-source blockchain projects.</p></li>
  <li class="card reveal"><div class="org-logos"><img class="org-logo" src="@@/assets/img/logos/placement-cell.png" alt="" width="44" height="44" loading="lazy" /></div><h3>DAVV Placement Cell</h3><p class="mono dates">Coordinator · 2022 – 2025</p><p class="muted">Liaison between HR teams and 1,000+ students for campus placement drives.</p></li>
  <li class="card reveal"><div class="org-logos"><img class="org-logo" src="@@/assets/img/logos/girlscript.png" alt="" width="44" height="44" loading="lazy" /><img class="org-logo" src="@@/assets/img/logos/codess-cafe.png" alt="" width="44" height="44" loading="lazy" /></div><h3>Open-source mentoring</h3><p class="mono dates">GirlScript · Codess.Cafe · 2024</p><p class="muted">Mentor at GirlScript Summer of Code; mentee at Codess.Cafe.</p></li>
</ul></section>
<section class="sec">${h2head("Languages", "Languages")}<ul class="langs reveal">${site.languages.map((l) => `<li><b>${l.name}</b><span>${l.level}</span></li>`).join("")}</ul></section></div>`;
  layout({ path: "about", depth: 1, title: "About Rashi Dashore | Backend Engineer, Docker Captain, Grafana Champion, AWS Community Builder", desc: `Backend engineer with ${yearsPlus()} years building high-throughput payment systems, reactive microservices and event-driven architectures. Docker Captain, Grafana Champion and AWS Community Builder. MCA Silver Medalist and BCA Gold Medalist (DAVV).`, body });
}

// EXPERIENCE
{
  const earlier = exp.earlier.map((e) => `<li class="card slim reveal"><div class="role-top"><div class="who">${orgLogo(e)}<div><h3>${e.role}</h3><p class="at">${e.org}</p></div></div><p class="dates mono">${e.dates}</p></div><p class="muted">${e.text}</p></li>`).join("");
  const body = `<div class="wrap">${head("Experience", "Production experience", "Payments at Rakuten, enterprise travel &amp; expense at Dice.")}
<div class="timeline">${exp.roles.map((r) => roleCard(r)).join("")}</div>
<details class="more-exp reveal"><summary class="btn btn-ghost">More experience: earlier &amp; community roles</summary><ul class="plain stack">${earlier}</ul></details></div>`;
  layout({ path: "experience", depth: 1, title: "Experience | Rashi Dashore: Rakuten Pay, Dice, Kafka, Vert.x, AWS", desc: "Software Engineer II at Rakuten (payments, ROC to AWS migration, EKS, Aurora, ElastiCache) and SDE at Dice (Java, Vert.x, Kafka, 5M+ monthly requests, 60% P95 latency cut).", body });
}

// SKILLS
{
  const groups = skills.groups.map((g) => `<section class="skill-group reveal" data-group="${slug(g.name)}"><h2>${g.name}</h2><ul class="skill-grid">${g.items.map((i) => `<li class="skill" data-n="${esc(i.n.toLowerCase())}">${logo(i)}<span>${esc(i.n)}</span></li>`).join("")}</ul></section>`).join("");
  const filters = skills.groups.map((g) => `<button class="chip" data-filter="${slug(g.name)}">${g.name}</button>`).join("");
  const body = `<div class="wrap">${head("Skills", "Tech stack", "AI agents and LLM tooling on top of production backend engineering: Java, Kotlin, Kafka, AWS and cloud-native systems.")}
<div class="toolbar reveal"><label class="search"><span class="sr">Search skills</span><input id="skillSearch" type="search" placeholder="Search skills… e.g. Kafka" autocomplete="off" /></label></div>
<div id="skillGroups">${groups}</div><p class="empty-msg" id="skillEmpty" hidden>No skills match that search.</p></div>`;
  layout({ path: "skills", depth: 1, title: "Skills | Java, Kotlin, Kafka, Vert.x, AWS, Kubernetes | Rashi Dashore", desc: "Backend and distributed systems skills: Java, Kotlin, Vert.x, Spring Boot, Apache Kafka, MySQL, Aurora, Redis, AWS (EKS, EC2), Docker, Kubernetes, observability and LLM agents.", body });
}

// PROJECTS
{
  const tagsOf = (r) => [r.language, ...r.topics].filter(Boolean);
  const cards = repos.map((p) => `<a class="card reveal tilt" href="${p.url}" target="_blank" rel="noopener" data-tags="${esc(tagsOf(p).join(",").toLowerCase())}"><p class="mono dates">${esc(p.language || "Repository")}${p.stars ? ` · ${ICON.star.replace("<svg", '<svg class="star"')} ${p.stars}` : ""}</p><h3>${esc(p.name)}</h3><p class="muted">${esc(p.description || "Public repository on GitHub.")}</p>${chips(tagsOf(p).slice(0, 4))}<span class="more">View on GitHub ${ICON.arrow}</span></a>`).join("");
  const alltags = [...new Set(repos.flatMap(tagsOf))].slice(0, 8);
  const body = `<div class="wrap">${head("Projects", "Selected work", "Open-source and public repositories, pulled from GitHub at build time.")}
${repos.length ? `<div class="chips reveal" id="projFilters"><button class="chip on" data-filter="all">All</button>${alltags.map((t) => `<button class="chip" data-filter="${esc(t.toLowerCase())}">${esc(t)}</button>`).join("")}</div><div class="grid-3" id="projGrid">${cards}</div>`
      : `<div class="card empty reveal"><h3>Projects coming soon</h3><p class="muted">Case studies are being written. Browse public repositories on GitHub meanwhile.</p><a class="btn btn-primary" href="${site.links[1].url}" target="_blank" rel="noopener">${ICON.github} GitHub</a></div>`}
</div>`;
  layout({ path: "projects", depth: 1, title: "Projects | Rashi Dashore: Backend & Cloud Open Source", desc: "Public projects and open-source repositories by Rashi Dashore: backend, cloud, distributed systems and AI tooling.", body });
}

// TALKS
{
  const list = talks.map((t) => `<li class="card talk reveal">${t.image ? `<img class="talk-img" src="@@/${t.image}" alt="${esc(t.alt || t.title)}" loading="lazy" />` : ""}<div class="talk-body"><p class="mono dates">${t.date ? esc(t.date) + " · " : ""}${esc(t.role)}</p><h3>${esc(t.title)}</h3><p class="at">${esc(t.event)}</p><p class="muted">${esc(t.description)}</p>${t.tags ? chips(t.tags) : ""}${t.link ? `<a class="more" href="${t.link}" target="_blank" rel="noopener">Slides / video ${ICON.arrow}</a>` : ""}</div></li>`).join("");
  const body = `<div class="wrap">${head("Talks", "Talks &amp; community sessions", "Docker Captain · Grafana Champion · AWS Community Builder: cloud-native, containers, observability and backend engineering.")}
${talks.length ? `<ul class="talk-list plain">${list}</ul>` : `<div class="card empty reveal"><h3>Talks coming soon</h3><p class="muted">Organizing a meetup, conference or workshop? I'd love to speak about containers, AWS and event-driven backends.</p></div>`}
<section class="speaking reveal"><h2>Speaking &amp; events</h2><p class="muted">Conferences, community days and meetups, as listed on my <a class="more" href="${speaking.profile}" target="_blank" rel="noopener">Sessionize profile ${ICON.arrow}</a></p><ul class="moments plain">${(speaking.photos || []).map((ph) => `<li class="reveal"><figure><img src="@@/${ph.src}" alt="${esc(ph.alt)}" loading="lazy"${ph.pos ? ` style="object-position:${ph.pos}"` : ""} /><figcaption>${esc(ph.caption)}</figcaption></figure></li>`).join("")}</ul><ul class="events plain">${speaking.events.map((e) => `<li class="card event"><p class="mono dates">${esc(e.date)}</p><h3>${e.url ? `<a href="${e.url}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name)}</h3>${e.session ? `<p class="at">${esc(e.session)}</p>` : ""}${e.location ? `<p class="muted small">${ICON.pin} ${esc(e.location)}</p>` : ""}</li>`).join("")}</ul></section>
<div class="cta-band reveal"><h2>Invite me to <span class="grad">speak</span></h2><p>From containers and cloud to AI agents and observability: how distributed systems, payments engineering and great developer experience come together in production.</p><a class="btn btn-primary magnetic" href="@@/contact/?subject=Speaking">Invite me to speak ${ICON.arrow}</a></div></div>`;
  layout({ path: "talks", depth: 1, title: "Talks | Rashi Dashore: Docker Captain, Grafana Champion & AWS Community Builder", desc: "Talks, workshops and community sessions by Rashi Dashore on containers, AWS and backend engineering. Invite me to speak.", body });
}

// BLOG
{
  const tags = [...new Set(posts.flatMap((p) => p.tags || []).map((t) => t.toLowerCase()))].slice(0, 10);
  const body = `<div class="wrap">${head("Blog", "Writing", "")}
<div class="toolbar reveal"><label class="search"><span class="sr">Search posts</span><input id="postSearch" type="search" placeholder="Search posts…" autocomplete="off" /></label>
<div class="chips" id="postFilters"><button class="chip on" data-filter="all">All</button>${[...new Set(posts.map((p) => p.source))].map((src) => `<button class="chip" data-source="${src}">${src}</button>`).join("")}</div></div>
<div class="grid-3" id="postGrid">${posts.map(postCard).join("")}</div><p class="empty-msg" id="postEmpty" hidden>No posts match.</p></div>`;
  layout({ path: "blog", depth: 1, title: "Blog | Rashi Dashore: Docker, AWS, Backend Engineering, Open Source", desc: "Articles by Rashi Dashore from Dev.to and Medium on Docker, AWS, backend engineering and open source.", body });
}

// ACHIEVEMENTS
{
  const cards = achievements.map((a) => `<li class="card reveal tilt">${a.logo ? `<span class="ach-logo"><img src="@@/${a.logo}" alt="" loading="lazy" /></span>` : `<span class="ach-ico">${ICON[a.icon] || ICON.star}</span>`}<p class="mono dates">${a.year || "&nbsp;"}</p><h3>${a.title}</h3><p class="muted">${a.text}</p>${a.link ? `<a class="more" href="${a.link}" target="_blank" rel="noopener">${a.linkLabel || "View profile"} ${ICON.arrow}</a>` : ""}</li>`).join("");
  const body = `<div class="wrap">${head("Achievements", "Recognition &amp; impact")}<ul class="grid-3 plain">${cards}</ul></div>`;
  layout({ path: "achievements", depth: 1, title: "Achievements | Docker Captain, Grafana Champion, AWS Community Builder, MCA Silver Medalist", desc: "Docker Captain, Grafana Champion, AWS Community Builder, 2x AWS Builders Welcome Grant recipient, MCA Silver Medalist (DAVV 2025, 9.21 CGPA), BCA Gold Medalist (DAVV 2023), led 1,500+ contributors.", body });
}

// CONTACT
{
  const soc = site.links.map((l) => `<li><a href="${l.url}" target="_blank" rel="me noopener">${linkIcon(l.key)}<span>${l.label}</span></a></li>`).join("");
  const body = `<div class="wrap">${head("Contact", "Let's talk", "Job opportunities, collaboration, speaking, mentorship.")}
<div class="contact-grid">
<form class="card form reveal" id="contactForm" novalidate action="${esc(FORM || "mailto:" + site.email)}" method="post" data-endpoint="${esc(FORM)}" data-email="${site.email}">
  <div class="field"><label for="name">Name <b>*</b></label><input id="name" name="name" autocomplete="name" required /><p class="err" data-for="name"></p></div>
  <div class="field"><label for="email">Email <b>*</b></label><input id="email" name="email" type="email" autocomplete="email" required /><p class="err" data-for="email"></p></div>
  <div class="field"><label for="subject">Subject</label><select id="subject" name="subject"><option>Job opportunity</option><option>Collaboration</option><option>Speaking/Talk</option><option>Mentorship</option><option>Other</option></select></div>
  <div class="field"><label for="company">Company <span class="muted">(optional)</span></label><input id="company" name="company" autocomplete="organization" /></div>
  <div class="field" id="roleField"><label for="role">Role / location <span class="muted">(optional)</span></label><input id="role" name="role" placeholder="e.g. Backend Engineer, Dublin" /></div>
  <div class="field"><label for="message">Message <b>*</b></label><textarea id="message" name="message" rows="6" minlength="20" required></textarea><p class="err" data-for="message"></p></div>
  <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
  ${TURNSTILE ? `<div class="cf-turnstile" data-sitekey="${esc(TURNSTILE)}"></div><script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>` : ""}
  <label class="check"><input type="checkbox" name="consent" id="consent" required /> <span>I agree to be contacted at this email.</span></label><p class="err" data-for="consent"></p>
  <button class="btn btn-primary" type="submit" id="send"><span>Send message</span> ${ICON.arrow}</button>
  <p class="status" id="status" role="status" aria-live="polite"></p>
  ${FORM ? "" : `<p class="muted small">No form backend is configured yet; submitting opens your email app.</p>`}
</form>
<aside class="side reveal">
  <div class="card"><h2>Direct</h2>
    <p class="copyrow"><a href="mailto:${site.email}">${site.email}</a><button class="icon-btn" id="copyEmail" aria-label="Copy email address" data-email="${site.email}">${ICON.copy}</button></p>
    <p>${ICON.pin.replace("<svg", '<svg class="inl"')} ${site.location}</p>
    <p class="muted">${site.availability}</p>
    <a class="btn btn-ghost" href="@@/resume.pdf" download data-track="resume">${ICON.download} Download resume</a>
  </div>
  <div class="card"><h2>Elsewhere</h2><ul class="social-list plain">${soc}</ul></div>
</aside></div></div>`;
  layout({ path: "contact", depth: 1, title: "Contact Rashi Dashore | Hire a Backend Engineer", desc: "Contact Rashi Dashore for backend, platform and distributed systems roles, collaboration, speaking and mentorship.", body });
}

// 404
layout({ path: "404.html", depth: 0, noindex: true, title: "Page not found | Rashi Dashore", desc: "Page not found.", body: `<div class="wrap center nf"><p class="mono grad big">404</p><h1>That route returned no content.</h1><p class="lede">The page you're looking for doesn't exist. Try one of these:</p><div class="cta">${NAV.slice(0, 5).map(([l, h]) => `<a class="btn btn-ghost" href="/${h}">${l}</a>`).join("")}</div></div>` });

/* ---------- static files ---------- */
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${URL_BASE}/${p}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${URL_BASE}/sitemap.xml\n`);
writeFileSync(join(ROOT, "assets/img/favicon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0b1220"/><text x="32" y="43" font-family="monospace" font-weight="700" font-size="30" text-anchor="middle" fill="#2dd4bf">RD</text></svg>`);
if (existsSync(join(ROOT, "public"))) for (const f of readdirSync(join(ROOT, "public"))) cpSync(join(ROOT, "public", f), join(ROOT, f), { recursive: true });
if (!existsSync(join(ROOT, "resume.pdf"))) console.warn("! resume.pdf missing: add public/resume.pdf (the Resume buttons 404 until then)");
console.log(`built ${pages.length} pages${DEV ? " (DEV)" : ""}`);
