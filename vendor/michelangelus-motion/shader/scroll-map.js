const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export const TRANSITION = { horizontal: 0, vertical: 1, iris: 2 };

export class SceneScrollMap {
  constructor({ ids, table, epsilon = 0.005, root = "[data-scene-scroll-root]", segmentAttr = "data-scene-scroll-segment" }) {
    this.ids = ids;
    this.table = table;
    this.epsilon = epsilon;
    this.rootSelector = root;
    this.segmentAttr = segmentAttr;
    this.segments = {};
    this.progressRanges = {};
    this.transitions = [];
    this.sceneHeight = innerHeight;
    this.measured = false;
    this.result = {
      sceneProgress: Object.fromEntries(ids.map((id) => [id, 0])),
      scene1: ids[0],
      scene2: null,
      progress: 0,
      style: 0,
    };
  }

  updateSceneHeight(isTouch, lastWidth, width) {
    if (isTouch && lastWidth === width && this.measured) return;
    this.sceneHeight = innerHeight;
  }

  measure() {
    const root = document.querySelector(this.rootSelector);
    const vh = this.sceneHeight || innerHeight;
    const scrollY = window.scrollY;
    const segs = {};
    let cursor = 0;
    for (const id of this.ids) {
      const el = root?.querySelector(`[${this.segmentAttr}="${id}"]`) ?? null;
      if (el) {
        const r = el.getBoundingClientRect();
        const start = scrollY + r.top;
        segs[id] = { start, end: Math.max(start, start + r.height - vh) };
        cursor = segs[id].end;
      } else {
        segs[id] = { start: cursor, end: cursor };
      }
    }
    this.segments = segs;

    const edge = ([id, which, off]) => (which === "start" ? segs[id].start : segs[id].end) + off * vh;
    this.progressRanges = {};
    this.transitions = [];
    for (const row of this.table) {
      this.progressRanges[row.id] = [edge(row.progress[0]), edge(row.progress[1])];
      if (row.next && row.transition) {
        this.transitions.push({
          from: row.id,
          to: row.next,
          start: edge(row.transition[0]),
          end: edge(row.transition[1]),
          style: row.style,
        });
      }
    }
    this.measured = true;
  }

  resolve(scroll) {
    const out = this.result;
    for (const id of this.ids) {
      const [a, b] = this.progressRanges[id] ?? [0, 1];
      out.sceneProgress[id] = clamp01((scroll - a) / Math.max(1, b - a));
    }

    out.scene1 = this.ids[0];
    out.scene2 = null;
    out.progress = 0;
    out.style = 0;

    for (const t of this.transitions) {
      if (scroll < t.start || scroll > t.end || t.end <= t.start) continue;
      const n = (scroll - t.start) / (t.end - t.start);
      if (n >= 1 - this.epsilon) out.scene1 = t.to;
      else if (n <= this.epsilon) out.scene1 = t.from;
      else {
        out.scene1 = t.from;
        out.scene2 = t.to;
        out.progress = n;
        out.style = t.style;
      }
      return out;
    }

    for (const t of this.transitions) if (scroll > t.end) out.scene1 = t.to;
    return out;
  }
}
