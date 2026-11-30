# michelangelus-motion

Style chuyển động theo cuộn, rút từ mẫu `michelangelus/` (bản mirror của michelangelus.studiogusto.com, thẻ mẫu `examples/michelangelus/card.md`). Site đầu tiên dùng style này: `sites/khuevan/`.

Chỉ có mô tả và mã tự viết lại. Không có mã, font, model hay ảnh của site gốc. Font, ảnh, mô hình 3D và nội dung là của từng site.

## Có gì

| File | Làm gì |
|---|---|
| `tokens.css` | Biến CSS: màu (bảng mặc định xám, site tự đặt `--color-primary` / `--color-secondary`), `--font-serif`, khoảng cách `--sp-*`, `--pad-*`, lưới `--gutter` / `--margin` / `--offset` / `--header-height` theo 4 mốc 768 / 1024 / 1280, bo góc, easing, lớp `--z-*` |
| `lenis.css` | CSS cho Lenis: khoá cuộn khi dừng, ẩn thanh cuộn hệ thống khi có chuột |
| `motion/app.js` | `createApp(extraState)`: GSAP + ScrollTrigger + SplitText, media query `mq.sm/md/lg/rm/fine`, `state`, `pointer`, bus sự kiện `on/once/emit`. `trackPointer(app)`, `trackResize(app)` |
| `motion/lenis.js` | `mountLenis(app, { startOn, failOn, options })`: Lenis cuộn gốc, dừng tới khi có `reveal:done` (hoặc `webgl:error`), đẩy mọi lần cuộn vào `app.state` và sự kiện `scroll`, giữ vị trí đọc khi ScrollTrigger refresh |
| `motion/reveal.js` | `createReveal(app)` → `revealLines(el, opts)` (SplitText tách dòng, mỗi dòng trồi lên khỏi mặt nạ) và `whenCompiled(fn)` (chờ WebGL xong mới chạy) |
| `motion/sticky-parallax.js` | `mountStickyParallax(app, section, { reveals })`: section có chữ sticky, các thẻ ảnh trôi lệch tầng theo cuộn, ảnh trong thẻ trôi riêng, và khi có chuột thì thẻ né con trỏ |
| `shader/scroll-map.js` | `SceneScrollMap({ ids, table, epsilon })`: đo các đoạn `[data-scene-scroll-segment]`, đổi vị trí cuộn thành tiến độ từng cảnh và cửa sổ chuyển cảnh |
| `shader/transitions.js` | `PUSH_GLSL`: hàm GLSL `mmPushOut`, `mmPushIn`, `mmPushMask` cho chuyển cảnh đẩy ngang / dọc có parallax nửa tốc |

`index.js` xuất lại tất cả. Thư viện cần có ở site: `gsap` 3.15+, `lenis` 1.3+ (và `three` nếu dùng phần shader).

## Dùng thế nào

1. `vite.config.js` của site:

```js
const STYLE_DIR = resolve(__dirname, "../../styles/michelangelus-motion");
export default defineConfig({
  resolve: { alias: { "@michelangelus-motion": STYLE_DIR }, dedupe: ["gsap", "lenis", "three"] },
  server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), STYLE_DIR] } },
});
```

`dedupe` bắt Vite lấy `gsap`, `lenis`, `three` từ `node_modules` của site, để style và site dùng chung một bản GSAP.

2. CSS đầu tiên của site, rồi mới đặt bảng màu và font riêng:

```css
@import "@michelangelus-motion/tokens.css";
@import "@michelangelus-motion/lenis.css";
:root {
  --color-primary: #ff9cef;
  --color-secondary: #5b74eb;
  --font-serif: "Tên font của site", Georgia, serif;
}
```

Đặt `@import` trong file CSS, không import CSS trong JS: Vite đưa CSS import từ JS ra sau CSS của `import.meta.glob`, và token mặc định sẽ đè bảng màu của site.

3. JS:

```js
import { createApp, trackPointer, trackResize } from "@michelangelus-motion/motion/app.js";
import { mountLenis } from "@michelangelus-motion/motion/lenis.js";
import { createReveal } from "@michelangelus-motion/motion/reveal.js";

export const app = createApp();
trackPointer(app);
trackResize(app);
mountLenis(app);
const { revealLines, whenCompiled } = createReveal(app);
```

Site phát `reveal:done` khi màn mở đầu xong thì Lenis mới chạy. Không có WebGL: phát `webgl:error` hoặc đặt `app.state.revealed = true` trước `mountLenis`.

4. Section sticky: markup có `data-motion-parallax` (hệ số desktop), `data-motion-parallax-mobile`, bên trong `data-motion-tile-pan`, `data-motion-image-parallax` (px tối đa), `data-motion-image-pan`. Xem `sites/khuevan/src/partials/sticky-text.html` và `sites/khuevan/src/core/sticky-text.js`.

5. Cảnh WebGL theo cuộn: bọc các đoạn trong `[data-scene-scroll-root]`, mỗi đoạn `[data-scene-scroll-segment="<id>"]`. Bảng cảnh: mỗi dòng `{ id, progress: [edge, edge], next, transition: [edge, edge], style }`, `edge = [id, "start" | "end", số màn hình lệch]`. Xem `sites/khuevan/src/webgl/config.js` `SCENE_TABLE`. Shader tổng hợp của site chèn `PUSH_GLSL` và gọi `mmPushOut(uv, dir, v)`, `mmPushIn(uv, dir, v)`, `mmPushMask(uv, dir, v)` với `dir = vec2(1, 0)` (ngang) hoặc `vec2(0, 1)` (dọc).

## Chưa có trong style

Halftone hai màu, chuyển cảnh hình sao, vệt mực theo con trỏ, màn mở đầu, cảnh 3D: còn nằm trong `sites/khuevan/src/webgl/` vì gắn với nội dung Khuê Văn.
