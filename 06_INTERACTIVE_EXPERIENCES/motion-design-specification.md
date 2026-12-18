# Motion Design Specification

Use motion to reveal hierarchy, connect a material choice to a visual outcome or clarify state. Keep navigation, project copy and form interaction immediate.

- UI transitions: usually 180–450 ms.
- Editorial reveals: usually 500–900 ms when justified.
- Avoid perpetual animation, parallax on every image and automatic camera sweeps that steal control.
- Use GSAP for a small number of orchestrated sequences; use `gsap.matchMedia()` for responsive/reduced-motion setup.
- Use ScrollTrigger for contained scenes, not full-page scroll hijacking.
- Revert timelines on route change, unmount and breakpoint change.
- CSS should handle normal menus, buttons, tabs and small image transitions.
- With `prefers-reduced-motion: reduce`, disable parallax/scrub/fly-through, replace camera motion with a static camera and retain essential state feedback.
