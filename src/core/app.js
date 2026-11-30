import { createApp } from "@michelangelus-motion/motion/app.js";

export const app = createApp({ activeNav: null });

if (import.meta.env.DEV || new URLSearchParams(location.search).has("debug")) window.__app = app;
