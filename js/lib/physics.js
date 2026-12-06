// physics.js: deterministic 2D boxes + circles for debris. No DOM, deps or Math.random. Floor + walls
// from bounds (open top). Units: CSS px, s (step takes ms), rad, y down, x/y = center.
const { abs, min, max, sqrt, cos, sin, PI } = Math;
const ITER = 8, SLOP = 0.5, BAUM = 0.2, MAXBIAS = 400, REST_V = 80, HIT_V = 150, MAXV = 3000;
const SLEEP_V = 6, SLEEP_W = 0.1, SLEEP_T = 0.5, LIN_DAMP = 0.1, ANG_DAMP = 1, T = 1000, DRAG_HZ = 6;

const ct = () => ({ x: 0, y: 0, nx: 0, ny: 0, sep: 0, P: 0, m: 0, bias: 0, rax: 0, ray: 0, rbx: 0, rby: 0, p: 0, q: 0 });
const K = [ct(), ct()], JC = ct(), S = new Float64Array(4), cl = (v, a) => max(-a, min(a, v)), len = (x, y) => sqrt(x*x + y*y);

function aabb(b) {
  const c = b.c = cos(b.angle), s = b.s = sin(b.angle);
  const ex = b.r || abs(c)*b.hw + abs(s)*b.hh, ey = b.r || abs(s)*b.hw + abs(c)*b.hh;
  b.x0 = b.x - ex; b.x1 = b.x + ex; b.y0 = b.y - ey; b.y1 = b.y + ey;
}
const ov = (a, b) => a.x0 <= b.x1 && b.x0 <= a.x1 && a.y0 <= b.y1 && b.y0 <= a.y1;

// Constraint point helpers
function prep(a, b, c, x, y, dx, dy) {
  const rax = c.rax = x - a.x, ray = c.ray = y - a.y, rbx = c.rbx = x - b.x, rby = c.rby = y - b.y;
  const p = c.p = rax*dy - ray*dx, q = c.q = rbx*dy - rby*dx;
  c.m = 1/(a.im + b.im + a.iI*p*p + b.iI*q*q);
  return c;
}
const vel = (a, b, c, dx, dy) => (b.vx - b.av*c.rby - a.vx + a.av*c.ray)*dx + (b.vy + b.av*c.rbx - a.vy - a.av*c.rax)*dy;
function imp(a, b, c, px, py) {
  a.vx -= a.im*px; a.vy -= a.im*py; a.av -= a.iI*(c.rax*py - c.ray*px);
  b.vx += b.im*px; b.vy += b.im*py; b.av += b.iI*(c.rbx*py - c.rby*px);
}

