# 3D Building Explorer Specification

## User goal

Show where selected ÖZALUMINUM solutions can be applied across one building and lead from an element to its service page.

## Model

One bespoke medium-detail mixed-use building shell with modular façade zones. It remains a **conceptual scene** until company-approved project geometry is supplied; it must not be labelled as a completed project.

## Hotspot schema

Each record contains `id`, `serviceId`, `labelAz`, `labelEn`, `nodeName`, `worldPosition` or normalized anchor, source-based short descriptions, status (`verified-application`, `illustrative-application`, `pending-owner-approval`), service URL and verified related project IDs.

Candidate hotspots: aluminium façade, windows/doors, sliding systems, glass structures, railings, sun breakers, skylight, cladding panels, decorative box profiles and partitions. Do not force all 18 service categories onto a building surface where the application is not credible.

## Behavior

1. Initial view shows complete building.
2. Hotspots appear on pointer hover, keyboard focus or touch.
3. Selecting one highlights the matching node and opens a content panel.
4. Panel links to service and optionally adds it to inquiry.
5. Reset returns to default camera.
6. HTML list exposes the same content without the canvas.

## Technical approach

Use Three.js and GLTFLoader with GLB. Load lazily after intersection/user action. Use semantic node names and a JSON hotspot registry; keep controls and accessible list in DOM. Add mobile LOD and simplified materials. Compress geometry using Meshopt and/or Draco; use KTX2/Basis Universal textures where supported.

## Acceptance

All hotspots map to valid service IDs; keyboard/touch/pointer all work; reduced motion skips camera fly-through; failure shows static fallback/list; no copy is invented based on the render.
