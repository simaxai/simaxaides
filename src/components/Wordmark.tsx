import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/motion";

/* ── a tiny 5×5 pixel font ─────────────────────────────── */
const FONT: Record<string, string[]> = {
  S: ["█████", "█    ", "█████", "    █", "█████"],
  I: ["█████", "  █  ", "  █  ", "  █  ", "█████"],
  M: ["█   █", "██ ██", "█ █ █", "█   █", "█   █"],
  A: ["  █  ", " █ █ ", "█   █", "█████", "█   █"],
  X: ["█   █", " █ █ ", "  █  ", " █ █ ", "█   █"],
  P: ["█████", "█   █", "█████", "█    ", "█    "],
  R: ["█████", "█   █", "████ ", "█ █  ", "█  █ "],
  V: ["█   █", "█   █", "█   █", " █ █ ", "  █  "],
  T: ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
  E: ["█████", "█    ", "████ ", "█    ", "█████"],
  L: ["█    ", "█    ", "█    ", "█    ", "█████"],
  O: [" ███ ", "█   █", "█   █", "█   █", " ███ "],
  C: [" ████", "█    ", "█    ", "█    ", " ████"],
  F: ["█████", "█    ", "████ ", "█    ", "█    "],
};

const ROWS = 5;
const COLORS = ["#ffffff", "#ff3b30", "#007aff"];
const EASE = "cubic-bezier(.3,1.24,.5,1)";
const MOVE = 440;
/* the mark rewrites itself between these words while idle */
const WORDS = ["SIMAX AI", "PRIVATE", "LOCAL", "FAST"];
const WORD_MS = 7000;

type Pos = { x: number; y: number };
type LayCell = { r: number; c: number; g: number };
type Metrics = { cell: number; gap: number; unit: number; push: number; rad: number; snap: number };

/* lay a word out on the 5-row pixel grid */
function layoutWord(word: string): LayCell[] {
  const out: LayCell[] = [];
  let col = 0;
  let g = -1;
  for (const ch of word) {
    if (ch === " ") {
      col += 3;
      continue;
    }
    g += 1;
    const glyph = FONT[ch];
    if (!glyph) continue;
    glyph.forEach((row, r) =>
      row.split("").forEach((px, cl) => {
        if (px === "█") out.push({ r, c: col + cl, g });
      }),
    );
    col += 6;
  }
  return out;
}

const LAYOUTS = WORDS.map(layoutWord);
const POOL = Math.max(...LAYOUTS.map((l) => l.length));
const MAX_COLS = Math.max(...LAYOUTS.map((l) => Math.max(...l.map((c) => c.c)) + 1));

/* The unit is clamped by BOTH axes, so the mark always fits its stage —
   it can never spill past an edge on any viewport. */
function metricsFor(w: number, h: number): Metrics {
  const byWidth = Math.floor((w - 16) / MAX_COLS);
  const byHeight = Math.floor((h - 24) / ROWS);
  const unit = Math.max(8, Math.min(34, byWidth, byHeight));
  const gap = Math.max(2, Math.round(unit * 0.16));
  const cell = unit - gap;
  return {
    cell,
    gap,
    unit,
    push: Math.round(unit * 1.2),
    rad: Math.round(unit * 2.6),
    snap: Math.round(unit * 1.15),
  };
}

function homeOf(W: number, H: number, m: Metrics, layout: LayCell[]): Record<number, Pos> {
  const cols = Math.max(...layout.map((c) => c.c)) + 1;
  const ox = Math.round((W - cols * m.unit) / 2);
  const oy = Math.round((H - ROWS * m.unit) / 2);
  const out: Record<number, Pos> = {};
  layout.forEach((c, i) => {
    out[i] = { x: ox + c.c * m.unit, y: oy + c.r * m.unit };
  });
  return out;
}

function burstOf(
  W: number,
  H: number,
  m: Metrics,
  home: Record<number, Pos>,
  n: number,
): { pos: Record<number, Pos>; spin: Record<number, number> } {
  const cx = W / 2;
  const cy = H / 2;
  const pos: Record<number, Pos> = {};
  const spin: Record<number, number> = {};
  for (let i = 0; i < n; i++) {
    const h = home[i] ?? { x: cx, y: cy };
    let vx = h.x + m.unit / 2 - cx;
    let vy = h.y + m.unit / 2 - cy;
    const len = Math.hypot(vx, vy) || 1;
    vx /= len;
    vy /= len;
    const d = m.unit * (4 + Math.random() * 7);
    pos[i] = {
      x: Math.min(Math.max(h.x + vx * d + (Math.random() - 0.5) * m.unit * 2, 0), W - m.unit),
      y: Math.min(Math.max(h.y + vy * d + (Math.random() - 0.5) * m.unit * 2, 0), H - m.unit),
    };
    spin[i] = Math.round((Math.random() - 0.5) * 320);
  }
  return { pos, spin };
}