// Narrow phase: fill K, return count; normals a -> b.
function setK(i, x, y, nx, ny, sep) { const k = K[i]; k.x = x; k.y = y; k.nx = nx; k.ny = ny; k.sep = sep; }
function cc(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, d = len(dx, dy), nx = d ? dx/d : 0, ny = d ? dy/d : -1;
  return d > a.r + b.r ? 0 : (setK(0, a.x + nx*a.r, a.y + ny*a.r, nx, ny, d - a.r - b.r), 1);
}
function bc(B, C, sg) { // box B, circle C
  const dx = C.x - B.x, dy = C.y - B.y, c = B.c, s = B.s, hx = B.hw, hy = B.hh, r = C.r, lx = c*dx + s*dy, ly = c*dy - s*dx;
  let qx = cl(lx, hx), qy = cl(ly, hy), nx = 0, ny = 0, sep, px = hx - abs(lx), py = hy - abs(ly);
  if (qx === lx && qy === ly) { // center inside
    if (px < py) { nx = lx < 0 ? -1 : 1; qx = nx*hx; sep = -px - r; } else { ny = ly < 0 ? -1 : 1; qy = ny*hy; sep = -py - r; }
  } else {
    const d = len(lx - qx, ly - qy);
    if (d > r) return 0;
    nx = (lx - qx)/d; ny = (ly - qy)/d; sep = d - r;
  }
  setK(0, B.x + c*qx - s*qy, B.y + s*qx + c*qy, sg*(c*nx - s*ny), sg*(s*nx + c*ny), sep);
  return 1;
}
function clip(nx, ny, off) { // S to n.p <= off
  const d0 = nx*S[0] + ny*S[1] - off, d1 = nx*S[2] + ny*S[3] - off, t = d0/(d0 - d1), i = d0 > 0 ? 0 : 2;
  if (d0 > 0 && d1 > 0) return 0;
  if (d0 > 0 || d1 > 0) { S[i] = S[0] + t*(S[2] - S[0]); S[i + 1] = S[1] + t*(S[3] - S[1]); }
  return 1;
}
function bb(A, B) { // SAT + clipping (Box2D-lite)
  const px = B.x - A.x, py = B.y - A.y, ca = A.c, sa = A.s, cb = B.c, sb = B.s;
  const dax = ca*px + sa*py, day = ca*py - sa*px, dbx = cb*px + sb*py, dby = cb*py - sb*px;
  const k = abs(ca*cb + sa*sb), m = abs(sb*ca - sa*cb);
  const fAx = abs(dax) - A.hw - (k*B.hw + m*B.hh), fAy = abs(day) - A.hh - (m*B.hw + k*B.hh);
  const fBx = abs(dbx) - (k*A.hw + m*A.hh) - B.hw, fBy = abs(dby) - (m*A.hw + k*A.hh) - B.hh;
  if (fAx > 0 || fAy > 0 || fBx > 0 || fBy > 0) return 0;
  let ax = 0, sep = fAx, nx = dax > 0 ? ca : -ca, ny = dax > 0 ? sa : -sa;
  if (fAy > 0.95*sep + 0.01*A.hh) { ax = 1; sep = fAy; nx = day > 0 ? -sa : sa; ny = day > 0 ? ca : -ca; }
  if (fBx > 0.95*sep + 0.01*B.hw) { ax = 2; sep = fBx; nx = dbx > 0 ? cb : -cb; ny = dbx > 0 ? sb : -sb; }
  if (fBy > 0.95*sep + 0.01*B.hh) { ax = 3; nx = dby > 0 ? -sb : sb; ny = dby > 0 ? cb : -cb; }
  const R = ax < 2 ? A : B, I = ax < 2 ? B : A, fl = ax < 2 ? 1 : -1, yv = ax & 1;
  const fx = fl*nx, fy = fl*ny, sx = yv ? R.c : -R.s, sy = yv ? R.s : R.c, hS = yv ? R.hw : R.hh;
  const front = R.x*fx + R.y*fy + (yv ? R.hh : R.hw), side = R.x*sx + R.y*sy;
  const ic = I.c, is = I.s, hx = I.hw, hy = I.hh, ux = -(ic*fx + is*fy), uy = -(ic*fy - is*fx);
  let v0x = hx, v0y = hy, v1x = -hx, v1y = hy; // incident face
  if (abs(ux) > abs(uy)) { v0x = v1x = ux >= 0 ? hx : -hx; v0y = ux >= 0 ? -hy : hy; v1y = -v0y; }
  else if (uy < 0) { v0x = -hx; v0y = v1y = -hy; v1x = hx; }
  S[0] = I.x + ic*v0x - is*v0y; S[1] = I.y + is*v0x + ic*v0y;
  S[2] = I.x + ic*v1x - is*v1y; S[3] = I.y + is*v1x + ic*v1y;
  if (!clip(-sx, -sy, hS - side) || !clip(sx, sy, side + hS)) return 0;
  let n = 0;
  for (let i = 0; i < 4; i += 2) {
    const d = fx*S[i] + fy*S[i + 1] - front;
    if (d <= 0) setK(n++, S[i] - d*fx, S[i + 1] - d*fy, nx, ny, d);
  }
  return n;
}
const collide = (a, b) => a.r ? (b.r ? cc(a, b) : bc(b, a, -1)) : b.r ? bc(a, b, 1) : bb(a, b);

