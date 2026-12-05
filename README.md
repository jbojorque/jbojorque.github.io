# Jester Bojorque · personal site

Live: https://jbojorque.github.io/cv/

A hand-built, zero-dependency personal site that runs directly on GitHub Pages (no build step).

## What's inside

- `index.html` – all page content (edit text here)
- `assets/css/style.css` – design system (colours at the top, under `:root`)
- `assets/js/main.js` – theme switch, scroll reveals, nav, pointer effects
- `assets/js/terminal.js` – the interactive terminal; add commands in `COMMANDS`
- `assets/js/background.js` – animated network background in the hero

## Modern features used

- Plain JavaScript, no bundler or dependencies
- CSS custom properties, `color-mix()`, `@property` animated gradient border
- Scroll-driven animation (`animation-timeline: scroll()`) for the progress bar
- View Transitions API for the circular light/dark theme reveal
- IntersectionObserver reveals, scroll-spy and animated counters
- Canvas particle network that reacts to the pointer
- Respects `prefers-reduced-motion` and `prefers-color-scheme`
- Accessible: skip link, labelled form, keyboard friendly, focus styles

## Run locally

Double-click `index.html`, or run any static server (e.g. `python -m http.server`) and open http://localhost:8000.

## Deploy

Push to the `main` branch of the `cv` repo. GitHub Pages serves it as is.
