# 3D Asset Production Plan

## Asset order

1. Building explorer blockout — approve massing, materials and hotspot map before detail.
2. Window profile — request exact profile CAD and assembly reference.
3. Façade assembly — one representative bay and corner detail from approved shop drawings.
4. Sliding/door assembly — confirm actual system family.
5. Railing and skylight — proceed if drawings exist.
6. Exploded view — derive from approved assembly, not a guessed construction.

## Source files required

Prefer STEP/IGES/Parasolid or native CAD for accurate geometry; PDF/DWG technical sections for verification; GLB/GLTF/FBX for supplied visual models. Obtain permission for public use of manufacturer geometry.

## Production checks

Confirm units, axis and scale; remove invisible geometry; avoid non-manifold meshes, inverted normals and excessive tessellation; use named objects and stable IDs; keep labels in HTML; produce mobile LOD/poster; test on a mid-range mobile device.

## Current status

No `.glb`, `.gltf`, `.blend`, CAD or texture files were produced because no source geometry was provided. The included generated hero is a 2D PNG, not a 3D model.
