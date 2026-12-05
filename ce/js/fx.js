/* Shared effects: glyph scramble, cursor ring, synthesized ambient sound. */
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = window.matchMedia("(pointer: fine)").matches;
const GLYPHS = "▓▒░▚▞#<>/\\|_[]{};:=&";
const randGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Decode text left to right through a short window of random glyphs. */
function scramble(el, { duration = 900, delay = 0, text } = {}) {
  if (text !== undefined) el.dataset.text = text;
  else if (el.dataset.text === undefined) el.dataset.text = el.textContent;
  const full = el.dataset.text;
  cancelAnimationFrame(el._raf);
  clearTimeout(el._timer);
  if (REDUCED) { el.textContent = full; return; }
  const render = (p) => {
    const head = Math.floor(p * (full.length + 6));
    let out = esc(full.slice(0, Math.max(0, head - 6)));
    for (let i = Math.max(0, head - 6); i < Math.min(full.length, head); i++) {
      out += /\s/.test(full[i]) ? full[i] : esc(randGlyph());
    }
    out += '<span class="ghost">' + esc(full.slice(Math.min(full.length, head))) + "</span>";
    el.innerHTML = out;
  };
  render(0);
  el._timer = setTimeout(() => {
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      if (p < 1) { render(p); el._raf = requestAnimationFrame(step); }
      else el.textContent = full;
    };
    el._raf = requestAnimationFrame(step);
  }, delay);
}

/* Cursor: ring that lags behind a fixed dot. */
const pointer = { x: innerWidth / 2, y: innerHeight / 2, down: false };
(function cursor() {
  const el = document.querySelector(".cursor");
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  addEventListener("pointerdown", () => { pointer.down = true; el.classList.add("is-down"); });
  ["pointerup", "pointercancel", "blur"].forEach((n) => addEventListener(n, () => { pointer.down = false; el.classList.remove("is-down"); }));
  if (!FINE) { el.remove(); return; }
  document.documentElement.classList.add("has-cursor");
  let x = pointer.x, y = pointer.y;
  addEventListener("pointerover", (e) => el.classList.toggle("is-link", !!e.target.closest("a,button")));
  (function loop() {
    x += (pointer.x - x) * 0.22;
    y += (pointer.y - y) * 0.22;
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    requestAnimationFrame(loop);
  })();
})();

/* Sound: a quiet generated drone plus soft ticks. Off until the visitor turns it on. */
const Sound = (function () {
  let ctx, master, filter, on = false;
  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420;
    filter.connect(master); master.connect(ctx.destination);
    [55, 82.4, 110.3, 164.6].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.value = 0.22 / (i + 1);
      lfo.frequency.value = 0.05 + i * 0.031; depth.gain.value = g.gain.value * 0.6;
      lfo.connect(depth); depth.connect(g.gain);
      o.connect(g); g.connect(filter); o.start(); lfo.start();
    });
  }
  return {
    toggle() {
      if (!ctx) build();
      on = !on;
      ctx.resume();
      master.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.6);
      return on;
    },
    breathe(v) { if (on) filter.frequency.setTargetAtTime(420 + v * 1400, ctx.currentTime, 0.1); },
    tick(freq = 880) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.05, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.1);
    }
  };
})();

(function soundButton() {
  const btn = document.querySelector(".sound");
  const path = btn.querySelector(".wave");
  let on = false;
  btn.addEventListener("click", () => {
    on = Sound.toggle();
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on");
  });
  (function wave(t) {
    const a = on ? Math.sin(t / 220) * 5 : 0;
    path.setAttribute("d", `M6 2 C${6 + a} 8 ${6 + a} 8 6 14 C${6 - a} 20 ${6 - a} 20 6 26`);
    requestAnimationFrame(wave);
  })(0);
})();
