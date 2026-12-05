/* Hash router and page views. Hash routes work on any static host, including a subdomain. */
const view = document.getElementById("view");
let cleanup = [];
const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); cleanup.push(() => target.removeEventListener(type, fn, opts)); };
const every = (ms, fn) => { const id = setInterval(fn, ms); cleanup.push(() => clearInterval(id)); };

/* Large staggered, glowing headline */
const headline = (lines, tagName = "h1") =>
  `<${tagName} class="mega" aria-label="${esc(lines.map((l) => l[0]).join(" "))}">${lines
    .map(([t, indent]) => `<span class="mega-line" style="--indent:${indent}" aria-hidden="true"><span data-scramble>${esc(t)}</span></span>`)
    .join("")}</${tagName}>`;

const decodeAll = (root, base = 80, step = 110) =>
  root.querySelectorAll("[data-scramble]").forEach((el, i) => scramble(el, { delay: base + i * step }));

/* Occasionally re-decode one headline line, and repeat on hover */
function liveLines(root) {
  const lines = [...root.querySelectorAll(".mega-line [data-scramble]")];
  lines.forEach((l) => on(l, "pointerenter", () => scramble(l, { duration: 600 })));
  if (!REDUCED && lines.length) every(5200, () => scramble(lines[(Math.random() * lines.length) | 0], { duration: 800 }));
}

/* ---------- Home ---------- */
function home() {
  view.innerHTML = `
    <section class="page home">
      <div class="who"><p data-scramble>chris yang</p><p class="dim" data-scramble>product designer</p></div>
      <div class="notes" aria-hidden="true"><p></p><p></p><p></p></div>
      ${headline(SITE.headline.map((l) => [l.text, l.indent]))}
      <p class="home-intro">${esc(SITE.intro)}</p>
      <p class="hint">Hold to breathe in, release</p>
    </section>`;
  Nebula.targetDim = 1;
  decodeAll(view);
  liveLines(view);
  const notes = [...view.querySelectorAll(".notes p")];
  const wide = [[3, 22], [27, 30], [45, 15], [70, 17], [3, 66], [27, 75], [50, 70], [74, 72]];
  const narrow = [[6, 21], [55, 22], [6, 29], [55, 66], [6, 66], [55, 29]];
  let next = 0, which = 0;
  const used = new Map();
  const place = (el) => {
    const slots = innerWidth < 760 ? narrow : wide;
    const free = slots.map((_, i) => i).filter((i) => ![...used.values()].includes(i));
    const slot = free[(Math.random() * free.length) | 0];
    used.set(el, slot);
    el.style.left = slots[slot][0] + "%"; el.style.top = slots[slot][1] + "%";
    scramble(el, { text: SITE.notes[next++ % SITE.notes.length], duration: 700 });
  };
  notes.forEach((el, i) => { const t = setTimeout(() => place(el), 500 + i * 450); cleanup.push(() => clearTimeout(t)); });
  every(2300, () => place(notes[which++ % notes.length]));
  const mega = view.querySelector(".mega");
  if (!REDUCED) on(window, "pointermove", (e) => {
    mega.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    mega.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });
}

/* ---------- Work ---------- */
function work() {
  view.innerHTML = `<section class="page work"><h1 class="sr-only">Work</h1><div class="work-root"></div></section>`;
  Nebula.targetDim = 0.25;
  cleanup.push(createWorkList(view.querySelector(".work-root"), PROJECTS, (p) => (location.hash = "#/work/" + p.slug)));
}

