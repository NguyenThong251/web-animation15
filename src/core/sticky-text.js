import { mountStickyParallax } from "@michelangelus-motion/motion/sticky-parallax.js";
import { revealLines, whenCompiled } from "./reveal.js";

export function init(app) {
  const section = document.querySelector("[data-sticky-text]");
  if (!section || section.dataset.ready) return;
  section.dataset.ready = "true";

  const title = section.querySelector("[data-motion-title]");
  const text = section.querySelector("[data-motion-text]");
  const reveals = () =>
    [title, text].map((el) => revealLines(el, { start: "top 95%", yPercent: 110, duration: 0.9, ease: "power3.out" }));

  whenCompiled(() => document.fonts.ready.then(() => mountStickyParallax(app, section, { reveals })));
}
