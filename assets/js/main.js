(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  document.documentElement.classList.add("js");

  /* mobile menu */
  const burger = $("#burger"), nav = $("#nav");
  const setMenu = (o) => { nav.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); };
  burger?.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $$("#nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  /* scroll progress */
  const bar = $(".progress");
  const onScroll = () => { const h = document.documentElement; bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) * 100 + "%"; };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* reveal on scroll */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el, i) => { el.style.setProperty("--d", (i % 4) * 0.07 + "s"); io.observe(el); });

  /* count-up stats */
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
    cio.unobserve(el);
    if (reduce) return;
    const t0 = performance.now();
    const step = (t) => { const p = Math.min((t - t0) / 1600, 1); el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("en-US") + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => cio.observe(el));

  /* typed keywords */
  const typed = $("#typed");
  if (typed && !reduce) {
    const words = JSON.parse(typed.dataset.words); let w = 0, c = words[0].length, del = true;
    const tick = () => {
      const word = words[w]; typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1700); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1; setTimeout(tick, del ? 28 : 62);
    };
    setTimeout(tick, 1800);
  }

  /* hero: event-stream network (nodes = services, packets = Kafka-style events) */
  const cv = $("#net");
  if (cv && !reduce) {
    const ctx = cv.getContext("2d"); let W, H, nodes = [], packets = [], mouse = { x: -999, y: -999 }, run = true, dpr = Math.min(devicePixelRatio || 1, 2);
    const accent = () => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#2dd4bf";
    const size = () => {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(18, Math.min(52, Math.round((W * H) / 22000)));
      nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.6 + Math.random() * 1.8 }));
    };
    size(); addEventListener("resize", size);
    cv.parentElement.addEventListener("pointermove", (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
    new IntersectionObserver(([e]) => (run = e.isIntersecting)).observe(cv);
    const link = 150;
    const frame = () => {
      requestAnimationFrame(frame); if (!run) return;
      const col = accent(); ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy; if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy); if (d < 120) { n.x += (dx / d) * .8; n.y += (dy / d) * .8; }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) { ctx.globalAlpha = (1 - d / link) * .35; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          if (Math.random() < 0.0016) packets.push({ a, b, t: 0 }); }
      }
      ctx.globalAlpha = .9; ctx.fillStyle = col;
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.283); ctx.fill(); }
      packets = packets.filter((p) => (p.t += 0.018) < 1);
      for (const p of packets) { const x = p.a.x + (p.b.x - p.a.x) * p.t, y = p.a.y + (p.b.y - p.a.y) * p.t; ctx.globalAlpha = 1; ctx.shadowBlur = 12; ctx.shadowColor = col; ctx.beginPath(); ctx.arc(x, y, 2.8, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; }
      ctx.globalAlpha = 1;
    };
    frame();
  }

  /* card spotlight + tilt, magnetic buttons */
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest?.(".card"); if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
    if (fine && !reduce && c.classList.contains("tilt")) { const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-3px)`; }
  });
  $$(".tilt").forEach((c) => c.addEventListener("pointerleave", () => (c.style.transform = "")));
  if (fine && !reduce) $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener("pointerleave", () => (b.style.transform = ""));
  });
  const photo = $(".hero-photo .photo-ring");
  if (photo && fine && !reduce) {
    const box = photo.parentElement; photo.style.transition = "transform .25s ease-out";
    box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; photo.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`; });
    box.addEventListener("pointerleave", () => (photo.style.transform = ""));
  }

  /* skills filter + search */
  const sg = $("#skillGroups");
  if (sg) {
    let group = "all", q = "";
    const apply = () => {
      let any = false;
      $$(".skill-group", sg).forEach((g) => {
        const inGroup = group === "all" || g.dataset.group === group; let vis = 0;
        $$(".skill", g).forEach((s) => { const m = !q || s.dataset.n.includes(q); s.hidden = !m; if (m) vis++; });
        g.hidden = !inGroup || !vis; if (!g.hidden) any = true;
        g.classList.add("in");
      });
      $("#skillEmpty").hidden = any;
    };
    $("#skillSearch").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
    const sf = $("#skillFilters"); if (sf) sf.addEventListener("click", (e) => { const b = e.target.closest(".chip"); if (!b) return; $$("#skillFilters .chip").forEach((c) => c.classList.toggle("on", c === b)); group = b.dataset.filter; apply(); });
  }

  /* project filter */
  const pf = $("#projFilters");
  pf?.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return; $$(".chip", pf).forEach((c) => c.classList.toggle("on", c === b));
    $$("#projGrid > a").forEach((c) => (c.hidden = b.dataset.filter !== "all" && !c.dataset.tags.split(",").includes(b.dataset.filter)));
  });

  /* blog filter + search */
  const pg = $("#postGrid");
  if (pg) {
    let q = "", src = "", tag = "";
    const apply = () => {
      let n = 0;
      $$("#postGrid > a").forEach((c) => {
        const ok = (!q || c.dataset.title.includes(q) || c.dataset.tags.includes(q)) && (!src || c.dataset.source === src) && (!tag || c.dataset.tags.split(",").includes(tag));
        c.hidden = !ok; if (ok) { n++; c.classList.add("in"); }
      });
      $("#postEmpty").hidden = n > 0;
    };
    $("#postSearch").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
    $("#postFilters").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return; $$("#postFilters .chip").forEach((c) => c.classList.toggle("on", c === b));
      src = b.dataset.source || ""; tag = b.dataset.tag || ""; apply();
    });
  }

  /* contact form */
  const form = $("#contactForm");
  if (form) {
    const subj = form.subject, roleField = $("#roleField"), status = $("#status"), send = $("#send");
    const pre = new URLSearchParams(location.search).get("subject");
    if (pre) [...subj.options].forEach((o) => { if (o.text.toLowerCase().startsWith(pre.toLowerCase())) subj.value = o.text; });
    const toggleRole = () => (roleField.hidden = subj.value !== "Job opportunity");
    subj.addEventListener("change", toggleRole); toggleRole();
    const setErr = (n, m) => { const el = $(`.err[data-for="${n}"]`, form), f = form.elements[n]; if (el) el.textContent = m; f?.setAttribute("aria-invalid", m ? "true" : "false"); return !m; };
    const validate = () => {
      let ok = true;
      ok = setErr("name", form.name.value.trim() ? "" : "Please enter your name.") && ok;
      ok = setErr("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value) ? "" : "Please enter a valid email.") && ok;
      ok = setErr("message", form.message.value.trim().length >= 20 ? "" : "Message must be at least 20 characters.") && ok;
      ok = setErr("consent", form.consent.checked ? "" : "Please confirm consent.") && ok;
      return ok;
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); status.className = "status"; status.textContent = "";
      if (form.website.value) return; // honeypot
      if (!validate()) { status.textContent = "Please fix the highlighted fields."; status.classList.add("bad"); $("[aria-invalid=true]", form)?.focus(); return; }
      const data = Object.fromEntries(new FormData(form));
      if (!form.dataset.endpoint) {
        const body = `${data.message}\n\n— ${data.name} (${data.email})${data.company ? ", " + data.company : ""}${data.role ? "\nRole/location: " + data.role : ""}`;
        location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent("[" + data.subject + "] " + data.name)}&body=${encodeURIComponent(body)}`;
        status.textContent = "Opening your email app…"; status.classList.add("ok"); return;
      }
      send.disabled = true; $("span", send).textContent = "Sending…";
      try {
        const r = await fetch(form.dataset.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error(r.status);
        form.reset(); toggleRole(); status.textContent = "Thanks! Your message was sent. I'll reply soon."; status.classList.add("ok");
      } catch (err) { status.textContent = `Couldn't send. Please email ${form.dataset.email} directly.`; status.classList.add("bad"); }
      send.disabled = false; $("span", send).textContent = "Send message";
    });
    $("#copyEmail")?.addEventListener("click", (e) => {
      const b = e.currentTarget; navigator.clipboard?.writeText(b.dataset.email).then(() => { b.setAttribute("aria-label", "Copied!"); b.style.color = "var(--accent)"; setTimeout(() => { b.setAttribute("aria-label", "Copy email address"); b.style.color = ""; }, 1800); });
    });
  }

  /* analytics event: resume download */
  $$('[data-track="resume"]').forEach((a) => a.addEventListener("click", () => window.plausible?.("Resume Download")));
})();

// Keep "N+ years" current without a rebuild (rounds down to the nearest half year)
document.querySelectorAll("[data-years-since]").forEach((el) => {
  const s = new Date(el.dataset.yearsSince), n = new Date();
  const m = (n.getFullYear() - s.getFullYear()) * 12 + n.getMonth() - s.getMonth() - (n.getDate() < s.getDate() ? 1 : 0);
  const y = Math.floor(m / 6) / 2;
  el.textContent = (Number.isInteger(y) ? y : y.toFixed(1)) + "+";
});
