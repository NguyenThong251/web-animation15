import Lenis from "lenis";

export const LENIS_OPTIONS = { anchors: true, lerp: 0.1, syncTouch: false, autoRaf: true };

export function mountLenis(app, { startOn = ["reveal:done"], failOn = ["webgl:error"], options = {} } = {}) {
  if (app.lenis) return app.lenis;

  history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  const lenis = new Lenis({ ...LENIS_OPTIONS, ...options });
  app.lenis = lenis;
  lenis.stop();

  const mirror = (l) => {
    const s = app.state;
    s.scroll = l.scroll;
    s.limit = l.limit;
    s.velocity = l.velocity;
    s.direction = l.direction;
    s.progress = l.progress;
    app.emit("scroll", {
      scroll: l.scroll,
      limit: l.limit,
      velocity: l.velocity,
      direction: l.direction,
      progress: l.progress,
    });
  };

  lenis.on("scroll", app.ScrollTrigger.update);
  lenis.on("scroll", mirror);
  app.state.limit = lenis.limit;

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    lenis.resize();
    lenis.start();
    app.state.limit = lenis.limit;
  };

  for (const evt of startOn)
    app.on(evt, () => {
      app.state.revealing = false;
      app.state.revealed = true;
      start();
    });
  for (const evt of failOn) app.on(evt, start);
  if (app.state.webglFailed || app.state.revealed) start();

  let savedProgress = null;
  app.ScrollTrigger.addEventListener("refreshInit", () => {
    if (savedProgress === null && started && lenis.limit > 0) savedProgress = lenis.targetScroll / lenis.limit;
  });
  app.ScrollTrigger.addEventListener("refresh", () => {
    lenis.resize();
    app.state.limit = lenis.limit;
    if (savedProgress === null) return;
    const y = Math.round(savedProgress * lenis.limit);
    savedProgress = null;
    if (Math.abs(lenis.scroll - y) > 1) lenis.scrollTo(y, { immediate: true, force: true });
  });
  app.on("resize", () => lenis.resize());

  return lenis;
}
