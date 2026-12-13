# Portfolio Website Spec: Rashi Dashore

Hand this file to Claude Code as the single source of truth. Build exactly what is described. Anything marked **[TODO: Rashi]** is content I have not provided: render a clean placeholder, never invent facts or numbers.

---

## 1. Goal and audience

**Goal:** A fast, polished personal site that makes recruiters and hiring managers in Ireland and the UAE (and globally) say "interview this person" within 30 seconds, and ranks for searches like "Rashi Dashore", "backend engineer Java Kafka payments".

**Primary audiences:** tech recruiters, engineering managers, conference/community organizers (Docker, AWS), fellow engineers reading blogs.

**Primary conversion:** contact form submission, resume download, LinkedIn click.

---

## 2. Identity (use verbatim)

- **Name:** Rashi Dashore
- **Title:** Software Engineer II, Backend / Distributed Systems / Fintech Payments
- **Employer:** Rakuten (Rakuten Pay / Rakuten Payments), Bengaluru, India
- **Email:** dash.rashi07@gmail.com
- **Tagline (hero):** "Backend engineer building high-throughput payment systems and event-driven distributed architectures."
- **Availability line:** "Open to backend, platform, distributed systems and cloud engineer roles. Relocation-ready to Ireland and the UAE; open to visa sponsorship discussions."
- **Badges:** Docker Captain, AWS Community Builder, 2x AWS Builders Welcome Grant Recipient, Silver Medalist (MCA, DAVV 2025, 9.21 CGPA, batch of 100+)

### Links (use everywhere: header/footer, contact page, JSON-LD `sameAs`)

```
LinkedIn   https://www.linkedin.com/in/rashi-dashore/
GitHub     https://github.com/rashi07dashore
LeetCode   https://leetcode.com/u/rashi_dashore/
AWS        https://builder.aws.com/community/@rashi07
Dev.to     https://dev.to/rashi_dashore07
Medium     https://medium.com/@dash.rashi07
```

---

## 3. Tech stack and architecture

- **Framework:** Astro (static output) with TypeScript, Tailwind CSS, and MDX content collections. Alternative if preferred: Next.js static export. Choose Astro unless there is a strong reason not to.
- **Content:** all data in `src/content/` as typed collections (JSON/MDX), no hardcoded copy in components.
- **Hosting:** AWS S3 + CloudFront (static) with a custom domain and HTTPS via ACM. Include a `deploy` script and a short `DEPLOY.md`.
- **Contact form backend:** see section 6.
- **Blog feed:** build-time fetch from the Dev.to API (`https://dev.to/api/articles?username=rashi_dashore07`) and Medium RSS (`https://medium.com/feed/@dash.rashi07`), merged and sorted by date, cached at build. Handle fetch failures gracefully (fall back to local data file). Optional local MDX posts too.
- **Analytics:** privacy-friendly (Plausible or Umami), optional, behind an env flag.
- **Quality bars:** Lighthouse 95+ on all four categories, WCAG AA, no layout shift, dark and light mode.

### Folder structure

```
src/
  content/
    experience/*.json      # one file per role
    projects/*.mdx
    talks/*.json
    achievements/*.json
    skills.json
    site.json              # name, tagline, links, availability
  components/              # Header, Footer, Hero, Timeline, SkillGrid, ProjectCard, BlogCard, ContactForm, ...
  layouts/Base.astro       # SEO tags, JSON-LD, theme
  pages/
    index.astro
    about.astro
    experience.astro
    skills.astro
    projects/index.astro, projects/[slug].astro
    talks.astro
    blog.astro
    achievements.astro
    contact.astro
    404.astro
public/
  resume.pdf               # [TODO: Rashi: add file]
  og-image.png
```

---

## 4. Design direction

- Clean, technical, confident. Not generic template-looking.
- Dark theme default with a light toggle. One accent color (suggest teal or amber), system-font stack or Inter plus a mono font (JetBrains Mono) for code and tags.
- Subtle motion only (fade-in on scroll, hover states). Respect `prefers-reduced-motion`.
- Sticky header with nav: Home, About, Experience, Skills, Projects, Talks, Blog, Achievements, Contact. Mobile hamburger menu.
- Persistent small CTAs: "Download Resume" and "Contact".
- Footer: all six social links as icons, email, copyright.

---

## 5. Pages

### 5.1 Home (`/`)

