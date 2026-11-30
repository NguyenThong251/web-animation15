const noop = { split: null, revert() {} };

export function createReveal(app) {
  function revealLines(
    el,
    { trigger = el, start = "top bottom", yPercent = 100, duration = 0.8, ease = "power2.out", once = true } = {},
  ) {
    if (!el || app.mq.rm.matches) return noop;
    const { gsap, SplitText } = app;

    const split = SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "line",
      autoSplit: true,
      onSplit: (self) =>
        gsap
          .timeline({
            scrollTrigger: {
              trigger,
              start,
              end: "bottom top",
              toggleActions: once ? "play none none none" : "play reverse play reverse",
            },
          })
          .from(self.lines, { yPercent, duration, ease, stagger: { amount: 0.075 * self.lines.length } }),
    });

    return {
      split,
      revert() {
        split.revert();
      },
    };
  }

  function whenCompiled(fn) {
    if (app.state.compiled || app.state.webglFailed) {
      fn();
      return () => {};
    }
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      offA();
      offB();
      fn();
    };
    const offA = app.on("webgl:compiled", run);
    const offB = app.on("webgl:error", run);
    return () => {
      done = true;
      offA();
      offB();
    };
  }

  return { revealLines, whenCompiled };
}
