# Type Reveal Studio

Interactive, browser-native typographic motion studies. The compact gallery and standalone previews run the same components.

## First study

**Reveal Text On Scroll** pairs an automatic introductory reveal with scroll-scrubbed text. The study demonstrates 13 presets, including a masked line reveal, a reverse wave, and a typewriter progression.

- [Live gallery](https://brajesh31-dev.github.io/type-reveal-studio/)
- [Full preview](https://brajesh31-dev.github.io/type-reveal-studio/reveal-text-on-scroll/full.html)
- [Source and component API](reveal-text-on-scroll/README.md)

## Run the demos

Serve the root with `python -m http.server 8765 --bind 127.0.0.1` and open `http://127.0.0.1:8765/`. The examples use native ES modules and no build step.

The homepage uses a light editorial layout and embeds each working component. Open its full preview for a separate page with more room to explore. The reveal preserves its source headings, recognizes reduced motion, and leaves content available when scripts are unavailable.

## Verify

Install `requirements-browser.txt`, run `python -m playwright install chromium`, start the local server, and run `python reveal-text-on-scroll/test/browser.py`. GitHub Actions runs these checks before deploying Pages.

MIT · Brajesh Kumar