function pre(A, ih, hits) { // before any warm start
  const a = A.a, b = A.b, c = A.c[0], d = A.c[A.n - 1], nx = c.nx, ny = c.ny;
  for (let i = 0; i < A.n; i++) {
    const e = A.c[i];
    prep(a, b, e, e.x, e.y, nx, ny);
    const vn = vel(a, b, e, nx, ny);
    e.bias = max(vn < -REST_V ? -A.e*vn : 0, min(MAXBIAS, -BAUM*ih*min(0, e.sep + SLOP)));
    if (vn < -HIT_V && !e.P && hits.length < 16) hits.push({ x: e.x, y: e.y, speed: -vn, a, b });
  }
  prep(a, b, A.f, (c.x + d.x)/2, (c.y + d.y)/2, ny, -nx); // friction point
  const k11 = 1/c.m, k22 = 1/d.m, k12 = a.im + b.im + a.iI*c.p*d.p + b.iI*c.q*d.q, det = k11*k22 - k12*k12;
  A.blk = A.n === 2 && k11*k11 < 1000*det;
  A.k12 = k12; A.m11 = k22/det; A.m12 = -k12/det; A.m22 = k11/det;
}
function solve(A) {
  const a = A.a, b = A.b, f = A.f, c = A.c[0], d = A.c[1], nx = c.nx, ny = c.ny;
  let p = f.P;
  f.P = cl(p - f.m*vel(a, b, f, ny, -nx), A.mu*(c.P + (A.n > 1 ? d.P : 0)));
  p = f.P - p; imp(a, b, f, p*ny, -p*nx);
  if (A.blk) { // 2-point block solver (Box2D v2)
    const ox = c.P, oy = d.P, k12 = A.k12;
    const bx = vel(a, b, c, nx, ny) - c.bias - ox/c.m - k12*oy, by = vel(a, b, d, nx, ny) - d.bias - k12*ox - oy/d.m;
    let x = -(A.m11*bx + A.m12*by), y = -(A.m12*bx + A.m22*by);
    if (x < 0 || y < 0) {
      x = -c.m*bx; y = 0;
      if (x < 0 || k12*x + by < 0) {
        x = 0; y = -d.m*by;
        if (y < 0 || k12*y + bx < 0) { x = y = 0; if (bx < 0 || by < 0) return; }
      }
    }
    c.P = x; d.P = y; imp(a, b, c, (x - ox)*nx, (x - ox)*ny); imp(a, b, d, (y - oy)*nx, (y - oy)*ny);
  } else for (let i = 0; i < A.n; i++) {
    const e = A.c[i], q = e.P;
    e.P = max(0, q + e.m*(e.bias - vel(a, b, e, nx, ny)));
    imp(a, b, e, (e.P - q)*nx, (e.P - q)*ny);
  }
}

