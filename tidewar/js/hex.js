// Hex-Geometrie und Zufall. Spitze Hexfelder, ungerade Zeilen um ein halbes Feld nach rechts versetzt.
const Hex = (() => {
  // Nachbarn im Uhrzeigersinn: O, SO, SW, W, NW, NO – je für gerade und ungerade Zeilen.
  const DIR = [
    [
      [1, 0],
      [0, 1],
      [-1, 1],
      [-1, 0],
      [-1, -1],
      [0, -1],
    ],
    [
      [1, 0],
      [1, 1],
      [0, 1],
      [-1, 0],
      [0, -1],
      [1, -1],
    ],
  ];
  const X = Math.sqrt(3); // Breite eines Feldes bei Radius 1
  /** Mittelpunkt des Feldes in der Ebene (Radius 1). */
  const pos = (c, r) => [X * (c + (r & 1 ? 0.5 : 0)), 1.5 * r];
  /** Feld, in dem der Punkt der Ebene liegt. */
  const from = (x, y) => {
    const q = x / X - y / 3,
      s = (2 / 3) * y;
    let a = Math.round(q),
      b = Math.round(-q - s),
      z = Math.round(s);
    const da = Math.abs(a - q),
      db = Math.abs(b + q + s),
      dz = Math.abs(z - s);
    if (da > db && da > dz) a = -b - z;
    else if (dz >= db) z = -a - b;
    return { c: a + (z - (z & 1)) / 2, r: z };
  };
  const cube = (c, r) => {
    const x = c - (r - (r & 1)) / 2;
    return [x, r, -x - r];
  };
  const d0 = (c1, r1, c2, r2) => {
    const x = c1 - (r1 - (r1 & 1)) / 2 - (c2 - (r2 - (r2 & 1)) / 2),
      z = r1 - r2;
    return Math.max(Math.abs(x), Math.abs(z), Math.abs(x + z));
  };
  /** Abstand zweier Dinge mit c/r und optional c2/r2 (große Einheiten belegen zwei Felder). */
  const dist = (a, b) => {
    let m = d0(a.c, a.r, b.c, b.r);
    if (a.c2 != null) m = Math.min(m, d0(a.c2, a.r2, b.c, b.r));
    if (b.c2 != null) {
      m = Math.min(m, d0(a.c, a.r, b.c2, b.r2));
      if (a.c2 != null) m = Math.min(m, d0(a.c2, a.r2, b.c2, b.r2));
    }
    return m;
  };
  const cache = new Map();
  /** Nachbarschaftstabelle: topo(W, H)[i] = Liste [Richtung, Nachbarindex, …] als flache Paare. */
  const topo = (W, H) => {
    const k = W * 4096 + H;
    let t = cache.get(k);
    if (!t) {
      t = [];
      for (let r = 0; r < H; r++)
        for (let c = 0; c < W; c++) {
          const l = [];
          DIR[r & 1].forEach(([dc, dr], d) => {
            const x = c + dc,
              y = r + dr;
            if (x >= 0 && y >= 0 && x < W && y < H) l.push(d, y * W + x);
          });
          t.push(l);
        }
      cache.set(k, t);
    }
    return t;
  };
  const nb = (W, H, c, r) =>
    DIR[r & 1].map(([a, b]) => [c + a, r + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H);
  const adj = (c, r, x, y) => DIR[r & 1].some(([a, b]) => c + a == x && r + b == y);
  /** Richtung 0–5 von einem Feld zum Nachbarn, sonst -1. */
  const dir = (c, r, x, y) => DIR[r & 1].findIndex(([a, b]) => c + a == x && r + b == y);
  /** Alle Felder im Umkreis n. */
  const disk = (W, H, c, r, n) => {
    const l = [];
    for (let y = Math.max(0, r - n); y <= Math.min(H - 1, r + n); y++)
      for (let x = Math.max(0, c - n - 1); x <= Math.min(W - 1, c + n + 1); x++)
        if (d0(c, r, x, y) <= n) l.push([x, y]);
    return l;
  };

  // ---- Zufall: mulberry32, Zustand liegt in o.rng, damit Partien wiederholbar sind ----
  const rnd = (o) => {
    let t = (o.rng = (o.rng + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = (o, l) => l[Math.floor(rnd(o) * l.length)];
  const weigh = (o, w) => {
    const k = Object.keys(w);
    let s = rnd(o) * k.reduce((a, x) => a + w[x], 0);
    for (const x of k) if ((s -= w[x]) < 0) return x;
    return k[k.length - 1];
  };
  const shuffle = (o, l) => {
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(rnd(o) * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  // ---------- Überall gleich rechnen ----------
  // Math.sin, Math.cos, Math.hypot und ** 2 darf jeder Browser in der letzten Stelle anders runden. Beim Bau einer Karte kann das
  // über ein Feld entscheiden, und in einer Fernpartie stünden zwei verschiedene Karten auf dem Tisch. Diese hier bestehen nur aus
  // Grundrechenarten und der Wurzel, und die sind genau festgelegt. Verfahren und Zahlen wie in fdlibm (Sun, 1993); gedacht für
  // Winkel bis zu einigen Tausend.
  const turnOf = (x) => {
    // Rest zum nächsten Vielfachen n von π/2, in zwei Zahlen: Eine allein verlöre bei großen Winkeln zu viele Stellen
    const n = Math.round(x * 0.6366197723675814),
      t = x - n * 1.5707963267341256,
      w0 = n * 6.077100506303966e-11,
      r = t - w0,
      w = n * 2.0222662487959506e-21 - (t - r - w0),
      a = r - w;
    return [a, r - a - w, n & 3];
  };
  const sinOf = (x, y) => {
    const z = x * x,
      v = z * x,
      r = 0.00833333333332249 + z * (-0.0001984126982985795 + z * (0.0000027557313707070068 + z * (-2.5050760253406863e-8 + z * 1.58969099521155e-10)));
    return x - (z * (0.5 * y - v * r) - y + v * 0.16666666666666632);
  };
  const cosOf = (x, y) => {
    const z = x * x,
      r = z * (0.0416666666666666 + z * (-0.001388888888887411 + z * (0.00002480158728947673 + z * (-2.7557314351390663e-7 + z * (2.087572321298175e-9 + z * -1.1359647557788195e-11))))),
      h = 0.5 * z,
      w = 1 - h;
    return w + (1 - w - h + (z * r - x * y));
  };
  const sin = (x) => {
    const [a, b, q] = turnOf(x),
      v = q & 1 ? cosOf(a, b) : sinOf(a, b);
    return q & 2 ? -v : v;
  };
  const cos = (x) => {
    const [a, b, q] = turnOf(x),
      v = q & 1 ? sinOf(a, b) : cosOf(a, b);
    return q == 1 || q == 2 ? -v : v;
  };
  const sq = (x) => x * x;
  /** Länge des Pfeils (x, y). */
  const len = (x, y) => Math.sqrt(x * x + y * y);

  /** Zahl aus Text oder Zahlen, z. B. für Karten-Codes. */
  const hash = (...a) => {
    let h = 2166136261;
    for (const ch of a.join("|")) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    return (h ^ (h >>> 15)) >>> 0;
  };

  /** Billigster Weg über Feldindizes. cost(i, j, dir) >= 90 heißt gesperrt. Liefert Indizes oder null. */
  const path = (W, H, a, goal, cost, max = 1e9) => {
    const T = topo(W, H),
      D = new Float64Array(W * H).fill(Infinity),
      P = new Int32Array(W * H).fill(-1),
      q = heap(),
      end = typeof goal == "function" ? goal : (i) => i == goal;
    D[a] = 0;
    q.push(a, 0);
    while (q.size()) {
      const [i, d] = q.pop();
      if (d > D[i]) continue;
      if (end(i)) {
        const l = [];
        for (let k = i; k >= 0; k = P[k]) l.unshift(k);
        return l;
      }
      const n = T[i];
      for (let k = 0; k < n.length; k += 2) {
        const w = cost(i, n[k + 1], n[k]);
        if (w >= 90) continue;
        const e = d + w;
        if (e < D[n[k + 1]] && e <= max) {
          D[n[k + 1]] = e;
          P[n[k + 1]] = i;
          q.push(n[k + 1], e);
        }
      }
    }
    return null;
  };
  /** Kleiner binärer Heap [Index, Kosten]; bei Gleichstand gewinnt der frühere Eintrag. */
  const heap = () => {
    const I = [],
      K = [],
      N = [];
    let n = 0;
    const less = (a, b) => K[a] < K[b] || (K[a] == K[b] && N[a] < N[b]),
      sw = (a, b) => {
        [I[a], I[b]] = [I[b], I[a]];
        [K[a], K[b]] = [K[b], K[a]];
        [N[a], N[b]] = [N[b], N[a]];
      };
    return {
      size: () => I.length,
      push(i, k) {
        let a = I.length;
        I.push(i);
        K.push(k);
        N.push(n++);
        while (a > 0) {
          const b = (a - 1) >> 1;
          if (!less(a, b)) break;
          sw(a, b);
          a = b;
        }
      },
      pop() {
        const z = I.length - 1;
        sw(0, z);
        const v = [I.pop(), K.pop()];
        N.pop();
        let a = 0;
        for (;;) {
          let b = a * 2 + 1;
          if (b >= I.length) break;
          if (b + 1 < I.length && less(b + 1, b)) b++;
          if (!less(b, a)) break;
          sw(a, b);
          a = b;
        }
        return v;
      },
    };
  };
  /** Zu einem Weg aus Feldern [c, r] mit Angaben on[i]: liefert zu einem Weltort (x, z) die Angabe des nächsten Wegfelds. */
  const along = (path, on) => {
    const P = path.map(([c, r]) => pos(c, r));
    return (x, z) => {
      let b = 0,
        d = Infinity;
      P.forEach(([a, e], i) => {
        const q = (a - x) ** 2 + (e - z) ** 2;
        if (q < d) (d = q), (b = i);
      });
      return on[b];
    };
  };
  return {
    DIR,
    X,
    pos,
    from,
    cube,
    d0,
    dist,
    topo,
    nb,
    adj,
    dir,
    disk,
    rnd,
    pick,
    weigh,
    shuffle,
    hash,
    sin,
    cos,
    sq,
    len,
    path,
    along,
    heap,
  };
})();