export default function Wordmark() {
  const [color, setColor] = useState(COLORS[0]);
  const colorIdxRef = useRef(0);
  const [wordIdx, setWordIdx] = useState(0);
  const wordIdxRef = useRef(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [sw, setSw] = useState(0);
  const [sh, setSh] = useState(0);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setSw(Math.round(el.clientWidth));
      setSh(Math.round(el.clientHeight));
    });
    setSw(Math.round(el.clientWidth));
    setSh(Math.round(el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const m = useMemo(() => metricsFor(sw || 1366, sh || 700), [sw, sh]);
  const layout = LAYOUTS[wordIdx];
  const activeN = layout.length;

  const [pos, setPos] = useState<Record<number, Pos>>({});
  const [spin, setSpin] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [flash, setFlash] = useState<number[]>([]);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [idle, setIdle] = useState(false);
  const [trail, setTrail] = useState<{ x: number; y: number; k: number }[]>([]);
  const [morphDelay, setMorphDelay] = useState<Record<number, string>>({});
  const [sparks, setSparks] = useState<{ x: number; y: number; dx: number; dy: number; k: number }[]>([]);
  const sparkKey = useRef(0);
  const typed = useRef("");
  const typedTimer = useRef<number | null>(null);

  const posRef = useRef(pos);
  posRef.current = pos;
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const homeRef = useRef<Record<number, Pos>>({});
  const dragRef = useRef<{ id: number; ox: number; oy: number; moved: boolean; lx: number; ly: number; vx: number; vy: number; origin: Pos } | null>(null);
  const dragRect = useRef<DOMRect | null>(null);
  const fieldRefs = useRef(new Map<number, HTMLDivElement>());
  const pointer = useRef({ x: 0, y: 0, active: false, speed: 0, t: 0 });
  const fieldFrame = useRef(0);
  const flashTimer = useRef<number | null>(null);
  const idleTimer = useRef<number | null>(null);
  const waveTimers = useRef<number[]>([]);
  const trailKey = useRef(0);
  const lastTrail = useRef<Pos | null>(null);
  const prevOut = useRef(true);
  const booted = useRef(false);

  const home = useMemo(() => (sw && sh ? homeOf(sw, sh, m, layout) : {}), [sw, sh, m, layout]);
  homeRef.current = home;

  const outOfPlace = useMemo(
    () =>
      layout.some((_, i) => {
        const p = pos[i];
        const h = home[i];
        return p && h && (Math.abs(p.x - h.x) > 1 || Math.abs(p.y - h.y) > 1);
      }),
    [pos, home, layout],
  );

  const pulse = useCallback((ids: number[]) => {
    setFlash(ids);
    if (flashTimer.current) window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash([]), 900);
  }, []);

  /* a small burst of sparks at the contact point when two squares trade places */
  const emitSparks = useCallback((x: number, y: number) => {
    if (prefersReducedMotion()) return;
    const batch: { x: number; y: number; dx: number; dy: number; k: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.6;
      const d = 18 + Math.random() * 22;
      sparkKey.current += 1;
      batch.push({ x, y, dx: Math.cos(ang) * d, dy: Math.sin(ang) * d, k: sparkKey.current });
    }
    setSparks((prev) => [...prev.slice(-12), ...batch]);
    window.setTimeout(() => {
      setSparks((prev) => prev.filter((s) => !batch.some((b) => b.k === s.k)));
    }, 560);
  }, []);

  const poke = useCallback(() => {
    setIdle(false);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setIdle(true), 7000);
  }, []);

  /* assemble the first word on mount */
  useEffect(() => {
    if (!sw || !sh || booted.current) return;
    if (prefersReducedMotion()) {
      setPos(home);
      booted.current = true;
      return;
    }
    const scatter: Record<number, Pos> = {};
    for (let i = 0; i < activeN; i++) {
      scatter[i] = { x: Math.random() * Math.max(sw - m.unit, 1), y: Math.random() * Math.max(sh - m.unit, 1) };
    }
    setPos(scatter);
    const t = window.setTimeout(() => {
      setPos(home);
      booted.current = true;
    }, 800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sw, sh]);

  /* morph the mark to a given word, rippling it in column by column */
  const morphTo = useCallback(
    (next: number) => {
      wordIdxRef.current = next;
      setWordIdx(next);
      const lay = LAYOUTS[next];
      const nh = homeOf(sw, sh, m, lay);
      /* merge: active cells fly to the new word, surplus cells dissolve in place */
      setPos((prev) => ({ ...prev, ...nh }));
      setSpin({});
      setSelected(null);
      const delays: Record<number, string> = {};
      lay.forEach((c, i) => {
        delays[i] = `${c.c * 16}ms`;
      });
      setMorphDelay(delays);
      window.setTimeout(() => setMorphDelay({}), 1400);
    },
    [sw, sh, m],
  );

  /* ── the mark rewrites itself: while idle & solved, it morphs to the next word ── */
  useEffect(() => {
    if (!booted.current || !idle || outOfPlace || drag || prefersReducedMotion()) return;
    const t = window.setTimeout(() => morphTo((wordIdx + 1) % WORDS.length), WORD_MS);
    return () => window.clearTimeout(t);
  }, [idle, outOfPlace, drag, wordIdx, morphTo]);

  /* type a word's letters and the mark spells it — "fast", "local", "private", "simax" */
  useEffect(() => {
    const targets = WORDS.map((w) => w.replace(/\s/g, "").toLowerCase());
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (selectedRef.current !== null || dragRef.current) return;
      const k = e.key.toLowerCase();
      if (!/^[a-z]$/.test(k)) return;
      typed.current = (typed.current + k).slice(-9);
      if (typedTimer.current) window.clearTimeout(typedTimer.current);
      typedTimer.current = window.setTimeout(() => {
        typed.current = "";
      }, 1300);
      const hit = targets.indexOf(typed.current);
      if (hit !== -1 && hit !== wordIdxRef.current) {
        poke();
        morphTo(hit);
        typed.current = "";
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (typedTimer.current) window.clearTimeout(typedTimer.current);
    };
  }, [morphTo, poke]);

  /* after a resize, never leave a square stranded off-stage:
     tidy words glide home; scattered ones are pulled back in too */
  useEffect(() => {
    if (!booted.current || drag) return;
    const outOfBounds = layout.some((_, i) => {
      const p = pos[i];
      return p && (p.x < -m.unit || p.y < -m.unit || p.x > sw || p.y > sh);
    });
    if (!outOfPlace || outOfBounds) setPos((prev) => ({ ...prev, ...home }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home, sw, sh]);

  useEffect(() => {
    const t = window.setTimeout(() => setIdle(true), 5500);
    return () => window.clearTimeout(t);
  }, []);

  /* squares fly home column by column */
  const flyHome = useCallback(
    (stagger: number) => {
      waveTimers.current.forEach((t) => window.clearTimeout(t));
      waveTimers.current = [];
      const groups = new Map<number, number[]>();
      layout.forEach((c, i) => {
        const list = groups.get(c.c) ?? [];
        list.push(i);
        groups.set(c.c, list);
      });
      [...groups.entries()]
        .sort((a, b) => a[0] - b[0])
        .forEach(([, ids], i) => {
          waveTimers.current.push(
            window.setTimeout(() => {
              setPos((prev) => {
                const next = { ...prev };
                ids.forEach((id) => {
                  if (homeRef.current[id]) next[id] = homeRef.current[id];
                });
                return next;
              });
              setSpin((prev) => {
                const next = { ...prev };
                ids.forEach((id) => {
                  next[id] = 0;
                });
                return next;
              });
            }, i * stagger),
          );
        });
    },
    [layout],
  );

  /* auto-repair: left alone, the current word re-reads itself into place */
  useEffect(() => {
    if (!idle || !outOfPlace) return;
    const t = window.setTimeout(() => flyHome(70), 2800);
    return () => window.clearTimeout(t);
  }, [idle, outOfPlace, flyHome]);

  /* completion wave when the word becomes readable */
  useEffect(() => {
    const became = prevOut.current && !outOfPlace && booted.current;
    prevOut.current = outOfPlace;
    if (!became) return;
    waveTimers.current.forEach((t) => window.clearTimeout(t));
    waveTimers.current = [];
    const byCol = new Map<number, number[]>();
    layout.forEach((c, i) => {
      const list = byCol.get(c.c) ?? [];
      list.push(i);
      byCol.set(c.c, list);
    });
    [...byCol.entries()]
      .sort((a, b) => a[0] - b[0])
      .forEach(([, ids], i) => {
        waveTimers.current.push(window.setTimeout(() => pulse(ids), i * 70));
      });
  }, [outOfPlace, layout, pulse]);

  /* classify every cell by its structural role in the letter: vertical stem,
     horizontal bar, diagonal stroke, or an endpoint/junction node */
  const anatomy = useMemo(() => {
    const keys = new Set(layout.map((c) => `${c.r},${c.c}`));
    const has = (r: number, c: number) => keys.has(`${r},${c}`);
    const stems: number[] = [];
    const bars: number[] = [];
    const diags: number[] = [];
    const nodes: number[] = [];
    layout.forEach((c, i) => {
      const up = has(c.r - 1, c.c);
      const dn = has(c.r + 1, c.c);
      const lf = has(c.r, c.c - 1);
      const rt = has(c.r, c.c + 1);
      const d1 = has(c.r - 1, c.c - 1) && has(c.r + 1, c.c + 1);
      const d2 = has(c.r - 1, c.c + 1) && has(c.r + 1, c.c - 1);
      if (d1 || d2) diags.push(i);
      else if (up && dn) stems.push(i);
      else if (lf && rt) bars.push(i);
      else nodes.push(i);
    });
    return { stems, bars, diags, nodes };
  }, [layout]);

  /* while idle & solved, the glow is a reading with meaning: it first recites the
     word letter by letter, then exposes its anatomy — stems, bars, diagonals, nodes.
     Each pulse answers "what am I looking at?" */
  useEffect(() => {
    if (!idle || outOfPlace || prefersReducedMotion()) return;
    const maxG = layout.reduce((a, c) => Math.max(a, c.g), 0);
    const letterPasses = Array.from({ length: maxG + 1 }, (_, g) =>
      layout.map((c, i) => (c.g === g ? i : -1)).filter((i) => i >= 0),
    );
    const sequence = [
      ...letterPasses,
      anatomy.stems,
      anatomy.bars,
      anatomy.diags,
      anatomy.nodes,
    ].filter((ids) => ids.length > 0);
    let step = -1;
    const id = window.setInterval(() => {
      step = (step + 1) % sequence.length;
      pulse(sequence[step]);
    }, 780);
    return () => window.clearInterval(id);
  }, [idle, outOfPlace, layout, anatomy, pulse]);

  const cycleColor = useCallback(() => {
    colorIdxRef.current = (colorIdxRef.current + 1) % COLORS.length;
    setColor(COLORS[colorIdxRef.current]);
  }, []);

  /* ── press-and-hold empty space: the cursor becomes a gravity well that
       gathers the squares; a quick tap just cycles the colour ── */
  const [attract, setAttract] = useState(false);
  const attractRef = useRef(false);
  attractRef.current = attract;
  const downRef = useRef<{ x: number; y: number; t: number; timer: number | null; fired: boolean } | null>(null);

  const onStageDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const timer = window.setTimeout(() => {
      if (downRef.current && !downRef.current.fired) {
        downRef.current.fired = true;
        setAttract(true);
      }
    }, 320);
    downRef.current = { x, y, t: performance.now(), timer, fired: false };
  }, []);

  const onStageUp = useCallback(() => {
    const d = downRef.current;
    if (d?.timer) window.clearTimeout(d.timer);
    if (d && !d.fired) cycleColor();
    downRef.current = null;
    setAttract(false);
  }, [cycleColor]);

  useEffect(
    () => () => {
      if (flashTimer.current) window.clearTimeout(flashTimer.current);
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
      waveTimers.current.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(fieldFrame.current);
    },
    [],
  );

  /* ── ambient field with velocity gusts ── */
  const applyField = useCallback(() => {
    fieldFrame.current = 0;
    const pt = pointer.current;
    const heldId = dragRef.current?.id;
    fieldRefs.current.forEach((el, id) => {
      if (!pt.active || id === heldId) {
        el.style.setProperty("--fx", "0px");
        el.style.setProperty("--fy", "0px");
        return;
      }
      const p = posRef.current[id];
      if (!p) return;
      const cx = p.x + m.cell / 2;
      const cy = p.y + m.cell / 2;
      const vx = cx - pt.x;
      const vy = cy - pt.y;
      const dist = Math.hypot(vx, vy);
      const R = m.unit * (attractRef.current ? 6 : 4);
      if (dist < R && dist > 0.01) {
        const boost = attractRef.current
          ? 2.4
          : 1 + Math.min(pt.speed / 1.6, 0.9);
        const dir = attractRef.current ? -1 : 1;
        const f = (1 - dist / R) * (m.unit * 0.28) * boost * dir;
        el.style.setProperty("--fx", `${((vx / dist) * f).toFixed(1)}px`);
        el.style.setProperty("--fy", `${((vy / dist) * f).toFixed(1)}px`);
      } else {
        el.style.setProperty("--fx", "0px");
        el.style.setProperty("--fy", "0px");
      }
    });
  }, [m.cell, m.unit]);

  const onStageMove = useCallback(
    (e: React.PointerEvent) => {
      /* moving before the hold fires cancels the gravity well (it was a swipe, not a press) */
      const d = downRef.current;
      if (d && d.timer && !d.fired && Math.hypot(e.clientX - (stageRef.current?.getBoundingClientRect().left ?? 0) - d.x, e.clientY - (stageRef.current?.getBoundingClientRect().top ?? 0) - d.y) > 7) {
        window.clearTimeout(d.timer);
        d.timer = null;
      }
      if (prefersReducedMotion()) return;
      const r = stageRef.current?.getBoundingClientRect();
      if (!r) return;
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      const now = performance.now();
      const dt = Math.max(now - pointer.current.t, 1);
      const mv = Math.hypot(nx - pointer.current.x, ny - pointer.current.y);
      pointer.current = {
        x: nx,
        y: ny,
        active: true,
        t: now,
        speed: pointer.current.speed * 0.7 + Math.min(mv / dt, 4) * 0.3,
      };
      if (!fieldFrame.current) fieldFrame.current = requestAnimationFrame(applyField);
    },
    [applyField],
  );

  const onStageLeave = useCallback(() => {
    pointer.current.active = false;
    pointer.current.speed = 0;
    if (!fieldFrame.current) fieldFrame.current = requestAnimationFrame(applyField);
  }, [applyField]);

  /* ── interactions ── */
  const neighboursOf = useCallback(
    (id: number) => {
      const hc = layout[id];
      if (!hc) return [] as number[];
      return layout
        .map((c, i) => ({ c, i }))
        .filter(({ c, i }) => i !== id && Math.abs(c.r - hc.r) <= 1 && Math.abs(c.c - hc.c) <= 1)
        .map(({ i }) => i);
    },
    [layout],
  );

  const pick = useCallback(
    (id: number) => {
      poke();
      const sel = selectedRef.current;
      if (sel === null) return setSelected(id);
      if (sel === id) return setSelected(null);
      const a = posRef.current[sel];
      const b = posRef.current[id];
      setPos((prev) => ({ ...prev, [sel]: prev[id], [id]: prev[sel] }));
      setSelected(null);
      if (a && b) emitSparks((a.x + b.x) / 2 + m.cell / 2, (a.y + b.y) / 2 + m.cell / 2);
      pulse([sel, id, ...neighboursOf(sel), ...neighboursOf(id)]);
    },
    [poke, pulse, neighboursOf, emitSparks, m.cell],
  );

  const cellAt = useCallback(
    (x: number, y: number, ignore?: number) => {
      for (let i = 0; i < activeN; i++) {
        if (i === ignore) continue;
        const p = posRef.current[i];
        if (!p) continue;
        if (x >= p.x - 6 && x <= p.x + m.cell + 6 && y >= p.y - 6 && y <= p.y + m.cell + 6) return i;
      }
      return null;
    },
    [activeN, m.cell],
  );

  /* the grid is magnetic: the nearest empty home slot within reach calls the square in */
  const nearestFreeHome = useCallback(
    (x: number, y: number, ignore: number, radius: number): Pos | null => {
      const homeNow = homeRef.current;
      const occupied = new Set<string>();
      for (let i = 0; i < activeN; i++) {
        if (i === ignore) continue;
        const p = posRef.current[i];
        if (p) occupied.add(`${Math.round(p.x)},${Math.round(p.y)}`);
      }
      let best: Pos | null = null;
      let bd = Infinity;
      for (let i = 0; i < activeN; i++) {
        const h = homeNow[i];
        if (!h) continue;
        if (occupied.has(`${Math.round(h.x)},${Math.round(h.y)}`)) continue;
        const d = Math.hypot(x - h.x, y - h.y);
        if (d < bd) {
          bd = d;
          best = h;
        }
      }
      return bd <= radius ? best : null;
    },
    [activeN],
  );

  const clamp = useCallback(
    (x: number, y: number): Pos => ({
      x: Math.min(Math.max(x, 0), Math.max(sw - m.cell, 0)),
      y: Math.min(Math.max(y, 0), Math.max(sh - m.cell, 0)),
    }),
    [sw, sh, m.cell],
  );

  const handleMove = (e: React.PointerEvent, id: number) => {
    const d = dragRef.current;
    if (!d || d.id !== id || !dragRect.current) return;
    const r = dragRect.current;
    const next = clamp(e.clientX - r.left - d.ox, e.clientY - r.top - d.oy);
    if (!d.moved) {
      const cur = posRef.current[id];
      if (cur && (Math.abs(next.x - cur.x) > 4 || Math.abs(next.y - cur.y) > 4)) d.moved = true;
      else return;
    }
    d.vx = d.vx * 0.7 + (next.x - d.lx) * 0.3;
    d.vy = d.vy * 0.7 + (next.y - d.ly) * 0.3;
    d.lx = next.x;
    d.ly = next.y;
    setDrag({ id, x: next.x, y: next.y });
    setOver(cellAt(e.clientX - r.left, e.clientY - r.top, id));
    const lt = lastTrail.current;
    if (!lt || Math.hypot(next.x - lt.x, next.y - lt.y) > 10) {
      lastTrail.current = next;
      trailKey.current += 1;
      const k = trailKey.current;
      setTrail((prev) => [...prev.slice(-3), { x: next.x, y: next.y, k }]);
    }
  };

  const handleUp = (e: React.PointerEvent, id: number) => {
    const d = dragRef.current;
    if (!d || d.id !== id) return;
    dragRef.current = null;
    setDrag(null);
    setOver(null);
    setTrail([]);
    lastTrail.current = null;
    const r = dragRect.current;
    dragRect.current = null;
    if (!r) return;
    if (!d.moved) return pick(id);

    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    /* a flick aimed at another square counts as a throw-to-swap, even if released early */
    const speed = Math.hypot(d.vx, d.vy);
    const proj =
      speed > 2.5 && !prefersReducedMotion()
        ? { x: px + d.vx * 7, y: py + d.vy * 7 }
        : { x: px, y: py };
    const target = cellAt(px, py, id) ?? cellAt(proj.x, proj.y, id);
    if (target !== null) {
      const a = posRef.current[id];
      const b = posRef.current[target];
      setPos((prev) => ({ ...prev, [id]: prev[target], [target]: prev[id] }));
      if (a && b) emitSparks((a.x + b.x) / 2 + m.cell / 2, (a.y + b.y) / 2 + m.cell / 2);
      pulse([id, target, ...neighboursOf(id), ...neighboursOf(target)]);
      return;
    }
    const hme = homeRef.current[id];
    if (hme && Math.hypot(px - d.ox - hme.x, py - d.oy - hme.y) < m.snap) {
      setPos((prev) => {
        const occupant = Object.keys(prev)
          .map(Number)
          .find(
            (i) =>
              i !== id &&
              i < activeN &&
              prev[i] &&
              hme &&
              Math.abs(prev[i].x - hme.x) < 1 &&
              Math.abs(prev[i].y - hme.y) < 1,
          );
        return occupant !== undefined ? { ...prev, [id]: hme, [occupant]: prev[id] } : { ...prev, [id]: hme };
      });
      pulse([id, ...neighboursOf(id)]);
      return;
    }
    /* any empty home slot nearby will take it in — the word fills itself */
    const slot = nearestFreeHome(px - d.ox, py - d.oy, id, m.snap * 1.6);
    if (slot) {
      setPos((prev) => ({ ...prev, [id]: slot }));
      pulse([id]);
      return;
    }
    setPos((prev) => ({ ...prev, [id]: d.origin }));
  };

  const startDrag = (e: React.PointerEvent, id: number) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    poke();
    setHovered(null);
    const cur = posRef.current[id];
    const stage = stageRef.current;
    if (!cur || !stage) return;
    const el = e.currentTarget as HTMLDivElement;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* capture unsupported */
    }
    const r = stage.getBoundingClientRect();
    dragRect.current = r;
    dragRef.current = { id, ox: e.clientX - r.left - cur.x, oy: e.clientY - r.top - cur.y, moved: false, lx: cur.x, ly: cur.y, vx: 0, vy: 0, origin: { ...cur } };
    setDrag({ id, x: cur.x, y: cur.y });
  };

  const rebuild = () => {
    if (!sw || !sh || prefersReducedMotion()) return;
    poke();
    setSelected(null);
    const { pos: burst, spin: spins } = burstOf(sw, sh, m, homeRef.current, activeN);
    setPos((prev) => ({ ...prev, ...burst }));
    setSpin(spins);
    pulse(layout.map((_, i) => i));
    /* every rebuild is a transformation: next word, next colour */
    cycleColor();
    window.setTimeout(() => morphTo((wordIdxRef.current + 1) % WORDS.length), 620);
  };

  const goHome = (id: number) => {
    poke();
    const h = homeRef.current[id];
    if (!h) return;
    setPos((prev) => ({ ...prev, [id]: h }));
    setSpin((prev) => ({ ...prev, [id]: 0 }));
    setSelected(null);
    pulse([id]);
  };

  /* arrows nudge the selected square; Esc releases */
  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => {
      const dir: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
      const d = dir[e.key];
      if (!d) {
        if (e.key === "Escape") setSelected(null);
        return;
      }
      e.preventDefault();
      const cur = posRef.current[selected];
      if (!cur) return;
      const tx = clamp(cur.x + d[0] * m.unit, cur.y + d[1] * m.unit);
      const occ = cellAt(tx.x + m.cell / 2, tx.y + m.cell / 2, selected);
      if (occ !== null) {
        const a = selected;
        const b = occ;
        setPos((prev) => ({ ...prev, [a]: prev[b], [b]: prev[a] }));
        pulse([a, b]);
      } else {
        pulse([selected]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, m.unit, m.cell, clamp, cellAt, pulse]);

  /* ── derived hover awareness ── */
  const neighbours = useMemo(() => {
    if (hovered === null) return new Set<number>();
    return new Set(neighboursOf(hovered));
  }, [hovered, neighboursOf]);

  const letterMates = useMemo(() => {
    if (hovered === null) return new Set<number>();
    const hg = layout[hovered]?.g;
    if (hg === undefined) return new Set<number>();
    return new Set(layout.map((c, i) => ({ c, i })).filter(({ c, i }) => c.g === hg && i !== hovered).map(({ i }) => i));
  }, [hovered, layout]);

  const letterState = useMemo(() => {
    const byG = new Map<number, boolean>();
    layout.forEach((c, i) => {
      const p = pos[i];
      const h = home[i];
      const ok = !!p && !!h && Math.abs(p.x - h.x) <= 1 && Math.abs(p.y - h.y) <= 1;
      byG.set(c.g, (byG.get(c.g) ?? true) && ok);
    });
    const solved = new Set<number>();
    const broken = new Set<number>();
    if (outOfPlace) {
      layout.forEach((c, i) => {
        if (byG.get(c.g)) solved.add(i);
        else broken.add(i);
      });
    }
    return { solved, broken };
  }, [pos, home, layout, outOfPlace]);
  const solvedLetters = letterState.solved;
  const brokenLetters = letterState.broken;

  /* while dragging, the held square's family (its letter) reaches back to it */
  const dragFamily = useMemo(() => {
    if (!drag) return [] as number[];
    const g = layout[drag.id]?.g;
    if (g === undefined) return [];
    return layout.map((c, i) => (c.g === g && i !== drag.id ? i : -1)).filter((i) => i >= 0);
  }, [drag, layout]);

  const homePull = useMemo(() => {
    if (!drag) return null;
    const h = home[drag.id];
    if (!h) return null;
    const dist = Math.hypot(drag.x - h.x, drag.y - h.y);
    return { h, strength: Math.max(0, 1 - dist / (m.unit * 7)) };
  }, [drag, home, m.unit]);

  /* while dragging, the grid offers its nearest empty slot as an invite */
  const inviteSlot = useMemo(() => {
    if (!drag) return null;
    return nearestFreeHome(drag.x, drag.y, drag.id, m.unit * 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag, m.unit, nearestFreeHome]);

  if (!sw) return <div ref={stageRef} className="absolute inset-0" aria-hidden="true" />;

  return (
    <div
      ref={stageRef}
      className="absolute inset-0"
      aria-hidden="true"
      onDoubleClick={rebuild}
      onPointerDown={onStageDown}
      onPointerUp={onStageUp}
      onPointerCancel={onStageUp}
      onPointerMove={onStageMove}
      onPointerLeave={onStageLeave}
    >
      {/* while dragging, the held square stays tied to its letter-family by thin threads */}
      {drag &&
        dragFamily.map((fid) => {
          const fp = pos[fid];
          if (!fp) return null;
          const a = { x: drag.x + m.cell / 2, y: drag.y + m.cell / 2 };
          const b = { x: fp.x + m.cell / 2, y: fp.y + m.cell / 2 };
          const ddx = b.x - a.x;
          const ddy = b.y - a.y;
          const len = Math.hypot(ddx, ddy);
          if (len < m.unit) return null;
          const op = Math.max(0.04, 0.16 - len / (m.unit * 60));
          return (
            <div
              key={`fam-${fid}`}
              className="pointer-events-none absolute"
              style={{
                left: a.x,
                top: a.y,
                width: len,
                height: 1,
                transformOrigin: "0 50%",
                transform: `rotate(${(Math.atan2(ddy, ddx) * 180) / Math.PI}deg)`,
                background: color,
                opacity: op,
              }}
            />
          );
        })}

      {/* while dragging, the mark reveals its own skeleton: faint home slots */}
      {drag &&
        Object.values(home).map((h, i) => (
          <div
            key={`slot-${i}`}
            className="pointer-events-none absolute rounded-full"
            style={{
              left: h.x + m.cell / 2 - 1.5,
              top: h.y + m.cell / 2 - 1.5,
              width: 3,
              height: 3,
              backgroundColor: color,
              opacity: 0.14,
            }}
          />
        ))}

      {/* gravity well indicator while holding empty space */}
      {attract && pointer.current.active && (
        <div
          className="wm-well pointer-events-none absolute rounded-full"
          style={{
            left: pointer.current.x,
            top: pointer.current.y,
            width: m.unit * 6,
            height: m.unit * 6,
            border: `1px solid ${color}`,
            opacity: 0.3,
          }}
        />
      )}
      {trail.map((t, i) => (
        <div
          key={t.k}
          className="wm-trail pointer-events-none absolute"
          style={{ left: t.x, top: t.y, width: m.cell, height: m.cell, backgroundColor: color, opacity: 0.06 + i * 0.05 }}
        />
      ))}

      {/* contact sparks when two squares trade places */}
      {sparks.map((s) => (
        <div
          key={s.k}
          className="wm-spark pointer-events-none absolute rounded-full"
          style={{
            left: s.x,
            top: s.y,
            width: 4,
            height: 4,
            backgroundColor: color,
            "--dx": `${s.dx}px`,
            "--dy": `${s.dy}px`,
          } as React.CSSProperties}
        />
      ))}

      {Array.from({ length: POOL }, (_, i) => {
        const active = i < activeN;
        const cell = layout[i];
        const held = drag?.id === i;
        const base = held ? { x: drag!.x, y: drag!.y } : pos[i] ?? { x: 0, y: sh + m.unit * 2 };

        let dx = 0;
        let dy = 0;
        if (drag && !held && active) {
          const px = drag.x + m.cell / 2;
          const py = drag.y + m.cell / 2;
          const cx = base.x + m.cell / 2;
          const cy = base.y + m.cell / 2;
          const vx = cx - px;
          const vy = cy - py;
          const dist = Math.hypot(vx, vy);
          if (dist < m.rad && dist > 0.01) {
            const f = (1 - dist / m.rad) * m.push;
            dx = (vx / dist) * f;
            dy = (vy / dist) * f;
          }
        }

        const isOver = over === i;
        const isFlash = flash.includes(i);
        const isSelected = selected === i;
        const isHovered = hovered === i;
        const isNeighbour = neighbours.has(i);
        const isMate = letterMates.has(i);
        const isSolved = solvedLetters.has(i);
        const isBroken = brokenLetters.has(i);
        const isFamilyCall =
          !!drag && !held && dragFamily.includes(i) && (homePull?.strength ?? 0) > 0.55;
        const glowOpacity =
          held || isFlash ? 0.6 : isSelected || isOver ? 0.42 : isHovered ? 0.26 : isFamilyCall ? 0.22 : isNeighbour ? 0.14 : isMate ? 0.11 : isSolved ? 0.08 : 0;

        let ex = 0;
        let ey = 0;
        if (held && homePull && homePull.strength > 0.6) {
          const k = (homePull.strength - 0.6) * 0.55;
          ex = (homePull.h.x - base.x) * k;
          ey = (homePull.h.y - base.y) * k;
        }

        return (
          <div
            key={i}
            data-wm
            className="pointer-events-auto absolute"
            style={{
              left: 0,
              top: 0,
              transform: `translate(${base.x + dx + ex}px,${base.y + dy + ey}px) rotate(${spin[i] ?? 0}deg)`,
              transition: held ? "none" : `transform ${MOVE}ms ${EASE}, opacity 500ms ease`,
              transitionDelay: held ? "0ms" : (morphDelay[i] ?? "0ms"),
              opacity: active ? 1 : 0,
              cursor: held ? "grabbing" : "grab",
              touchAction: "none",
              zIndex: held ? 20 : 10,
              willChange: "transform",
              pointerEvents: active ? "auto" : "none",
            }}
            onPointerDown={(e) => active && startDrag(e, i)}
            onPointerMove={(e) => handleMove(e, i)}
            onPointerUp={(e) => handleUp(e, i)}
            onPointerCancel={(e) => handleUp(e, i)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              if (active) goHome(i);
            }}
            onPointerEnter={() => active && setHovered(i)}
            onPointerLeave={() => setHovered((v) => (v === i ? null : v))}
          >
            <div
              className="absolute rounded-full pointer-events-none"
              style={{
                width: m.cell * 2.4,
                height: m.cell * 2.4,
                top: -(m.cell * 0.7),
                left: -(m.cell * 0.7),
                background: `radial-gradient(circle, ${color} 0%, transparent 72%)`,
                opacity: glowOpacity,
                filter: "blur(6px)",
                transition: "opacity 500ms ease-out",
              }}
            />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: Math.max(m.cell + 10, 26), height: Math.max(m.cell + 10, 26) }} />
            <div
              className="wm-field"
              ref={(el) => {
                if (el) fieldRefs.current.set(i, el);
                else fieldRefs.current.delete(i);
              }}
            >
              {isSelected && (
                <div className="wm-sel pointer-events-none absolute" style={{ inset: -3, border: `1.5px solid ${color}`, borderRadius: 2 }} />
              )}
              <div
                className="wm-cell"
                style={{
                  width: m.cell,
                  height: m.cell,
                  backgroundColor: color,
                  filter: isBroken ? "brightness(0.5)" : "none",
                  animationDelay: `${(cell?.c ?? 0) * 16 + (cell?.r ?? 0) * 46}ms, ${i * 70}ms`,
                  transition: `background-color 420ms linear ${(cell?.c ?? 0) * 18}ms, filter 600ms ease`,
                }}
              />
            </div>
          </div>
        );
      })}

      {drag && homePull && homePull.strength > 0.72 && (
        <div className="wm-ring pointer-events-none absolute" style={{ left: homePull.h.x, top: homePull.h.y, width: m.cell, height: m.cell, border: `1.5px solid ${color}`, borderRadius: 2 }} />
      )}

      {drag && homePull && (() => {
        const a = { x: drag.x + m.cell / 2, y: drag.y + m.cell / 2 };
        const b = { x: homePull.h.x + m.cell / 2, y: homePull.h.y + m.cell / 2 };
        const ddx = b.x - a.x;
        const ddy = b.y - a.y;
        const len = Math.hypot(ddx, ddy);
        if (len < m.unit * 1.2) return null;
        return (
          <div
            className="pointer-events-none absolute"
            style={{
              left: a.x,
              top: a.y,
              width: len,
              height: 1,
              transformOrigin: "0 50%",
              transform: `rotate(${(Math.atan2(ddy, ddx) * 180) / Math.PI}deg)`,
              background: `linear-gradient(90deg, ${color}, transparent)`,
              opacity: Math.min(0.32, 0.06 + (len / (m.unit * 16)) * 0.3),
            }}
          />
        );
      })()}

      {drag && homePull && homePull.strength > 0.02 && !over && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: homePull.h.x,
            top: homePull.h.y,
            width: m.cell,
            height: m.cell,
            backgroundColor: color,
            opacity: 0.08 + homePull.strength * 0.42,
            filter: "blur(1px)",
          }}
        />
      )}

      {/* the grid's invite: nearest empty slot glows softly while you drag */}
      {drag && !over && inviteSlot && (
        <div
          className="pointer-events-none absolute"
          style={{
            left: inviteSlot.x,
            top: inviteSlot.y,
            width: m.cell,
            height: m.cell,
            backgroundColor: color,
            opacity: 0.1,
            filter: "blur(1px)",
            transition: "left 200ms ease, top 200ms ease, opacity 300ms ease",
          }}
        />
      )}

      {selected !== null && home[selected] && (
        <div className="pointer-events-none absolute" style={{ left: home[selected].x, top: home[selected].y, width: m.cell, height: m.cell, backgroundColor: color, opacity: 0.11, filter: "blur(1px)" }} />
      )}


      {drag && over !== null && pos[over] && (
        <div className="pointer-events-none absolute" style={{ left: pos[over].x, top: pos[over].y, width: m.cell, height: m.cell, backgroundColor: color, opacity: 0.16, filter: "blur(1px)" }} />
      )}
    </div>
  );
}