export function createWorld({ gravity: g = { x: 0, y: 2000 }, bounds: { w: W = 390, h: H = 844 } = {}, seed = 1 } = {}) {
  g = { ...g };
  let a32 = seed | 0, nextId = 1, stamp = 0, lastH = 0, j = null;
  const gw = { ...g }, bodies = [], arbs = new Map(), act = [], hits = [], par = [], minT = [];
  const rng = () => { // mulberry32
    let t = Math.imul((a32 = (a32 + 0x6D2B79F5) | 0) ^ (a32 >>> 15), 1 | a32);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0)/4294967296;
  };
  function mk(type, { x = 0, y = 0, angle = 0, w = 20, h = 20, r = 10, mass, restitution = 0.2, friction = 0.5, data = null, vx = 0, vy = 0, av = 0, ...o } = {}) {
    const box = type === 'box', st = !!o.static || mass === 0;
    if (box) r = 0; else w = h = 2*r;
    const m = st ? 0 : mass > 0 ? mass : (box ? w*h : PI*r*r)/1000;
    const b = { id: nextId++, type, x, y, angle, vx, vy, av, w, h, r, hw: w/2, hh: h/2, mass: m,
      im: st ? 0 : 1/m, iI: st ? 0 : (box ? 12/(w*w + h*h) : 2/(r*r))/m, restitution, friction, static: st, sleeping: false, sleepT: 0, data };
    aabb(b);
    return b;
  }
  const walls = [0, 1, 2].map(() => mk('box', { static: 1, friction: 0.6, restitution: 0 })), G = walls[0];
  const frame = () => [[W/2, H + T, W + 4*T, 2*T], [-T, T - 24.5*H, 2*T, 51*H + 2*T], [W + T, T - 24.5*H, 2*T, 51*H + 2*T]]
    .forEach(([x, y, w, h], i) => aabb(Object.assign(walls[i], { x, y, w, h, hw: w/2, hh: h/2 }))); // floor top y = H; walls x = 0, W
  frame();
  const add = (type, o) => bodies[bodies.push(mk(type, o)) - 1];
  const live = (b) => !b.static && !b.sleeping;
  const wake = (b, keep) => { if (!b.static) { b.sleeping = false; if (!keep) b.sleepT = 0; } };
  const wakeAll = () => { for (const b of bodies) wake(b, 1); };
  const find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };

  function touch(a, b) {
    const n = collide(a, b), key = a.id*1e6 + b.id;
    let A = arbs.get(key);
    if (!n) return A && arbs.delete(key);
    if (!A) arbs.set(key, A = { a, b, n: 0, c: [ct(), ct()], f: ct() });
    for (let i = 0; i < n; i++) { // warm start from an old contact within 2 px
      const k = K[i]; k.P = 0;
      for (let q = 0; q < A.n; q++) if ((A.c[q].x - k.x) ** 2 + (A.c[q].y - k.y) ** 2 < 4) k.P = A.c[q].P;
    }
    for (let i = 0; i < n; i++) Object.assign(A.c[i], K[i]);
    A.n = n; A.stamp = stamp; A.mu = sqrt(a.friction*b.friction); A.e = max(a.restitution, b.restitution);
    act.push(A);
    if (live(b)) a.sleeping = false; // touch wakes, timer kept
    if (live(a)) b.sleeping = false;
  }

  function sub(h) {
    stamp++;
    const ratio = lastH ? h/lastH : 1, n = bodies.length, ld = 1/(1 + h*LIN_DAMP), ad = 1/(1 + h*ANG_DAMP);
    act.length = 0;
    for (let i = 0; i < n; i++) {
      const a = bodies[i], aq = !live(a);
      for (let k = i + 1; k < n; k++) if (!(aq && !live(bodies[k])) && ov(a, bodies[k])) touch(a, bodies[k]);
    }
    for (const b of bodies) if (live(b)) for (const w of walls) if (ov(w, b)) touch(w, b);
    for (const b of bodies) if (live(b)) { b.vx = (b.vx + g.x*h)*ld; b.vy = (b.vy + g.y*h)*ld; b.av *= ad; }
    for (const A of act) pre(A, 1/h, hits);
    for (const A of act) {
      const f = A.f, c = A.c[0];
      f.P *= ratio; imp(A.a, A.b, f, f.P*c.ny, -f.P*c.nx);
      for (let i = 0; i < A.n; i++) { const e = A.c[i]; e.P *= ratio; imp(A.a, A.b, e, e.P*e.nx, e.P*e.ny); }
    }
    const jb = j && j.b;
    if (jb) { // drag: implicit spring-damper
      const om = 2*PI*DRAG_HZ, kk = jb.mass*om*om, gam = 1/(h*(1.4*jb.mass*om + h*kk));
      for (let i = 0; i < 2; i++) {
        const x = jb.x + jb.c*j.lx - jb.s*j.ly, y = jb.y + jb.s*j.lx + jb.c*j.ly, e = prep(G, jb, JC, x, y, 1 - i, i);
        const P = cl(-(vel(G, jb, e, 1 - i, i) + (i ? y - j.ty : x - j.tx)*h*kk*gam)/(1/e.m + gam), jb.mass*4e4*h);
        imp(G, jb, e, P*(1 - i), P*i);
      }
      jb.av *= 0.98;
    }
    for (let it = 0; it < ITER; it++) for (const A of act) solve(A);
    for (const b of bodies) if (live(b)) {
      const v = len(b.vx, b.vy), f = v > MAXV ? MAXV/v : 1;
      b.vx *= f; b.vy *= f; b.x += b.vx*h; b.y += b.vy*h; b.angle += b.av*h;
      if (!(abs(b.x - W/2) < W + T && abs(b.y - H) < 50*H && isFinite(b.angle + b.av))) {
        b.x = W/2; b.y = -b.hh - b.hw; b.angle = b.vx = b.vy = b.av = 0; // lost: respawn
      }
      aabb(b);
    }
    // island sleeping: touching bodies sleep as one
    for (let i = 0; i < n; i++) {
      const b = bodies[i]; b.k = par[i] = i; minT[i] = Infinity;
      if (live(b)) b.sleepT = b === jb || len(b.vx, b.vy) > SLEEP_V || abs(b.av) > SLEEP_W ? 0 : b.sleepT + h;
    }
    for (const A of act) if (!A.a.static && !A.b.static) par[find(A.a.k)] = find(A.b.k);
    for (const b of bodies) if (live(b)) { const r = find(b.k); minT[r] = min(minT[r], b.sleepT); }
    for (const b of bodies) if (live(b) && minT[find(b.k)] >= SLEEP_T) { b.sleeping = true; b.vx = b.vy = b.av = 0; }
    arbs.forEach((A, key) => A.stamp !== stamp && arbs.delete(key));
    lastH = h;
  }

  return {
    bodies, hits, rng, // read-only; hits: impacts {x, y, speed, a, b}
    addBox: (o) => add('box', o),
    addCircle: (o) => add('circle', o),
    remove(b) { if (bodies.includes(b)) { bodies.splice(bodies.indexOf(b), 1); if (j && j.b === b) j = null; wakeAll(); } },
    step(dtMs) { // dt <= 50 ms in substeps <= 1/60 s; returns awake count
      const dt = min(+dtMs || 0, 50)/1000, n = Math.ceil(dt*60 - 1e-3);
      hits.length = 0;
      for (let i = 0; i < n; i++) sub(dt/n);
      return bodies.filter(live).length;
    },
    setGravity(x, y) { // wakes the pile on a >2% change
      g.x = +x || 0; g.y = +y || 0;
      if ((g.x - gw.x) ** 2 + (g.y - gw.y) ** 2 > 4e-4*(g.x*g.x + g.y*g.y) + 1) { gw.x = g.x; gw.y = g.y; wakeAll(); }
    },
    resize(w, h) { W = w; H = h; frame(); for (const b of bodies) if (!b.static) { b.x = max(0, min(W, b.x)); wake(b, 1); aabb(b); } },
    grab(b, x, y) { // at world point (x, y)
      const dx = x - b?.x, dy = y - b?.y;
      if (!bodies.includes(b) || b.static) return false;
      wake(b); j = { b, lx: b.c*dx + b.s*dy, ly: b.c*dy - b.s*dx, tx: x, ty: y };
      return true;
    },
    drag(x, y) { if (j) { j.tx = x; j.ty = y; } },
    release(vx, vy) { // fling in px/s, optional
      const b = j?.b, l = len(vx, vy), f = l > MAXV ? MAXV/l : 1;
      if (!b) return;
      if (isFinite(l)) { b.vx = vx*f; b.vy = vy*f; }
      j = null; wake(b);
    },
    shake(s = 900) { // keyboard alternative to drag
      for (const b of bodies) if (!b.static) { wake(b); b.vx += (rng() - 0.5)*s; b.vy -= (0.5 + rng()/2)*s; b.av += (rng() - 0.5)*12; }
    },
    sleepAll() { j = null; for (const b of bodies) if (!b.static) { b.sleeping = true; b.sleepT = SLEEP_T; b.vx = b.vy = b.av = 0; } },
    toJSON: () => ({ t: stamp, gravity: { ...g }, bounds: { w: W, h: H },
      bodies: bodies.map(({ id, type, x, y, angle, vx, vy, av, sleeping }) => ({ id, type, x, y, angle, vx, vy, av, sleeping })) }),
    restore(snap) { // from toJSON(), by id
      for (const s of snap.bodies) for (const b of bodies) if (b.id === s.id && !b.static) aabb(Object.assign(b, s, { sleepT: s.sleeping ? SLEEP_T : 0 }));
      j = null; arbs.clear();
    },
    destroy() { bodies.length = 0; arbs.clear(); j = null; },
  };
}
