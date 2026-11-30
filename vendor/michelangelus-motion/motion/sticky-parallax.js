const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function collectTiles(section) {
  return [...section.querySelectorAll("[data-motion-parallax]")].map((tile) => ({
    tile,
    pan: tile.querySelector("[data-motion-tile-pan]"),
    imgParallax: tile.querySelector("[data-motion-image-parallax]"),
    imgPan: tile.querySelector("[data-motion-image-pan]"),
  }));
}

export function mountStickyParallax(app, section, { reveals = () => [] } = {}) {
  const { gsap, ScrollTrigger } = app;
  const tiles = collectTiles(section);
  const moving = tiles.flatMap((t) => [t.tile, t.pan, t.imgParallax, t.imgPan]);
  const mm = gsap.matchMedia();

  mm.add(
    { isSm: "(max-width: 767px)", isMd: "(min-width: 768px)", isRm: "(prefers-reduced-motion: reduce)" },
    ({ conditions: { isMd, isRm } }) => {
      if (isRm) {
        gsap.set(moving, { clearProps: "transform" });
        return;
      }
      const made = reveals();
      const scrub = { trigger: section, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true };
      for (const t of tiles) {
        const factor = parseFloat(isMd ? t.tile.dataset.motionParallax : t.tile.dataset.motionParallaxMobile) || 0;
        const b = () => factor * innerHeight * 0.5;
        gsap.fromTo(t.tile, { y: () => b() }, { y: () => -b(), ease: "none", scrollTrigger: { ...scrub } });

        const max = parseFloat(t.imgParallax.dataset.motionImageParallax) || 0;
        const d = () => Math.max(0, Math.min((t.imgParallax.offsetHeight - t.tile.clientHeight) / 2, max));
        gsap.fromTo(t.imgParallax, { y: () => d() }, { y: () => -d(), ease: "none", scrollTrigger: { ...scrub } });
      }
      return () => made.forEach((r) => r.revert());
    },
  );

  mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    const pans = tiles.flatMap((t) =>
      [
        [t.pan, parseFloat(t.pan.dataset.motionTilePan) || 0],
        [t.imgPan, parseFloat(t.imgPan.dataset.motionImagePan) || 0],
      ].map(([el, shift]) => ({
        shift,
        qx: gsap.quickTo(el, "x", { duration: 0.8, ease: "power3.out" }),
        qy: gsap.quickTo(el, "y", { duration: 0.8, ease: "power3.out" }),
      })),
    );
    const onMove = (e) => {
      if (!ScrollTrigger.isInViewport(section)) return;
      const nx = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
      const ny = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1);
      for (const p of pans) {
        p.qx(-nx * p.shift);
        p.qy(-ny * p.shift);
      }
    };
    const onLeave = () => {
      for (const p of pans) {
        p.qx(0);
        p.qy(0);
      }
    };
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  });

  ScrollTrigger.refresh();
  return mm;
}
