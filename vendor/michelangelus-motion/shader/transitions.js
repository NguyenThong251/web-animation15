export const PUSH_GLSL = `
#ifndef MM_PUSH
#define MM_PUSH
vec2 mmPushOut(vec2 uv, vec2 dir, float v) { return uv + dir * (v * 0.5); }
vec2 mmPushIn(vec2 uv, vec2 dir, float v) { return uv - dir * ((1.0 - v) * 0.5); }
float mmPushMask(vec2 uv, vec2 dir, float v) { return step(1.0 - dot(uv, dir), v); }
#endif
`;

export const PUSH_DIRECTION = { horizontal: [1, 0], vertical: [0, 1] };