1. **Hero:** name, tagline, availability line, CTAs (Contact, Resume, GitHub, LinkedIn). Optional subtle animated architecture/event-flow graphic (SVG) representing services and a Kafka-style stream.
2. **Impact stats strip** (real numbers only): `5M+ monthly requests (Dice)` · `~1,500 QPS payment-path service (Rakuten)` · `60% reporting API latency cut` · `30% booking latency cut` · `50% faster incident resolution`
3. **Badges row:** Docker Captain, AWS Community Builder, AWS Builders Welcome Grant x2.
4. **Featured experience:** two cards (Rakuten, Dice) linking to /experience.
5. **Featured projects:** top 3 [TODO: Rashi].
6. **Latest writing:** 3 newest posts from the blog feed.
7. **Final CTA:** short contact prompt.

### 5.2 About (`/about`)

Use this copy:

> Backend engineer with 2+ years of production experience building high-throughput payment systems, reactive microservices and event-driven distributed architectures. At Rakuten Payments I build and scale microservices for Rakuten Pay, one of Japan's largest digital payment platforms. Before that, at Dice, I engineered reactive Java and Vert.x APIs serving 50+ enterprise clients across APAC.
>
> As a Docker Captain and AWS Community Builder, I help engineers adopt cloud-native and containerization practices. I treat developer experience as a first-class engineering concern, not an afterthought.

Also include:
- Short "How I work" section: ships in timezone-distributed teams (Tokyo and Bengaluru, JST/IST); observability-first; measures latency at P50/P95/P99.
- Education: MCA (Computer Engineering), IIPS, DAVV, Indore, Oct 2023 to May 2025, 9.21 CGPA, Silver Medalist. BCA (Computer Engineering), IIPS, DAVV, Oct 2020 to Jun 2023.
- Community and leadership strip (see Experience, "Community and leadership").
- Photo placeholder **[TODO: Rashi]**.
- Languages: English (professional working), Hindi (native/bilingual).

### 5.3 Experience (`/experience`)

Vertical timeline, newest first. Each role is an expandable card (company, title, dates, location, summary, bullets, tech tags). Full content in section 7.

### 5.4 Skills (`/skills`)

Grouped, searchable/filterable grid. Groups and items:

- **Languages:** Java, Kotlin, SQL, (add Python/JS if accurate **[TODO: Rashi]**)
- **Frameworks and runtimes:** Vert.x, Spring Boot
- **Distributed systems and messaging:** Apache Kafka, Event-Driven Architecture, Microservices, REST APIs, System Design, Async/Reactive programming
- **Data:** MySQL, Amazon Aurora MySQL, Redis, Amazon ElastiCache, query optimization, composite and covering indexes
- **Cloud and DevOps:** AWS (EKS, EC2, Aurora, ElastiCache, Auto Scaling, CloudWatch), Docker, Kubernetes, CI/CD, GitLab, Cloud migration
- **Observability:** Grafana, AWS CloudWatch, latency SLOs (P50/P95/P99), alerting
- **AI/LLM:** LLM agent workflows, tool integrations, Anthropic Claude, Claude Code, Claude Skills
- **Domains:** Fintech, payments, travel and expense (T&E) platforms
- **Certifications:** SQL (Basic), SQL (Advanced), CSS Skill Verification Test, Cloud Computing Software Architecture Patterns, Claude Code in Action

### 5.5 Projects (`/projects`, `/projects/[slug]`)

Card grid with filters by tag (Backend, Cloud, AI, Open Source). Each detail page: problem, role, architecture diagram placeholder, tech, outcome, links (GitHub/demo). **[TODO: Rashi]** to supply real projects. Suggested seeds (build as placeholder entries, clearly marked draft, only if Rashi confirms they are shareable):

1. LLM Jira + GitLab triage agent (Rakuten; describe generically, no internal details)
2. LLM unit-test generation agent (Rakuten; generic)
3. Async booking-integration pipeline concept write-up (generic, no proprietary code)
4. Open-source / GitHub repos pulled from the GitHub API at build time (pinned repos)

Important: no confidential employer code, architecture specifics or internal names beyond what is public on her LinkedIn.

### 5.5b Talks (`/talks`)

List of talks, workshops, meetups, community sessions: title, event, date, role, slides/video link, tags. **[TODO: Rashi]** to supply entries. Empty state: "Talks coming soon" with a prompt for organizers to contact her. Include a "Invite me to speak" CTA linking to the contact form with the topic preset to "Speaking".

### 5.6 Blog (`/blog`)

Unified feed of Dev.to and Medium posts (plus local MDX), with source badge, date, reading time, tags, and external links (canonical to original). Tag filter and search. Empty/failed-fetch state handled.

### 5.7 Achievements (`/achievements`)

Cards with icon, title, year, short description:
- Docker Captain
- AWS Community Builder
- 2x AWS Builders Welcome Grant Recipient
- Silver Medalist, MCA, DAVV 2025 (9.21 CGPA, batch of 100+)
- Led 1,500+ contributors and 200+ mentors (Winter of Blockchain)
- Centralised Placement Cell Coordinator, DAVV (3 years, 1,000+ students)
- Certifications (list above)
- LeetCode profile link and stats **[TODO: Rashi: confirm numbers or pull via public API]**

