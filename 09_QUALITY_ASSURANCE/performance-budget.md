# Performance Budget

## Core Web Vitals goals (75th percentile)

- LCP ≤ 2.5 s
- INP ≤ 200 ms
- CLS ≤ 0.1

These are web.dev's published “good” thresholds; monitor real field performance after launch.

## Initial-load

- Do not load Three.js/models on every route.
- Defer 3D until component visibility or user action.
- Optimized local hero poster with explicit dimensions/aspect ratio.
- AVIF/WebP responsive variants; archive originals.
- Lazy-load below-fold media; explicit width/height to prevent CLS.
- Self-host font files with Latin Extended; preload only primary fonts.

## 3D budgets

Hero GLB ≤4 MB; explorer scene ≤8 MB and deferred; simple product GLB ≤2.5 MB. Default 1K KTX2/BasisU textures; dispose WebGL resources on unmount. Lighthouse is regression testing, not a substitute for field metrics.