/* Words light up as they scroll into the reading zone */
function wordSpans(text) {
  return text.split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
}
function scrollFx(scroller, extra) {
  const groups = [...scroller.querySelectorAll("[data-reveal]")].map((g) => ({ g, words: [...g.querySelectorAll(".w")] }));
  let ticking = false;
  const run = () => {
    ticking = false;
    const h = scroller.clientHeight;
    groups.forEach(({ g, words }) => {
      const r = g.getBoundingClientRect();
      const p = REDUCED ? 1 : Math.max(0, Math.min(1, (h * 0.94 - r.top) / (h * 0.42 + r.height * 0.35)));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("lit", i < n));
    });
    if (extra) extra();
  };
  on(scroller, "scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  on(window, "resize", run);
  run();
}
function observeIn(scroller, selector, fn) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } }), { root: scroller, threshold: 0.2 });
  scroller.querySelectorAll(selector).forEach((el) => io.observe(el));
  cleanup.push(() => io.disconnect());
}
const tableHtml = (rows) => `<dl class="kv"><div class="kv-head"><dt>Key</dt><dd>Value</dd></div>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

/* ---------- Project ---------- */
function galleryItem(g, n, total) {
  const step = `<header class="step"><div><span class="step-no">${String(n + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span><h4>${esc(g.title)}</h4></div><p>${esc(g.text)}</p></header>`;
  return `<div class="story">${step}${galleryFigure(g)}</div>`;
}
function galleryFigure(g) {
  const img = (i) => `<img src="${i.src}" alt="${esc(i.alt)}" loading="lazy">`;
  if (g.pair) return `<figure class="shot shot-pair"><div>${g.pair.map((i) => `<span>${img(i)}</span>`).join("")}</div>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ""}</figure>`;
  return `<figure class="shot${g.light ? " shot-light" : ""}${g.dark ? " shot-dark" : ""}"><div><span>${img(g)}</span></div></figure>`;
}
function project(slug) {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0) { location.hash = "#/work"; return; }
  const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length], prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const isVideo = p.cover.endsWith(".mp4");
  const shortLink = p.link.replace("https://", "");
  view.innerHTML = `
    <article class="page project">
      <div class="scroller" tabindex="-1">
        <header class="cover" data-section="Cover">
          <div class="cover-media">${isVideo
            ? `<video src="${p.cover}" poster="${p.poster}" autoplay muted loop playsinline></video>`
            : `<img src="${p.cover}" alt="">`}</div>
          <div class="who"><p data-scramble>${esc(p.meta[0])}</p><p class="dim" data-scramble>${esc(p.meta[1])}</p></div>
          ${headline([[p.lines[0], 0], [p.lines[1], 14]])}
          <a class="box launch" href="${p.proto || p.link}" target="_blank" rel="noopener">
            <span>${p.proto ? "Launch prototype" : "Full case study"}</span><span aria-hidden="true">↗</span>
            <small>${esc((p.proto || p.link).replace("https://", ""))}</small></a>
          <p class="scroll-hint" aria-hidden="true">Scroll</p>
        </header>

        <section class="block overview" data-section="Overview">
          <h2 class="lead">${esc(p.lead)}</h2>
          <div class="cols">${tableHtml(p.table)}<p class="copy">${esc(p.body)}</p></div>
        </section>

        <section class="block" data-section="Outcomes">
          <h3 class="label">Outcomes</h3>
          <div class="stats">${p.stats.map(([n, l]) => `<div><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>
        </section>

        <section class="block" data-section="Walkthrough">
          <h3 class="label">Walkthrough</h3>
          ${p.gallery.map((g, n) => galleryItem(g, n, p.gallery.length)).join("")}
          <a class="biglink" href="${p.link}" target="_blank" rel="noopener"><span>${esc(shortLink)}</span><span aria-hidden="true">↗</span></a>
        </section>

        <section class="block" data-section="Next">
          <h3 class="label">Next project</h3>
          <a class="next" href="#/work/${next.slug}">
            <img src="${next.thumb}" alt="" loading="lazy">
            <span class="next-tag">${esc(next.tag)}</span>
            <span class="next-arrow" aria-hidden="true">→</span>
            <span class="next-title" data-scramble>${esc(next.title)}</span>
          </a>
          <div class="pager"><a href="#/work/${prev.slug}">← Prev — ${esc(prev.title)}</a><span>← → to browse</span><a href="#/work">All work [Esc]</a></div>
        </section>
      </div>
      <a class="box close" href="#/work">[Esc] Close</a>
      <div class="progress" aria-hidden="true"><i><b></b></i><span></span></div>
    </article>`;
  Nebula.targetDim = 0; /* work pages stay still so the story is easy to follow */
  const scroller = view.querySelector(".scroller");
  scroller.focus({ preventScroll: true });
  decodeAll(view.querySelector(".cover"), 120, 140);
  observeIn(scroller, ".next", (el) => decodeAll(el, 0, 120));
  observeIn(scroller, ".shot", (el) => el.classList.add("in"));
  const sections = [...view.querySelectorAll("[data-section]")];
  const bar = view.querySelector(".progress b"), label = view.querySelector(".progress span"), media = view.querySelector(".cover-media");
  let current = "";
  scrollFx(scroller, () => {
    const h = scroller.clientHeight, y = scroller.scrollTop;
    let active = sections[0];
    sections.forEach((s) => { if (s.getBoundingClientRect().top < h * 0.55) active = s; });
    if (y + h > scroller.scrollHeight - 4) active = sections[sections.length - 1];
    if (active.dataset.section !== current) { current = active.dataset.section; scramble(label, { text: current, duration: 400 }); }
    bar.style.height = Math.round((y / Math.max(1, scroller.scrollHeight - h)) * 100) + "%";
    media.style.opacity = Math.max(0.15, 1 - y / h);
  });
  on(window, "keydown", (e) => {
    if (e.key === "Escape") location.hash = "#/work";
    if (e.key === "ArrowRight") location.hash = "#/work/" + next.slug;
    if (e.key === "ArrowLeft") location.hash = "#/work/" + prev.slug;
  });
}

/* ---------- About ---------- */
function about() {
  view.innerHTML = `
    <section class="page about">
      <div class="scroller" tabindex="-1">
        ${ABOUT.map((s, i) => `
          <section class="chapter${i === 0 ? " chapter-first" : ""}" data-section="${s.label}">
            ${i === 0 ? `<div class="who"><p data-scramble>chris yang</p><p class="dim" data-scramble>about</p></div>` : ""}
            ${headline(s.lines, i === 0 ? "h1" : "h2")}
            <div class="cols">
              <div>${s.table ? tableHtml(s.table) : ""}${i === 0 ? `<img class="portrait" src="media/me/chris-profile-photo.avif" alt="Portrait of Chris Yang">` : ""}</div>
              <div>
                ${s.body ? `<p class="copy" data-reveal>${wordSpans(s.body)}</p>` : ""}
                ${s.list ? `<ul class="history">${s.list.map(([a, b]) => `<li><span>${esc(a)}</span><span class="dim">${esc(b)}</span></li>`).join("")}</ul>` : ""}
                ${s.cta ? `<div class="cta-row"><a class="box" href="#/contact"><span>Get in touch</span><span aria-hidden="true">→</span></a><a class="box" href="#/work"><span>See the work</span><span aria-hidden="true">→</span></a></div>` : ""}
              </div>
            </div>
          </section>`).join("")}
      </div>
      <div class="progress" aria-hidden="true"><i><b></b></i><span></span></div>
    </section>`;
  Nebula.targetDim = 0.7;
  const scroller = view.querySelector(".scroller");
  scroller.focus({ preventScroll: true });
  const chapters = [...view.querySelectorAll(".chapter")];
  observeIn(scroller, ".chapter", (c) => decodeAll(c, 60, 130));
  liveLines(view);
  const bar = view.querySelector(".progress b"), label = view.querySelector(".progress span");
  let current = "";
  scrollFx(scroller, () => {
    const h = scroller.clientHeight, y = scroller.scrollTop;
    Nebula.scroll = y / Math.max(1, scroller.scrollHeight - h);
    bar.style.height = Math.round(Nebula.scroll * 100) + "%";
    let active = chapters[0];
    chapters.forEach((c) => {
      const m = c.querySelector(".mega"), r = m.getBoundingClientRect();
      if (c.getBoundingClientRect().top < h * 0.5) active = c;
      /* bend and split the headline as it leaves the top of the screen */
      const out = REDUCED ? 0 : Math.max(0, Math.min(1, (h * 0.16 - r.top) / (h * 0.34)));
      m.style.setProperty("--out", out.toFixed(3));
    });
    if (y + h > scroller.scrollHeight - 4) active = chapters[chapters.length - 1];
    if (active.dataset.section !== current) { current = active.dataset.section; scramble(label, { text: current, duration: 400 }); }
  });
  cleanup.push(() => (Nebula.scroll = 0));
}

/* ---------- Contact ---------- */
function contact() {
  const making = ["Consumer app", "Website", "AI feature", "Design system", "Something else"];
  const when = ["ASAP", "In 1-3 months", "Just exploring"];
  const chips = (name, list) => `<fieldset class="chips"><legend>${name === "what" ? "What are we making" : "When"}</legend>${list.map((v) => `<button type="button" data-group="${name}" aria-pressed="false">${v}</button>`).join("")}</fieldset>`;
  view.innerHTML = `
    <section class="page contact">
      <div class="who"><p data-scramble>get in touch</p><p class="dim" data-scramble>open to product design roles</p></div>
      ${headline([["Building something", 18], ["people should", 0], ["come back to?", 27]])}
      <div class="contact-grid">
        <div>${chips("what", making)}${chips("when", when)}</div>
        <div>
          <a class="email" data-mail href="mailto:${SITE.email}"><span data-scramble>${SITE.email}</span> <span aria-hidden="true">↗</span></a>
          <p class="subject">Subject: <span data-subject>Hello</span></p>
          <div class="cta-row">
            <a class="box" data-mail href="mailto:${SITE.email}"><span>Write me</span><span aria-hidden="true">↗</span><small>Opens your mail, already filled in</small></a>
            <button class="box" type="button" data-copy><span>Copy address</span><span aria-hidden="true">→</span><small data-copy-note>To your clipboard</small></button>
          </div>
        </div>
      </div>
    </section>`;
  Nebula.targetDim = 0.8;
  decodeAll(view);
  liveLines(view);
  const picked = { what: "", when: "" };
  view.querySelectorAll(".chips button").forEach((b) => on(b, "click", () => {
    const g = b.dataset.group, value = b.textContent;
    picked[g] = picked[g] === value ? "" : value;
    view.querySelectorAll(`[data-group="${g}"]`).forEach((o) => o.setAttribute("aria-pressed", o.textContent === picked[g]));
    const subject = ["Hello", picked.what, picked.when].filter(Boolean).join(" · ");
    scramble(view.querySelector("[data-subject]"), { text: subject, duration: 400 });
    view.querySelectorAll("[data-mail]").forEach((a) => (a.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent("Hi Chris,\n\n")}`));
    Sound.tick(700);
  }));
  on(view.querySelector("[data-copy]"), "click", async () => {
    const note = view.querySelector("[data-copy-note]");
    try { await navigator.clipboard.writeText(SITE.email); scramble(note, { text: "Copied", duration: 300 }); }
    catch (e) { scramble(note, { text: "Press and hold the address to copy", duration: 300 }); }
  });
}

/* ---------- Router ---------- */
function route() {
  cleanup.splice(0).forEach((fn) => fn());
  const [, page = "", slug] = location.hash.split("/");
  document.body.dataset.page = page === "work" && slug ? "project" : page || "home";
  document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === (page || "home")));
  view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter");
  const nav = document.querySelector(".nav");
  nav.classList.remove("sweep"); void nav.offsetWidth; nav.classList.add("sweep"); /* replay the header flash */
  if (page === "work" && slug) project(slug);
  else if (page === "work") work();
  else if (page === "about") about();
  else if (page === "contact") contact();
  else home();
  const p = PROJECTS.find((x) => x.slug === slug);
  const names = { work: "Work", about: "About", contact: "Get in touch" };
  document.title = `${p ? p.title : names[page] || "Product Designer"} · Chris Yang`;
  if (Nebula.pulse && !document.body.classList.contains("is-booting")) Nebula.pulse(0.25);
}
addEventListener("hashchange", route);

/* ---------- Boot screen ---------- */
(function boot() {
  const el = document.querySelector(".boot");
  const enter = el.querySelector(".boot-enter");
  const log = el.querySelector(".boot-log");
  const now = new Date(), pad = (n, w = 2) => String(n).padStart(w, "0");
  el.querySelector("[data-boot-date]").textContent = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`;
  const off = -now.getTimezoneOffset();
  el.querySelector("[data-boot-zone]").textContent = `UTC${off < 0 ? "-" : "+"}${pad(Math.floor(Math.abs(off) / 60))}:${pad(Math.abs(off) % 60)}`;
  const clock = el.querySelector("[data-boot-clock]");
  let clockOn = true;
  (function tick() {
    const d = new Date();
    clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
    if (clockOn) requestAnimationFrame(tick);
  })();
  const lines = ["Research before pixels", "Ambiguity in, clarity out", "AI as a build partner", "Outcomes > opinions"];
  const add = (html, cls = "") => { const p = document.createElement("p"); p.className = cls; p.innerHTML = html; log.appendChild(p); return p; };
  add("chris@chrisyang:~$ ./boot --portfolio");
  const step = REDUCED ? 0 : 260;
  lines.forEach((l, i) => setTimeout(() => add(`[ ok ] ${esc(l)}`, "dim"), step * (i + 1)));
  setTimeout(() => {
    const bar = add("");
    let pct = 0;
    const id = setInterval(() => {
      pct = Math.min(100, pct + (REDUCED ? 100 : 7));
      const n = Math.round(pct / 100 * 28);
      bar.textContent = `[${"▓".repeat(n)}${"·".repeat(28 - n)}] ${pct}%`;
      if (pct === 100) { clearInterval(id); add("[ ok ] Ready — press enter"); enter.disabled = false; enter.focus(); }
    }, 45);
  }, step * (lines.length + 1));
  function go() {
    if (enter.disabled || el.classList.contains("gone")) return;
    el.classList.add("gone");
    document.body.classList.remove("is-booting");
    clockOn = false;
    route();
    if (Nebula.pulse) Nebula.pulse(1.1);
    setTimeout(() => el.remove(), 1200);
    removeEventListener("keydown", key);
  }
  const key = (e) => { if (e.key === "Enter") { e.preventDefault(); go(); } };
  enter.addEventListener("click", go);
  addEventListener("keydown", key);
  scramble(el.querySelector("h1"), { delay: 200, duration: 1100 });
})();
