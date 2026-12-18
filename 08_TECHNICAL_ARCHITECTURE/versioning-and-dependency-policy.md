# Dependency and Versioning Policy

- Use current stable compatible releases at implementation time; do not copy old tutorial versions.
- Read framework/CMS compatibility matrices and security advisories before changing the lockfile.
- Keep React and Next.js within supported peer ranges; pin versions and commit the lockfile.
- Dynamically import Three.js/GSAP and keep them off default page bundles.
- Prefer native platform features before adding dependencies.
- Record purpose, bundle effect, license and maintenance risk for each new dependency.
- JavaScript is preferred; use `.js`/`.jsx` unless repository/dependency needs justify TypeScript.
