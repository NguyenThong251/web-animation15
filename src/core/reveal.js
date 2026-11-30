import { createReveal } from "@michelangelus-motion/motion/reveal.js";
import { app } from "./app.js";

export const { revealLines, whenCompiled } = createReveal(app);
