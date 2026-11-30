import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

const query = (q) => window.matchMedia(q);

export const BREAKPOINTS = {
  sm: "(max-width: 767px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 1024px)",
  rm: "(prefers-reduced-motion: reduce)",
  fine: "(hover: hover) and (pointer: fine)",
};

export function createApp(extraState = {}) {
  const listeners = new Map();

  const app = {
    gsap,
    ScrollTrigger,
    SplitText,
    lenis: null,
    mq: Object.fromEntries(Object.entries(BREAKPOINTS).map(([k, q]) => [k, query(q)])),
    state: {
      fontsReady: false,
      webglProgress: 0,
      compiled: false,
      webglFailed: false,
      revealing: false,
      revealed: false,
      scroll: 0,
      limit: 0,
      velocity: 0,
      direction: 0,
      progress: 0,
      ...extraState,
    },
    pointer: { x: 0, y: 0, nx: 0, ny: 0, x01: 0.5, y01: 0.5, moved: false },

    on(evt, fn) {
      if (!listeners.has(evt)) listeners.set(evt, new Set());
      listeners.get(evt).add(fn);
      return () => listeners.get(evt)?.delete(fn);
    },
    once(evt, fn) {
      const off = app.on(evt, (p) => {
        off();
        fn(p);
      });
      return off;
    },
    emit(evt, payload) {
      listeners.get(evt)?.forEach((fn) => {
        try {
          fn(payload);
        } catch (e) {
          console.error(`[app] ${evt} listener failed`, e);
        }
      });
    },
  };

  return app;
}

export function trackPointer(app) {
  const p = app.pointer;
  const set = (x, y) => {
    p.x = x;
    p.y = y;
    p.x01 = x / innerWidth;
    p.y01 = 1 - y / innerHeight;
    p.nx = p.x01 * 2 - 1;
    p.ny = p.y01 * 2 - 1;
    p.moved = true;
  };
  addEventListener("pointermove", (e) => set(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", (e) => set(e.clientX, e.clientY), { passive: true });
}

export function trackResize(app) {
  let w = innerWidth;
  let h = innerHeight;
  addEventListener("resize", () => {
    if (innerWidth === w && innerHeight === h) return;
    w = innerWidth;
    h = innerHeight;
    app.emit("resize", { w, h });
  });
}
