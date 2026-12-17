# Reveal Text On Scroll

A web component that reveals semantic text by grapheme, word, or line.

```html
<link rel="stylesheet" href="./reveal-text-on-scroll.css">
<script type="module" src="./reveal-text-on-scroll.js"></script>
<reveal-text-on-scroll trigger="load" split="chars" preset="custom">
  <h2 data-source>Watch the type appear.</h2>
</reveal-text-on-scroll>
```

- Use `trigger="load"` to start when visible, or `trigger="scroll"` to track scrolling. When supplied, the nearest `data-scroll-root` is the scroll container; otherwise the viewport is used.
- Use `split="chars"`, `"words"`, or `"lines"`. Put a `data-line` span around each authored line in line mode.
- The `duration` attribute limits load animation timing to 300–4200 ms. The default is 1100 ms.
- Use the element's `replay()` method to replay the stagger. Reduced motion applies to both scroll and load.
- Author plain semantic text. The animated rendering reads text, not embedded links and controls.

The source includes the compact and full live demos.