### 5.8 Contact (`/contact`)

See section 6.

### 5.9 404

Friendly page with nav links.

---

## 6. Contact form (important)

**Fields:**
- Name (required)
- Email (required, validated)
- Subject dropdown: Job opportunity · Collaboration · Speaking/Talk · Mentorship · Other
- Company (optional)
- Role/Location (optional, shown when "Job opportunity" selected)
- Message (required, min 20 chars)
- Hidden honeypot field + Cloudflare Turnstile or hCaptcha for spam
- Consent checkbox: "I agree to be contacted at this email."

**Behavior:**
- Client and server validation, inline errors, loading/disabled state, success and error states, no page reload.
- Accessible: labels, aria-live status, keyboard friendly.
- Rate limiting server-side.

**Backend (pick one; default is option A since site is on AWS):**
- A. API Gateway + Lambda + SES, sending email to dash.rashi07@gmail.com and storing submissions in DynamoDB. Provide infrastructure code (CDK or SAM) and setup notes (SES verified identity).
- B. Formspree / Web3Forms (simplest, no infra). Make the endpoint an env var.

Sidebar next to form: email address with copy button, six social links, location "Bengaluru, India", availability line, "Download Resume" button.

---

## 7. Full work experience content

Do not alter numbers. Do not add claims that are not listed.

### Rakuten · Software Engineer II
**Bengaluru, Karnataka, India · April 2026 to Present**

Summary: Backend engineer on the Rakuten Pay payments platform, one of Japan's largest digital payment platforms. Owns microservices in the shopper and merchant transaction flows, working with teams across Tokyo and Bengaluru (JST/IST) in a high-velocity fintech environment.

Highlights:
- Contributed to the end-to-end migration of production payment microservices from Rakuten One Cloud (ROC) to AWS, covering compute, data, caching, messaging and delivery:
  - Containerized workloads on Amazon EKS and EC2 with horizontal pod and node autoscaling for elastic capacity under peak load
  - Migrated MySQL to Amazon Aurora MySQL, including schema and data migration, cutover planning and validation
  - Moved Redis to Amazon ElastiCache with high-availability replication and failover
  - Migrated Apache Kafka event streaming to AWS, preserving ordering and delivery guarantees
  - Rebuilt CI/CD pipelines and deployment setup for AWS, with rollback strategy and observability
- Operated and optimized a payment-path microservice sustaining ~1,500 QPS at peak. **[TODO: Rashi: add what was changed and the measured result]**
- Reduced latency by 30% on barcode generation in Rakuten Pay's shopper payment flow: identified the bottleneck, redesigned the microservice architecture, and drove it from problem definition to production deployment on the live app.
- Built an LLM-powered Jira + GitLab triage agent that classifies incoming issues, suggests assignees and links related commits, cutting manual triage overhead.
- Built an LLM-powered unit test generation agent that analyzes service code and produces contextually accurate tests, shortening time-to-coverage on new microservices.

Tech tags: Java, Kotlin, AWS (EKS, EC2, Aurora MySQL, ElastiCache, Auto Scaling), Kafka, Redis, MySQL, Docker, Kubernetes, CI/CD, Microservices, Distributed Systems, LLM agents

**Optional "Architecture" visual on this card:** simple SVG diagram of ROC to AWS migration: Clients → Load balancer → EKS/EC2 services → Aurora MySQL / ElastiCache / Kafka, with autoscaling and observability layers. Label it "Simplified, illustrative".

### Dice · Software Development Engineer
**Pune District, Maharashtra, India · August 2024 to April 2026 (1 yr 9 mo)**

Summary: Backend engineer on a travel and expense (T&E) platform serving 50+ enterprise clients across APAC.

Highlights:
- Built a reactive, non-blocking API layer (Java + Vert.x) handling 5M+ monthly requests across 50+ enterprise clients, chosen for a lower memory footprint and non-blocking I/O under sustained APAC peak traffic.
- Rearchitected Cleartrip and MakeMyTrip B2B integrations from synchronous HTTP chains to async parallel dispatch, reducing P95 booking latency by 30% under production peak load.
- Designed and implemented a Kafka-based event pipeline for expense workflow processing, built for durability and replay under partial failures, processing millions of events monthly across decoupled services.
- Optimized critical expense reporting queries with composite indexing, covering indexes and pagination restructuring, reducing P95 API latency by 60% on the highest-traffic endpoint.
- Built an end-to-end observability stack (Grafana dashboards + CloudWatch alarms) with P50/P95/P99 latency tracking, reducing mean time to detection and incident resolution time by 50%.
- Delivered enterprise integrations (SAP, HRMS, Oracle Cloud Marketplace) for Delhivery, Bajaj Auto and Mahindra, enabling automated travel policy enforcement and expense workflows at scale.
- Contributed to Pinelabs payment authorization API design, helping define the architecture for a scalable travel and expense PaaS integration layer.
- Added a Redis caching layer to reduce repeated database hits on high-frequency read paths, improving response times under peak load.

