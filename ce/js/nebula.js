/* WebGL particle nebula. Hold the pointer to "breathe in", release to burst. */
const Nebula = (function () {
  const canvas = document.getElementById("nebula");
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
  const state = { dim: 1, targetDim: 1, scroll: 0 };
  if (!gl) return state;

  const COUNT = innerWidth < 700 ? 14000 : 34000;
  const data = new Float32Array(COUNT * 4);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  for (let i = 0; i < COUNT; i++) {
    const r = Math.random();
    let x, y, z;
    if (r < 0.34) { x = gauss() * 0.45; y = gauss() * 0.38; z = gauss() * 0.45; }            // core
    else if (r < 0.52) { x = gauss() * 0.14 + 0.04; y = gauss() * 1.1; z = gauss() * 0.18; } // pillar
    else if (r < 0.72) { x = gauss() * 1.5; y = gauss() * 0.16 - x * 0.12; z = gauss() * 0.5; } // arm
    else { x = gauss() * 2.6; y = gauss() * 1.8; z = gauss() * 2.2; }                         // dust
    data.set([x, y, z, Math.random()], i * 4);
  }

  const vs = `
    attribute vec4 p;
    uniform float t, breath, burst, aspect, dpr, scroll;
    uniform vec2 mouse;
    varying float a; varying float tone;
    void main(){
      vec3 q = p.xyz;
      float s = p.w;
      q += 0.035 * vec3(sin(t*0.6 + s*40.0), cos(t*0.5 + s*71.0), sin(t*0.4 + s*23.0));
      q *= 1.0 - breath*0.72 + burst*(0.5 + s*1.2);
      float ay = t*0.045 + mouse.x*0.45 + length(q.xz)*breath*1.6 + scroll*1.4;
      float ax = mouse.y*0.25 + sin(t*0.11)*0.07;
      q.xz = mat2(cos(ay), -sin(ay), sin(ay), cos(ay)) * q.xz;
      q.yz = mat2(cos(ax), -sin(ax), sin(ax), cos(ax)) * q.yz;
      float depth = 2.7 + q.z;
      vec2 proj = q.xy * 1.55 / max(depth, 0.2);
      gl_Position = vec4(proj.x / aspect * min(aspect, 1.6), proj.y * min(aspect, 1.6), 0.0, 1.0);
      float big = step(0.992, s);
      gl_PointSize = (1.0 + s*1.3 + big*5.0) * dpr * clamp(2.6/depth, 0.4, 2.6);
      a = clamp(1.5 - depth*0.34, 0.08, 1.0) * (0.25 + 0.55*fract(s*13.0)) * (1.0 - big*0.55) * (depth > 0.35 ? 1.0 : 0.0);
      a *= (0.82 + 0.18*sin(t*1.7 + s*90.0)) * 1.35;
      tone = fract(s*7.3);
    }`;
  const fs = `
    precision mediump float;
    uniform float dim;
    varying float a; varying float tone;
    void main(){
      float d = length(gl_PointCoord - 0.5);
      float k = smoothstep(0.5, 0.08, d);
      vec3 c = tone < 0.62 ? vec3(0.86,0.86,0.82) : tone < 0.9 ? vec3(0.62,0.72,0.48) : vec3(0.55,0.66,0.78);
      gl_FragColor = vec4(c * k * a * dim, 1.0);
    }`;

  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog); gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
  const U = {};
  ["t", "breath", "burst", "aspect", "dpr", "mouse", "dim", "scroll"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  function resize() {
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  addEventListener("resize", resize); resize();

  let breath = 0, burst = 0, was = false, mx = 0, my = 0, time = 0, last = 0;
  addEventListener("pointerdown", (e) => { was = !e.target.closest("a,button,#works") && !document.body.classList.contains("is-booting"); });
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    time += dt * (REDUCED ? 0.15 : 1);
    const holding = pointer.down && was;
    breath += ((holding ? 1 : 0) - breath) * (holding ? 0.025 : 0.09);
    if (!holding && was && !pointer.down) { burst = Math.max(burst, breath * 0.9); was = false; Sound.tick(220); }
    burst *= 0.955;
    Sound.breathe(breath);
    mx += ((pointer.x / innerWidth - 0.5) - mx) * 0.04;
    my += ((pointer.y / innerHeight - 0.5) - my) * 0.04;
    state.dim += (state.targetDim - state.dim) * 0.05;
    gl.clearColor(0.027, 0.027, 0.027, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.t, time); gl.uniform1f(U.breath, breath); gl.uniform1f(U.burst, burst);
    gl.uniform1f(U.aspect, canvas.width / canvas.height); gl.uniform1f(U.dpr, dpr);
    gl.uniform2f(U.mouse, mx, my); gl.uniform1f(U.dim, state.dim); gl.uniform1f(U.scroll, state.scroll);
    gl.drawArrays(gl.POINTS, 0, COUNT);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  /* A short burst used on page changes */
  state.pulse = (v = 0.35) => (burst = Math.max(burst, v));
  return state;
})();
