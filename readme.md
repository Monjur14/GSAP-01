# GSAP Spotlight Scroll Animation

A high-performance scroll-triggered animation built with **GSAP ScrollTrigger** and **Lenis** for smooth scrolling. This effect features a "Spotlight" sequence where images float up from the bottom, gather in the center, and then scatter to specific coordinates as the user scrolls.

---

## Features

- **Smooth Scrolling:** Integrated with Lenis for buttery smooth scroll inertia.
- **Pinned Animation:** The section pins for `600vh` to allow for a long, dramatic animation timeline.
- **Custom Interpolation:** Uses manual mathematical interpolation (cubic easing) within an `onUpdate` callback rather than standard GSAP timelines for precise control over frame-by-frame rendering.
- **Two-Phase Logic:**
  1. **Entry:** Images float up from the bottom to the center.
  2. **Dispersion:** Images spread out from the center to defined X/Y coordinates.

---

## Installation

Install dependencies using npm:

```bash
npm install gsap lenis
