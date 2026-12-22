/* Sand engine: every project is a cloud of about 14,000 grains.
   Shapes are built in code; when the project changes, the wind carries the grains
   away on the right and brings the new shape in from the left. No libraries. */
const EDGE = 24;
const GRAINS = {
  day: [
    [58, 18, 32],
    [165, 48, 26],
    [12, 95, 107],
    [122, 74, 18],
  ],
  night: [
    [251, 230, 194],
    [167, 157, 255],
    [255, 141, 122],
    [255, 207, 92],
  ],
};
const rnd = Math.random,
  mix = (a, b, k) => a + (b - a) * k,
  sm = (k) => {
    k = Math.min(1, Math.max(0, k));
    return k * k * (3 - 2 * k);
  };

class Arena {
  constructor(root, canvas, { at = 0, theme = 'day', onStep }) {
    this.rootEl = root;
    this.cvEl = canvas;
    this.onStep = onStep;
    this.at = at;
    this.theme = theme;
    this.open = false;
    this.paused = false;
    this.col = GRAINS[theme].map((c) => c.slice());
    this.mouse = [-1e4, -1e4];
    this.yaw = 0;
    this.pitch = 0;
    this.lock = 0;
    this.acc = 0;
    this.clock = 0;
    this.mt = 0;
    this.mv = [0, 0];
    this.wheel = (e) => {
      if (this.open) return;
      this.acc += e.deltaY || e.deltaX;
      const n = performance.now();
      if (n < this.lock) {
        this.acc = 0;
        return;
      }
      if (Math.abs(this.acc) > 40) {
        const d = Math.sign(this.acc);
        this.acc = 0;
        this.lock = n + 1900;
        this.onStep(d);
      }
    };
    this.down = (e) => {
      const q = this.cvEl.getBoundingClientRect(),
        z = this.cvEl.clientWidth / q.width;
      this.boom = [(e.clientX - q.left) * z, (e.clientY - q.top) * z];
      this.drag = [e.clientX, e.clientY, this.yaw, this.pitch];
    };
    this.move = (e) => {
      const b = this.cvEl.getBoundingClientRect(),
        z = this.cvEl.clientWidth / b.width;
      {
        const X = (e.clientX - b.left) * z,
          Y = (e.clientY - b.top) * z;
        if (this.mouse[0] > -1e3) {
          this.mv[0] += X - this.mouse[0];
          this.mv[1] += Y - this.mouse[1];
        }
        this.mouse = [X, Y];
      }
      if (this.drag) {
        this.yaw = this.drag[2] + (e.clientX - this.drag[0]) * 0.006;
        if (e.pointerType !== 'touch') this.pitch = Math.max(-0.5, Math.min(0.7, this.drag[3] + (e.clientY - this.drag[1]) * 0.004));
      }
      if (this.still) this.kick();
    };
    this.up = (e) => {
      if (this.drag && e.pointerType === 'touch') {
        const dx = e.clientX - this.drag[0],
          dy = e.clientY - this.drag[1];
        if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx)) this.onStep(-Math.sign(dy));
        this.mouse = [-1e4, -1e4];
      }
      this.drag = null;
    };
    this.leave = () => {
      this.drag = null;
      this.mouse = [-1e4, -1e4];
    };
    root.addEventListener('wheel', this.wheel, { passive: true });
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointerleave', this.leave);
    canvas.addEventListener('pointercancel', this.leave);
    this.start();
  }
  /* change project */
  go(n) {
    this.at = n;
    this.open = false;
    this.morph(n);
  }
  /* open or close the detail: only the camera moves */
  detail(open) {
    this.open = open;
    this.oldCam = this.cam.slice();
    this.cm0 = this.mt;
    this.mk = null;
    this.kick();
  }
  /* change of light: a gust takes the shape away and returns it in the new colours */
  light(theme) {
    this.theme = theme;
    this.c0 = this.col.map((c) => c.slice());
    this.ct = this.mt;
    this.shape(this.sh);
  }
  shape(s) {
    this.F.set(this.P);
    this.fc.set(this.pc);
    this.sh = s;
    this.m0 = this.cm0 = this.mt;
    this.oldCam = this.cam.slice();
    this.mk = null;
    this.kick();
  }
  morph(n) {
    this.F.set(this.P);
    this.fc.set(this.pc);
    this.sh = this.shapes[n];
    this.idx = n;
    this.m0 = this.cm0 = this.mt;
    this.mk = null;
    this.yaw = 0;
    this.pitch = 0;
    this.oldCam = this.cam.slice();
    this.kick();
  }
  kick() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }
  start() {
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    this.still = this.mq.matches;
    this.onMq = () => {
      this.still = this.mq.matches;
      this.kick();
    };
    this.mq.addEventListener('change', this.onMq);
    this.tick = this.tick.bind(this);
    const N = (this.N = this.rootEl.clientWidth < 760 ? 7500 : this.rootEl.clientWidth > 1700 ? 18000 : 14000);
    this.P = new Float32Array(N * 3);
    this.F = new Float32Array(N * 3);
    this.pc = new Uint8Array(N);
    this.fc = new Uint8Array(N);
    this.of = new Float32Array(N * 4);
    this.dl = new Float32Array(N);
    this.sw = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      this.dl[i] = rnd();
      for (let k = 0; k < 3; k++) {
        this.P[i * 3 + k] = (rnd() - 0.5) * 5;
        this.sw[i * 3 + k] = (rnd() - 0.5) * 1.1;
      }
    }
    this.cam = [0, 0, 0, 0, 1];
    this.build();
    this.morph(this.at);
    this.ro = new ResizeObserver(() => {
      this.size();
      this.kick();
    });
    this.ro.observe(this.rootEl);
    this.size();
    if (document.fonts)
      document.fonts.load("800 200px 'Big Shoulders Display'").then(() => {
        if (!this.gone) {
          this.shapes[0] = this.name();
          if (this.at === 0) {
            this.sh = this.shapes[0];
            this.kick();
          }
        }
      });
  }
  /* phones and upright tablets: shape on top, text below */
  isSmall() {
    return matchMedia('(max-width: 760px), (max-aspect-ratio: 7/8)').matches;
  }
  size() {
    const r = Math.min(2, window.devicePixelRatio || 1),
      w = this.rootEl.clientWidth,
      h = this.rootEl.clientHeight;
    this.w = w;
    this.h = h;
    this.r = r;
    this.cvEl.width = w * r;
    this.cvEl.height = h * r;
    const small = this.isSmall();
    if (this.small !== undefined && small !== this.small) {
      this.small = small;
      this.shapes[0] = this.name();
      if (this.idx === 0) this.sh = this.shapes[0];
    }
    this.small = small;
  }

  /* Cada figura: puntos base, color y, si se mueve, una función por punto */
  pack(prims, extra) {
    const N = this.N,
      b = new Float32Array(N * 3),
      c = new Uint8Array(N),
      g = new Array(N),
      sum = prims.reduce((a, p) => a + p.w, 0);
    let i = 0,
      acc = 0;
    for (const p of prims) {
      acc += p.w;
      const end = Math.min(N, Math.round((acc / sum) * N));
      for (; i < end; i++) {
        const q = p.f();
        b[i * 3] = q[0];
        b[i * 3 + 1] = q[1];
        b[i * 3 + 2] = q[2];
        c[i] = p.c;
        g[i] = p.g ? { ...p.g, r: rnd() } : null;
      }
    }
    const o = Array.from({ length: N }, (_, k) => k);
    for (let k = N - 1; k > 0; k--) {
      const j = (rnd() * (k + 1)) | 0;
      [o[k], o[j]] = [o[j], o[k]];
    }
    const B = new Float32Array(N * 3),
      C = new Uint8Array(N),
      G = new Array(N);
    o.forEach((s, k) => {
      B[k * 3] = b[s * 3];
      B[k * 3 + 1] = b[s * 3 + 1];
      B[k * 3 + 2] = b[s * 3 + 2];
      C[k] = c[s];
      G[k] = g[s];
    });
    return { b: B, c: C, g: G, ...extra };
  }
  line(a, b, c, g, k = 1) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    return {
      w: L * k,
      c,
      g,
      f: () => {
        const u = rnd(),
          j = 0.006;
        return [mix(a[0], b[0], u) + (rnd() - 0.5) * j, mix(a[1], b[1], u) + (rnd() - 0.5) * j, mix(a[2], b[2], u) + (rnd() - 0.5) * j];
      },
    };
  }
  box(x, y, z, a, h, d, c, g, k = 1) {
    const out = [],
      X = [x - a / 2, x + a / 2],
      Y = [y, y + h],
      Z = [z - d / 2, z + d / 2];
    for (const p of Y) for (const q of Z) out.push(this.line([X[0], p, q], [X[1], p, q], c, g, k));
    for (const p of X) for (const q of Z) out.push(this.line([p, Y[0], q], [p, Y[1], q], c, g, k));
    for (const p of X) for (const q of Y) out.push(this.line([p, q, Z[0]], [p, q, Z[1]], c, g, k));
    const rib = 6;
    out.push({ w: a * 3 * k, c, g, f: () => [X[0] + (a * (1 + ((rnd() * rib) | 0))) / (rib + 1), Y[0] + rnd() * h, Z[(rnd() * 2) | 0]] });
    return out;
  }
  name(word) {
    const small = this.isSmall(),
      c = document.createElement('canvas'),
      W = (c.width = 1400),
      H = (c.height = small ? 800 : 330),
      x = c.getContext('2d', { willReadFrequently: true });
    x.font = '800 ' + (small ? 440 : 318) + "px 'Big Shoulders Display', Arial, sans-serif";
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (word) {
      x.font = "800 300px 'Big Shoulders Display', Arial, sans-serif";
      const q = Math.min(300, (300 * 1300) / x.measureText(word).width) * (small ? 1 : 0.86);
      x.font = '800 ' + q + "px 'Big Shoulders Display', Arial, sans-serif";
      x.fillText(word, W / 2, H / 2);
    } else if (small) {
      x.fillText('Angel', W / 2, 215);
      x.fillText('Cerdán', W / 2, 590, 1380);
    } else x.fillText('Angel Cerdán', W / 2, H / 2, 1380);
    const d = x.getImageData(0, 0, W, H).data,
      px = [];
    for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) if (d[(j * W + i) * 4 + 3] > 130) px.push(i, j);
    const n = px.length / 2;
    return this.pack(
      [
        {
          w: 1,
          c: word ? 1 : 0,
          g: { t: 'n' },
          f: () => {
            const k = ((rnd() * n) | 0) * 2;
            return [(px[k] / W - 0.5) * 3.1, (-(px[k + 1] - H / 2) / W) * 3.1, (rnd() - 0.5) * 0.05];
          },
        },
      ],
      {
        cam: [0, 0, 'name'],
        fn: (b, g, t, o) => {
          const w = Math.sin(b[0] * 2.2 - t * 1.3);
          o[0] = b[0];
          o[1] = b[1] + w * 0.025;
          o[2] = b[2] + w * 0.16;
        },
      },
    );
  }
  build() {
    const L = (a, b, c, k) => this.line(a, b, c, null, k),
      S = (this.shapes = []);
    S[0] = this.name();
    /* grúa */
    let p = [];
    for (const z of [-0.26, 0.26]) {
      for (const x of [-0.95, -0.1]) p.push(L([x, -0.75, z], [x, 0.42, z], 1, 2.4));
      p.push(
        L([-0.95, -0.2, z], [-0.1, -0.2, z], 1, 1.8),
        L([-0.95, -0.2, z], [-0.52, 0.42, z], 1, 1.2),
        L([-0.1, -0.2, z], [-0.52, 0.42, z], 1, 1.2),
        L([-0.1, 0.42, z], [-0.1, 0.95, 0], 1, 1.8),
      );
    }
    for (const z of [-0.08, 0.08])
      p.push(
        L([-1.15, 0.42, z], [1.35, 0.42, z], 1, 2.4),
        L([-1.15, 0.5, z], [1.35, 0.5, z], 1, 1.2),
        L([-0.1, 0.95, 0], [1.25, 0.5, z], 1, 1.1),
        L([-0.1, 0.95, 0], [0.6, 0.5, z], 1, 1.1),
        L([-0.1, 0.95, 0], [-1.05, 0.5, z], 1, 1.1),
      );
    for (let x = -1.15; x < 1.3; x += 0.13) p.push(L([x, 0.42, 0.08], [x + 0.13, 0.5, 0.08], 1, 0.9));
    for (const x of [-0.95, -0.1]) for (const y of [-0.2, 0.42]) p.push(L([x, y, -0.26], [x, y, 0.26], 1, 1.4));
    p.push({ w: 1.7, c: 0, f: () => [-1.4 + rnd() * 1.42, -0.76, -0.6 + Math.round(rnd() * 8) * 0.15] });
    p.push({ w: 3.2, c: 0, g: { t: 'sea' }, f: () => [0.05 + rnd() * 1.6, -0.98, -0.8 + rnd() * 1.6] });
    p.push(
      L([0.2, -0.55, 0.3], [1.6, -0.55, 0.3], 0, 1.6),
      L([0.2, -0.55, -0.3], [1.6, -0.55, -0.3], 0, 1.6),
      L([0.2, -0.55, 0.3], [0.34, -0.95, 0.24], 0, 1.4),
      L([0.2, -0.55, -0.3], [0.34, -0.95, -0.24], 0, 1.4),
      L([0.2, -0.55, -0.3], [0.2, -0.55, 0.3], 0, 1.4),
    );
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < (i === 1 ? 1 : 2); k++)
          p.push(...this.box(0.42 + i * 0.31, -0.55 + k * 0.13, -0.13 + j * 0.26, 0.28, 0.12, 0.22, [2, 3, 1, 2][i], null, 0.8));
    p.push(...this.box(-0.72, -0.75, 0, 0.28, 0.12, 0.22, 3, null, 0.9), ...this.box(-0.36, -0.75, 0, 0.28, 0.12, 0.22, 0, null, 0.9));
    p.push(
      ...this.box(0, 0, 0, 0.28, 0.12, 0.22, 2, { t: 'mv' }, 2.6),
      { w: 0.7, c: 0, g: { t: 'cb' }, f: () => [0, 0, 0] },
      { w: 0.5, c: 0, g: { t: 'tr' }, f: () => [(rnd() - 0.5) * 0.2, 0.38 + rnd() * 0.04, (rnd() - 0.5) * 0.2] },
    );
    const mv = (t) => {
      const u = (t / 6.5) % 1,
        k = u * 6;
      if (k < 1) return [0.73, mix(-0.42, 0.12, sm(k))];
      if (k < 3) return [mix(0.73, -0.54, sm((k - 1) / 2)), 0.12];
      if (k < 4) return [-0.54, mix(0.12, -0.62, sm(k - 3))];
      if (k < 4.6) return [-0.54, mix(-0.62, 0.12, sm((k - 4) / 0.6))];
      if (k < 5.6) return [mix(-0.54, 0.73, sm(k - 4.6)), 0.12];
      return [0.73, mix(0.12, -0.42, sm((k - 5.6) / 0.4))];
    };
    S[3] = this.pack(p, {
      cam: [-0.5, 0.16, 0.94],
      pre: (t) => mv(t),
      fn: (b, g, t, o, m) => {
        o[0] = b[0];
        o[1] = b[1];
        o[2] = b[2];
        if (!g) return;
        if (g.t === 'sea') o[1] = b[1] + Math.sin(b[0] * 7 + t * 1.6) * 0.025 + Math.sin(b[2] * 6 - t) * 0.02;
        else if (g.t === 'mv') {
          o[0] += m[0];
          o[1] += m[1];
        } else if (g.t === 'tr') o[0] += m[0];
        else {
          o[0] = m[0] + (g.r > 0.5 ? 0.08 : -0.08);
          o[1] = mix(m[1] + 0.12, 0.4, (g.r * 2) % 1);
        }
      },
    });
    /* barco de granos */
    p = [];
    const wid = (u) => 0.36 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 5)), 0.7),
      hull = (u, v) => {
        const a = v * Math.PI,
          w = wid(u);
        return [u * 1.45, -0.15 - Math.sin(a) * 0.5 * (0.55 + 0.45 * Math.min(1, w / 0.3)), -Math.cos(a) * w];
      };
    for (let r = 0; r <= 16; r++) p.push({ w: 0.8, c: 0, f: () => hull(-1 + r / 8, rnd()) });
    for (let r = 0; r <= 6; r++) p.push({ w: 1.5, c: 0, f: () => hull(rnd() * 2 - 1, r / 6) });
    [0.9, 0.55, 1, 0.7, 0.4].forEach((q, i) => {
      const x = -0.96 + i * 0.48;
      p.push({
        w: 1.9 * q + 0.5,
        c: 3,
        g: { t: 'gr', x, q },
        f: () => {
          const a = rnd() * 6.283,
            d = Math.sqrt(rnd());
          return [x + Math.cos(a) * d * 0.2, -0.56 + rnd() * 0.42 * q * (1.15 - d * 0.6), Math.sin(a) * d * 0.2];
        },
      });
      for (const s of [-1, 1])
        p.push(L([x - 0.21, -0.15, s * 0.22], [x + 0.21, -0.15, s * 0.22], 0, 1), L([x + s * 0.21, -0.15, -0.22], [x + s * 0.21, -0.15, 0.22], 0, 1));
    });
    for (const m of [0, 1]) {
      p.push(
        ...this.box(0, 0.42, 0, 0.34, 0.2, 0.3, 1 + m, { t: 'ma', m }, 1.5),
        { w: 1.3, c: 1 + m, g: { t: 'pi', m }, f: () => [(rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.05] },
        { w: 2.2, c: 3, g: { t: 'fl', m }, f: () => [(rnd() - 0.5) * 0.07, 0, (rnd() - 0.5) * 0.07] },
      );
    }
    p.push({ w: 3, c: 0, g: { t: 'sea' }, f: () => [-1.9 + rnd() * 3.8, -0.5, -1 + rnd() * 2] });
    const seq = [
      [0, 1, 0, 1],
      [2, 3, 4, 3],
    ];
    S[1] = this.pack(p, {
      cam: [-0.55, 0.3, 0.92],
      pre: (t) =>
        seq.map((q, m) => {
          const u = t / 3.6 + m * 0.4,
            i = Math.floor(u),
            k = sm((u - i - 0.7) / 0.3);
          return -0.96 + mix(q[i % 4], q[(i + 1) % 4], k) * 0.48;
        }),
      fn: (b, g, t, o, m) => {
        o[0] = b[0];
        o[1] = b[1];
        o[2] = b[2];
        if (!g) return;
        if (g.t === 'sea') o[1] += Math.sin(b[0] * 5 + t * 1.4) * 0.03;
        else if (g.t === 'ma') o[0] += m[g.m];
        else if (g.t === 'pi') {
          o[0] += m[g.m];
          o[1] = mix(-0.4, 0.42, g.r);
        } else if (g.t === 'fl') {
          const u = (g.r + t * 0.32) % 1;
          o[0] += m[g.m];
          if (u < 0.45) o[1] = mix(-0.45, 0.5, u / 0.45);
          else {
            const v = (u - 0.45) / 0.55;
            o[2] -= v * 1.05;
            o[1] = 0.55 + v * 0.5 - v * v * 1.75;
          }
        }
      },
    });
    /* dos grupos y la frontera que los separa */
    const ball = (x, y, z, r) => {
        const a = rnd() * 6.283,
          u = rnd() * 2 - 1,
          d = r * Math.cbrt(rnd()),
          s = Math.sqrt(1 - u * u);
        return [x + d * s * Math.cos(a), y + d * u, z + d * s * Math.sin(a)];
      },
      moon = (s) => () => {
        const a = rnd() * Math.PI,
          q = ball(0, 0, 0, 0.27);
        return [Math.cos(a) * 0.85 * s - 0.42 * s + q[0], (Math.sin(a) * 0.85 - 0.32) * s + q[1], q[2] * 1.5];
      };
    S[2] = this.pack(
      [
        { w: 5, c: 1, g: { t: 'o' }, f: moon(1) },
        { w: 3.2, c: 2, g: { t: 'o' }, f: moon(-1) },
        { w: 2.6, c: 0, g: { t: 'f' }, f: () => [-1.35 + rnd() * 2.7, 0, -0.6 + Math.round(rnd() * 12) * 0.1] },
      ],
      {
        cam: [-0.45, 0.2, 1],
        fn: (b, g, t, o) => {
          o[0] = b[0];
          o[2] = b[2];
          if (g.t === 'f') {
            const k = 0.82 + 0.18 * Math.sin(t * 0.8);
            o[1] = Math.sin(b[0] * 2.5) * -0.33 * k;
          } else {
            o[0] += Math.sin(t * 0.8 + g.r * 6.3) * 0.025;
            o[1] = b[1] + Math.cos(t * 0.9 + g.r * 6.3) * 0.025;
          }
        },
      },
    );
    /* voz: un tubo cuyo radio es el volumen, que fluye hacia 14 grupos */
    p = [
      { w: 9, c: 1, g: { t: 'v' }, f: () => [-1.5 + (Math.round(rnd() * 74) / 74) * 1.75, rnd() * 6.283, 0] },
      { w: 1.6, c: 2, g: { t: 's' }, f: () => [(rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.07] },
    ];
    const spot = (q) => [0.98 + (q % 2) * 0.26, 0.72 - (q >> 1) * 0.24, q % 2 ? -0.18 : 0.18];
    for (let q = 0; q < 14; q++) p.push({ w: 0.42, c: 0, g: { t: 'k', q }, f: () => ball(0, 0, 0, 0.075) });
    const amp = (x, t) =>
      (0.035 + 0.42 * Math.abs(Math.sin(x * 4.3 - t * 1.5) * Math.sin(x * 11 + t * 2.3)) + 0.1 * Math.abs(Math.sin(x * 23 - t * 3))) *
      sm((x + 1.62) / 0.35) *
      sm((0.42 - x) / 0.4);
    S[4] = this.pack(p, {
      cam: [-0.3, 0.14, 0.9],
      pre: (t) => {
        const u = t / 2.6,
          i = Math.floor(u);
        return { q: (i * 5) % 14, last: ((i + 13) * 5) % 14, k: sm((u - i) / 0.25) };
      },
      fn: (b, g, t, o, m) => {
        if (g.t === 'v') {
          const A = amp(b[0], t);
          o[0] = b[0];
          o[1] = Math.cos(b[1]) * A;
          o[2] = Math.sin(b[1]) * A;
        } else if (g.t === 'k') {
          const h = spot(g.q),
            z = 1 + (g.q === m.q ? m.k * 1.1 : g.q === m.last ? (1 - m.k) * 1.1 : 0);
          o[0] = h[0] + b[0] * z;
          o[1] = h[1] + b[1] * z;
          o[2] = h[2] + b[2] * z;
        } else {
          const u = (g.r + t * 0.55) % 1,
            A = spot(m.last),
            B = spot(m.q),
            e = u * u * (3 - 2 * u),
            w = 1 + (1 - u) * 0.8;
          o[0] = mix(0.2, mix(A[0], B[0], m.k), u) + b[0] * w;
          o[1] = mix(A[1], B[1], m.k) * e + b[1] * w;
          o[2] = mix(A[2], B[2], m.k) * e + b[2] * w;
        }
      },
    });
    /* buses: los 18 puntos reales de la ruta de Cusco, con su altura, y las montañas detrás */
    const stops = [
      [-71.8568, -13.5552, 3188],
      [-71.8607, -13.5535, 3185],
      [-71.8883, -13.5446, 3242],
      [-71.9372, -13.5288, 3313],
      [-71.9651, -13.5216, 3367],
      [-71.9833, -13.5256, 3412],
      [-71.9827, -13.5259, 3417],
      [-71.9804, -13.5359, 3370],
      [-71.9821, -13.5442, 3377],
      [-71.9908, -13.5543, 3519],
    ].map(([lon, lat, alt]) => [(-71.924 - lon) * -20.5, ((alt - 3185) / 334) * 0.42 - 0.42, (lat + 13.538) * -26]);
    const road = (u) => {
      const q = Math.min(0.9999, Math.max(0, u)) * (stops.length - 1),
        i = Math.floor(q),
        f = q - i,
        A = stops[i],
        B = stops[i + 1];
      return [mix(A[0], B[0], f), mix(A[1], B[1], f), mix(A[2], B[2], f)];
    };
    const peak = (x, z) =>
      0.2 + 0.3 * Math.abs(Math.sin(x * 2.1 + z)) + 0.22 * Math.abs(Math.sin(x * 4.7 + 1.3 + z * 2)) + 0.07 * Math.sin(x * 13 + z * 5);
    p = [];
    for (let i = 0; i < stops.length - 1; i++)
      for (const s of [-0.055, 0.055])
        p.push(L([stops[i][0], stops[i][1], stops[i][2] + s], [stops[i + 1][0], stops[i + 1][1], stops[i + 1][2] + s], 0, 2.2));
    for (const s of stops)
      p.push(L([s[0], -0.72, s[2]], [s[0], s[1], s[2]], 3, 0.7), {
        w: 0.22,
        c: 3,
        f: () => {
          const a = rnd() * 6.283;
          return [s[0] + Math.cos(a) * 0.075, s[1], s[2] + Math.sin(a) * 0.075];
        },
      });
    p.push({
      w: 7,
      c: 0,
      f: () => {
        const x = -1.7 + rnd() * 3.4,
          z = -1.25 + Math.round(rnd() * 7) * 0.09;
        return [x, -0.55 + peak(x, z) * (1.2 - Math.abs(z + 0.93)), z];
      },
    });
    p.push({ w: 2.4, c: 0, f: () => [-1.7 + rnd() * 3.4, -0.72, -0.6 + Math.round(rnd() * 12) * 0.11] });
    for (const m of [0, 1, 2]) {
      const c = [1, 2, 1][m];
      p.push(...this.box(0, 0.05, 0, 0.4, 0.19, 0.16, c, { t: 'bus', m }, 2.4), {
        w: 0.5,
        c,
        g: { t: 'bus', m },
        f: () => {
          const a = rnd() * 6.283;
          return [(rnd() < 0.5 ? -0.12 : 0.12) + Math.cos(a) * 0.035, 0.035 + Math.sin(a) * 0.035, rnd() < 0.5 ? -0.08 : 0.08];
        },
      });
      p.push({ w: 0.7, c, g: { t: 'dust', m }, f: () => [(rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.08] });
    }
    const bus = this.pack(p, {
      cam: [-0.22, 0.24, 0.84],
      pre: (t) =>
        [0, 1, 2].map((m) => {
          const u = (t * 0.03 + 0.12 + m * 0.33) % 1,
            back = m === 1,
            e = back ? 1 - u : u,
            A = road(e - 0.02),
            B = road(e + 0.02),
            d = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1;
          return { e, dir: back ? 1 : -1, o: road(e), c: (B[0] - A[0]) / d, s: (B[2] - A[2]) / d, side: back ? 0.055 : -0.055 };
        }),
      fn: (b, g, t, o, m) => {
        o[0] = b[0];
        o[1] = b[1];
        o[2] = b[2];
        if (!g) return;
        const q = m[g.m];
        if (g.t === 'bus') {
          o[0] = q.o[0] + b[0] * q.c - b[2] * q.s;
          o[1] = q.o[1] + b[1];
          o[2] = q.o[2] + q.side + b[0] * q.s + b[2] * q.c;
        } else {
          const v = (g.r + t * 0.5) % 1,
            r = road(q.e + q.dir * (0.02 + v * 0.07));
          o[0] = r[0] + b[0];
          o[1] = r[1] + 0.04 + b[1] + v * 0.09;
          o[2] = r[2] + q.side + b[2] * (1 + v);
        }
      },
    });
    /* ola */
    S[5] = this.pack(
      [
        { w: 9, c: 1, f: () => [(rnd() - 0.5) * 4.6, 0, -1.6 + Math.round(rnd() * 40) * 0.08] },
        { w: 1, c: 2, f: () => [(rnd() - 0.5) * 4.6, 0, -1.6 + Math.round(rnd() * 40) * 0.08] },
      ],
      {
        cam: [-0.35, 0.42, 1.05],
        fn: (b, g, t, o) => {
          const r = Math.hypot(b[0] - 0.3, b[2]);
          o[0] = b[0];
          o[1] = (Math.sin(r * 4.2 - t * 1.7) * 0.2) / (1 + r * 0.5) + Math.sin(b[0] * 1.7 + t * 0.6) * 0.1;
          o[2] = b[2];
        },
      },
    );
    /* orden de la página: nombre, optimizador, artículo, voz, buses, crédito, contacto */
    this.shapes = [S[0], S[1], S[3], S[4], bus, S[2], S[5]];
  }

  tick(now) {
    this.raf = 0;
    if (this.gone || !this.sh) return;
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    this.mt += dt;
    if (!this.still && !this.paused) this.clock += dt;
    const t = this.still ? 8 : this.clock,
      sh = this.sh,
      N = this.N,
      P = this.P,
      F = this.F,
      sw = this.sw,
      w = this.w,
      h = this.h,
      x = this.cvEl.getContext('2d');
    const m = this.still ? 9 : this.mt - this.m0,
      k = this.still ? 1 : sm((this.mt - this.cm0) / 2.2),
      op = this.open,
      small = this.small,
      C = sh.cam,
      nm = C[2] === 'name';
    const tgt = [
      C[0] + this.yaw + (nm ? Math.sin(t * 0.4) * 0.1 : Math.sin(t * 0.28) * 0.24),
      C[1] + this.pitch,
      small || nm ? w / 2 : w * 0.655,
      nm ? h * (small ? 0.36 : h < 680 ? 0.32 : 0.42) : h * (small ? 0.28 : 0.47),
      nm ? (small ? w * 0.275 : Math.min(w * 0.29, h * (h < 680 ? 0.44 : 0.55))) : (small ? Math.min(w * 0.3, h * 0.27) : Math.min(w * 0.235, h * 0.43)) * C[2],
    ];
    if (op) {
      tgt[2] = small ? w / 2 : w * 0.22;
      tgt[3] = small ? h * 0.2 : h * 0.46;
      tgt[4] *= small ? 0.72 : 0.66;
    }
    const cam = (this.cam = tgt.map((v, i) => (this.oldCam && this.oldCam[4] > 2 ? mix(this.oldCam[i], v, k) : v)));
    const cy = Math.cos(cam[0]),
      sy = Math.sin(cam[0]),
      cp = Math.cos(cam[1]),
      sp = Math.sin(cam[1]),
      D = 4.4,
      pre = sh.pre ? sh.pre(t) : null,
      b = [0, 0, 0],
      o = [0, 0, 0],
      bk = Array.from({ length: 12 }, () => []),
      mx = this.mouse[0],
      my = this.mouse[1],
      R = small ? 56 : 90,
      of = this.of,
      f60 = Math.min(2.5, dt * 60),
      boom = this.boom,
      vx = Math.max(-40, Math.min(40, this.mv[0])),
      vy = Math.max(-40, Math.min(40, this.mv[1])),
      dot = small ? 1.5 * Math.min(1.35, Math.max(1, w / 560)) : 1.95 * Math.min(1.4, Math.max(1, w / 1440));
    this.fr = (this.fr || 0) + 1;
    if (this.c0) {
      const u = this.still ? 1 : sm((this.mt - this.ct) / 1.3);
      this.col = GRAINS[this.theme].map((c, a) => c.map((n, e) => mix(this.c0[a][e], n, u)));
      if (u >= 1) this.c0 = null;
    }
    if (!this.mk || this.fr % 10 === 0) {
      const q = this.rootEl.getBoundingClientRect(),
        z = w / q.width;
      this.mk = [...(op ? this.rootEl.querySelectorAll('.det.on .mask') : [this.rootEl.querySelectorAll('.pan')[this.idx]])]
        .filter((e) => (e && getComputedStyle(e).visibility !== 'hidden') || !small)
        .map((e) => {
          const c = e.getBoundingClientRect();
          return [
            (c.left - q.left) * z - 30,
            (c.right - q.left) * z + 30,
            (c.top - q.top) * z - 30,
            (c.bottom - q.top) * z + 30,
            (c.left - q.left) * z,
            (c.top - q.top) * z,
            (c.right - q.left) * z,
            (c.bottom - q.top) * z,
          ];
        });
    }
    const mk = this.mk;
    for (let i = 0; i < N; i++) {
      const j = i * 3;
      b[0] = sh.b[j];
      b[1] = sh.b[j + 1];
      b[2] = sh.b[j + 2];
      if (sh.fn) sh.fn(b, sh.g[i], t, o, pre, i);
      /* el viento se lleva los granos por la derecha y trae la forma nueva desde la izquierda */
      const L = this.dl[i],
        d1 = Math.min(1, Math.max(0, (1.7 - F[j]) / 3.4)) * 0.55 + L * 0.4,
        d2 = Math.max(1.1 + Math.min(1, Math.max(0, (1.7 - o[0]) / 3.4)) * 0.5 + L * 0.35, d1 + 0.95),
        go = m >= d2;
      let X, Y, Z;
      if (!go) {
        const u = Math.min(1, Math.max(0, (m - d1) / 0.95));
        X = F[j] + 5 * Math.pow(u, 2.3);
        const s1 = Math.min(1, u * 1.8);
        Y = F[j + 1] + (Math.sin(X * 2.1 + L * 9) * 0.24 + 0.16) * s1;
        Z = F[j + 2] + Math.cos(X * 1.7 + L * 7) * 0.5 * s1;
      } else {
        const v = Math.min(1, (m - d2) / 1.35),
          r1 = Math.pow(1 - v, 3);
        X = o[0] - 5 * r1;
        Y = o[1] + (Math.sin(X * 2.1 + L * 9) * 0.3 + 0.12) * Math.pow(1 - v, 1.4);
        Z = o[2] + Math.cos(X * 1.7 + L * 7) * 0.5 * (1 - v);
        if (i % 9 === 0) {
          const u = (t * 0.2 + L) % 1;
          X += u * u * 2.1 * v;
          Y += (Math.sin(u * 7 + L * 20) * 0.09 + 0.12) * u * v;
          Z += Math.sin(L * 40) * 0.3 * u * v;
        }
      }
      P[j] = X;
      P[j + 1] = Y;
      P[j + 2] = Z;
      const c = (this.pc[i] = go ? sh.c[i] : this.fc[i]);
      const x1 = X * cy + Z * sy,
        z1 = Z * cy - X * sy,
        y1 = Y * cp - z1 * sp,
        z2 = z1 * cp + Y * sp,
        s = D / Math.max(0.6, D - z2);
      let px = cam[2] + x1 * cam[4] * s,
        py = cam[3] - y1 * cam[4] * s; /* cada grano tiene inercia: el cursor lo arrastra, cae un poco y vuelve */
      if (!this.still) {
        const n = i * 4,
          dx = px + of[n] - mx,
          dy = py + of[n + 1] - my,
          d2 = dx * dx + dy * dy;
        let hot = of[n] || of[n + 2] || of[n + 3];
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 1,
            f = (1 - d / R) * (0.5 + this.dl[i]);
          of[n + 2] += ((dx / d) * 2.6 + vx * 0.11) * f * f60;
          of[n + 3] += ((dy / d) * 2.6 + vy * 0.11) * f * f60;
          hot = 1;
        }
        if (boom) {
          const bx = px - boom[0],
            by = py - boom[1],
            d = Math.hypot(bx, by) || 1;
          if (d < 190) {
            const f = (1 - d / 190) * (8 + this.dl[i] * 22);
            of[n + 2] += (bx / d) * f;
            of[n + 3] += (by / d) * f - f * 0.35;
            hot = 1;
          }
        }
        if (hot) {
          const away = Math.min(1, Math.hypot(of[n], of[n + 1]) / 40),
            k1 = 0.012 + this.dl[i] * 0.03,
            dr = Math.pow(0.89, f60);
          of[n + 2] = (of[n + 2] - of[n] * k1 * f60) * dr;
          of[n + 3] = (of[n + 3] - of[n + 1] * k1 * f60 + away * 0.32 * f60) * dr;
          of[n] += of[n + 2] * f60;
          of[n + 1] += of[n + 3] * f60;
          if (Math.abs(of[n]) + Math.abs(of[n + 1]) + Math.abs(of[n + 2]) + Math.abs(of[n + 3]) < 0.06) of[n] = of[n + 1] = of[n + 2] = of[n + 3] = 0;
          px += of[n];
          py += of[n + 1];
        }
      }
      /* los puntos se apartan del texto, con un borde gradual */
      let v = -1;
      for (const q of mk) {
        const u = Math.min((px - q[0]) / EDGE, (q[1] - px) / EDGE, (py - q[2]) / EDGE, (q[3] - py) / EDGE);
        if (u > v) v = u;
      }
      v = Math.max(v, (py - h + 118) / 50);
      if (py < 66) v = Math.max(v, Math.min((px - w + 330) / 40, (66 - py) / 30), Math.min((230 - px) / 40, (66 - py) / 30));
      if (v > this.dl[(i * 7 + 3) % N]) continue;
      bk[c * 3 + (z2 > 0.22 ? 2 : z2 > -0.35 ? 1 : 0)].push(px, py, dot * s);
    }
    this.boom = null;
    this.mv[0] *= 0.6;
    this.mv[1] *= 0.6;
    x.setTransform(this.r, 0, 0, this.r, 0, 0);
    x.clearRect(0, 0, w, h);
    for (let l = 0; l < 3; l++)
      for (let c = 0; c < 4; c++) {
        const q = bk[c * 3 + l];
        x.fillStyle = `rgb(${this.col[c].map(Math.round)})`;
        x.globalAlpha = [0.6, 0.92, 1][l];
        for (let i = 0; i < q.length; i += 3) {
          const s = q[i + 2];
          x.fillRect(q[i] - s / 2, q[i + 1] - s / 2, s, s);
        }
      }
    x.globalAlpha = 1;
    if (!this.still) this.kick();
  }
}
