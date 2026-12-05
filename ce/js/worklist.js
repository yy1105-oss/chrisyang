/* Endless list of giant project names. The names are drawn to a 2D canvas, then a
   shader wraps them on a soft cylinder with edge blur, colour fringing and glow.
   Hovering keeps one row sharp and shows a tag plus a floating preview. */
function createWorkList(root, projects, onOpen) {
  root.innerHTML = `
    <canvas id="works" aria-hidden="true"></canvas>
    <div class="work-tag" aria-hidden="true"></div>
    <figure class="work-peek" aria-hidden="true"><img alt=""></figure>
    <ul class="sr-only">${projects.map((p) => `<li><a href="#/work/${p.slug}">${esc(p.title)} — ${esc(p.tag)}</a></li>`).join("")}</ul>`;
  const canvas = root.querySelector("#works");
  const tag = root.querySelector(".work-tag");
  const peek = root.querySelector(".work-peek");
  const peekImg = peek.querySelector("img");
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
  if (!gl) {
    root.querySelector(".sr-only").classList.replace("sr-only", "work-plain");
    return () => {};
  }

  const tex2d = document.createElement("canvas");
  const ctx = tex2d.getContext("2d");
  const vs = "attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }";
  const fs = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D tex;
    uniform float time, hover, speed;
    uniform vec2 band;
    vec2 warp(vec2 u){
      vec2 p = u - .5;
      float e = p.y*2.0, k = e*e, k4 = k*k;
      float x = .5 + p.x*(1.0 - .24*abs(e*k));
      float y = .5 + p.y*(1.0 + .34*k);
      y += sin(p.x*9.0 + time*1.3) * (.013*k4 + speed*.004);
      x += sin(u.y*34.0 + time*2.1) * .007*k4;
      return vec2(x, y);
    }
    float ink(vec2 u){
      if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
      return texture2D(tex, u).a;
    }
    float soft(vec2 u, float r){
      float s = ink(u)*.2;
      s += (ink(u+vec2(r,0.)) + ink(u-vec2(r,0.)) + ink(u+vec2(0.,r*1.6)) + ink(u-vec2(0.,r*1.6)))*.12;
      s += (ink(u+vec2(r,r)*.72) + ink(u-vec2(r,r)*.72) + ink(u+vec2(r,-r)*.72) + ink(u-vec2(r,-r)*.72))*.08;
      return s;
    }
    void main(){
      vec2 w = warp(uv);
      float e = abs(uv.y - .5)*2.0;
      float inBand = step(band.x, w.y) * step(w.y, band.y);
      float other = hover * (1.0 - inBand);
      float r = .0007 + smoothstep(.5, 1.0, e)*.0085 + other*.0065;
      float c = (.0006 + e*e*e*.0075 + speed*.002) * (1.0 - hover*inBand);
      vec3 col = vec3(soft(w + vec2(c,0.), r), soft(w, r), soft(w - vec2(c,0.), r));
      float glow = soft(w, .011)*.34 + soft(w, .026)*.26;
      col = col*.95 + glow*(1.0 - other*.55);
      col *= 1.0 - other*.8;
      float a = clamp(max(col.r, max(col.g, col.b)), 0., 1.);
      gl_FragColor = vec4(min(col, vec3(1.)) * vec3(.955,.95,.935), a);
    }`;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  ["time", "hover", "speed", "band"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

  let W, H, dpr, size, row, rows = [];
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    canvas.width = tex2d.width = Math.round(W * dpr);
    canvas.height = tex2d.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    size = Math.max(34, Math.min(W * 0.085, H * 0.13));
    row = size * 1.04;
    rows = projects.map((p) => {
      ctx.font = `800 ${size}px "Schibsted Grotesk", sans-serif`;
      const label = p.title.toUpperCase();
      const wide = ctx.measureText(label).width;
      const fs = wide > W * 0.84 ? size * (W * 0.84) / wide : size;
      return { p, label, fs, w: Math.min(wide, W * 0.84) };
    });
  }

  let offset = -innerHeight * 0.5, vel = REDUCED ? 0 : 38, hoverIdx = -1, hoverAmt = 0, band = [0, 0], drag = null, born = performance.now(), raf, px = pointer.x, py = pointer.y, hoverKey = "";

  const warpPoint = (x, y) => {
    const p = [x / W - 0.5, y / H - 0.5], e = p[1] * 2;
    return [(0.5 + p[0] * (1 - 0.24 * Math.abs(e * e * e))) * W, (0.5 + p[1] * (1 + 0.34 * e * e)) * H];
  };
  const rowAt = (x, y) => {
    const [tx, ty] = warpPoint(x, y);
    const k = Math.floor((ty + offset) / row);
    const i = ((k % rows.length) + rows.length) % rows.length;
    if (Math.abs(tx - W / 2) > rows[i].w / 2 + 12) return null;
    return { k, i };
  };

  let moved = false, target = null;
  const onMove = (e) => {
    moved = true;
    if (drag) {
      const dy = e.clientY - drag.y; drag.y = e.clientY; drag.total += Math.abs(dy);
      offset -= dy; vel = -dy * 30;
    }
  };
  const onDown = (e) => { drag = { y: e.clientY, total: 0 }; vel = 0; };
  const onUp = (e) => {
    if (!drag) return;
    const tap = drag.total < 8; drag = null;
    if (tap) { const hit = rowAt(e.clientX, e.clientY); if (hit) { Sound.tick(520); onOpen(rows[hit.i].p); } }
  };
  const onWheel = (e) => { e.preventDefault(); vel += e.deltaY * 3.2; };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  addEventListener("pointerup", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("pointerleave", () => (moved = false));
  addEventListener("resize", layout);
  const onKey = (e) => { if (e.key === "ArrowDown") vel += 600; if (e.key === "ArrowUp") vel -= 600; };
  addEventListener("keydown", onKey);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    target = moved && FINE && !drag ? rowAt(pointer.x, pointer.y) : null;
    const idle = target ? 0 : REDUCED ? 0 : 34 * Math.sign(vel || 1);
    vel += (idle - vel) * Math.min(1, dt * (target ? 7 : 2.4));
    offset += vel * dt;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const age = (now - born) / 1000;
    const first = Math.floor(offset / row) - 3, count = Math.ceil(H / row) + 7;
    for (let k = first; k < first + count; k++) {
      const i = ((k % rows.length) + rows.length) % rows.length, r = rows[i];
      const y = k * row - offset + row / 2;
      let label = r.label;
      const decode = (age - Math.max(0, y / H) * 0.6) / 0.9;
      if (!REDUCED && decode < 1) {
        const n = Math.max(0, Math.floor(decode * label.length));
        label = label.slice(0, n) + label.slice(n, n + 5).replace(/\S/g, randGlyph);
      }
      ctx.font = `800 ${r.fs}px "Schibsted Grotesk", sans-serif`;
      ctx.fillText(label, W / 2, y);
    }

    if (target) {
      const top = (target.k * row - offset) / H;
      band = [top + 0.004, top + row / H - 0.004];
      const key = target.i + "";
      if (key !== hoverKey) {
        hoverKey = key; hoverIdx = target.i;
        const p = rows[hoverIdx].p;
        scramble(tag, { text: p.tag, duration: 350 });
        peekImg.src = p.thumb;
        Sound.tick(660 + hoverIdx * 70);
      }
    } else hoverKey = "";
    hoverAmt += ((target ? 1 : 0) - hoverAmt) * Math.min(1, dt * 8);
    canvas.style.cursor = target ? "pointer" : "";
    px += (pointer.x - px) * 0.12; py += (pointer.y - py) * 0.12;
    tag.style.transform = `translate3d(${pointer.x + 16}px,${pointer.y - 30}px,0)`;
    peek.style.transform = `translate3d(${px + 30}px,${py + 36}px,0) rotate(${6 + (pointer.x - px) * 0.08}deg)`;
    tag.classList.toggle("on", !!target); peek.classList.toggle("on", !!target);

    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tex2d);
    gl.uniform1f(U.time, now / 1000); gl.uniform1f(U.hover, hoverAmt);
    gl.uniform1f(U.speed, Math.min(1.5, Math.abs(vel) / 1400)); gl.uniform2f(U.band, band[0], band[1]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = requestAnimationFrame(frame);
  }
  let alive = true;
  document.fonts.load('800 80px "Schibsted Grotesk"').finally(() => {
    if (!alive) return;
    layout(); born = last = performance.now(); raf = requestAnimationFrame(frame);
  });

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener("pointerup", onUp); removeEventListener("resize", layout); removeEventListener("keydown", onKey);
    const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext();
  };
}