Tech tags: Java, Vert.x, Kotlin, Spring Boot, Kafka, Redis, MySQL, AWS CloudWatch, Grafana, Docker, REST APIs, Event-Driven Architecture

**Optional "Architecture" visual on this card:** SVG showing client → reactive Vert.x API → async parallel dispatch to partner APIs (Cleartrip, MakeMyTrip) + Kafka event backbone → consumers, with Redis cache and Grafana/CloudWatch alongside.

### Earlier and community roles (collapsed "More experience" section)

| Role | Org | Dates | Highlights |
|---|---|---|---|
| Centralised Placement Cell Coordinator | Devi Ahilya Vishwavidyalaya, Indore | Jun 2022 to May 2025 | Ran on-campus placement drives; maintained centralized student data systems; liaison between HR teams and 1,000+ students; end-to-end scheduling and interview logistics |
| Program Manager | Winter of Blockchain | Jun 2024 to Oct 2024 | Led 1,500+ contributors and 200+ mentors across distributed open-source blockchain projects; built onboarding workflows and mentorship frameworks |
| Summer Intern | Indore Municipal Corporation | Jun 2023 to Sep 2023 | Built QR-based digital bus pass workflows for the Chalo transport app (10,000+ daily commuters); secure QR validation; supported production during the G20 Summit; liaison for international delegates |
| Software Developer Intern | S3Infosoft | Apr 2023 to Jun 2023 | Built a target scanning web application with multi-format output (PDF, HTML, JSON) |
| Mentor | GirlScript Summer of Code | Apr 2024 to Aug 2024 | Open-source mentorship |
| Content Writer Intern | GirlScript Foundation | Apr 2024 to Aug 2024 | Technical and educational content for the Education Outreach Program |
| OSS Mentee | Codess.Cafe | May 2024 to Aug 2024 | Open-source mentee program |
| Web Development Intern | Razaxe Technologies | Aug 2023 to Dec 2023 | Web development |

Keep these visually secondary to Rakuten and Dice.

---

## 8. SEO and discoverability

- Unique `<title>` and meta description per page. Home title: "Rashi Dashore | Backend Software Engineer (Java, Kafka, AWS, Payments)".
- Open Graph and Twitter cards with `og-image.png`.
- JSON-LD `Person` schema on the home page: name, jobTitle, worksFor (Rakuten), alumniOf (DAVV), email, knowsAbout (Java, Kotlin, Apache Kafka, Distributed Systems, AWS, Microservices, Fintech Payments), `sameAs` = the six links.
- `sitemap.xml`, `robots.txt`, canonical URLs, semantic HTML, descriptive alt text.
- Use natural keywords from the stack list in headings and copy. No keyword stuffing.

---

## 9. Non-functional requirements

- Mobile first, responsive down to 360px.
- Images optimized (AVIF/WebP), fonts self-hosted, no render-blocking scripts.
- Resume download tracked as an analytics event (if analytics enabled).
- No third-party tracking cookies. No cookie banner needed unless analytics requires one.
- README with: local setup, content editing guide, env vars, deploy steps.

---

## 10. Acceptance criteria

1. All nine pages plus 404 render with the content above.
2. Contact form submits successfully end to end and delivers to dash.rashi07@gmail.com; spam protection works.
3. Blog page lists real posts from Dev.to and Medium, with graceful fallback.
4. Lighthouse 95+ (performance, accessibility, best practices, SEO) on home and experience pages.
5. JSON-LD validates in Google's Rich Results Test.
6. Dark/light mode, keyboard navigation and reduced-motion support work.
7. No invented metrics anywhere; every `[TODO: Rashi]` appears as a visible placeholder in a dev-only banner or draft marker, not shipped to production silently.

---

## 11. Things Rashi must provide

- [ ] Resume PDF
- [ ] Profile photo
- [ ] Projects (names, descriptions, repos, outcomes)
- [ ] Talks and events list
- [ ] The 1,500 QPS improvement and its measured result
- [ ] Whether she led or contributed to the ROC to AWS migration, plus the outcome (cost, downtime, deploy time)
- [ ] LeetCode stats she wants displayed
- [ ] Custom domain name
- [ ] Preferred accent color
