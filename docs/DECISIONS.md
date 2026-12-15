# Design decisions

- Keep this app separate from the existing Showcase and Lusail projects. The build has its own package lock, routes and documentation.
- The opening is an art-directed illustration with landmark targets. It stays visible until an interaction, a time change or the film moves into the procedural world. The live scene is mounted behind it. The still and the compressed model use different compositions.
- Treat real heights and primary uses as draft editorial data. Modeled levels, furniture and layouts serve the tour. Unknown real floor counts remain null. Level 0 denotes the ground floor. Each tower also has a modeled basement.
- The scene uses a local frame with positive X along the coast toward Lusail and positive Z toward the water. Geographic distances are compressed. The comparison chart uses metres and keeps the heights proportional.
- The common ring function drives the surface, comparison outline, cutaway and floor plan. Exterior shells start at a bounded coarse mesh. A Comlink worker generates higher detail. Never require a runtime network request to enter a building.
- Stage one persistent WebGL canvas under the locale layout. Static HTML and language-specific metadata are generated for direct entry. The History API moves the live view without replacing the canvas. The middleware rewrites English paths internally.
- Use GSAP for the 60-second playback cursor and a scroll integrator for manual scrubbing. Spline points and per-site takes are stored in data. Navigation can replace an in-flight camera destination.
- Custom analytical shaders generate the lighting and patterns. A reflected scene pass is constrained to bayside views. Only the active floor is drawn. An eight-entry LRU owns recently used floor buffers. The quality selector changes mesh density, reflection resolution, pixel ratio, frame scheduling and city density.
- During a room entry, the upper cutaway stays open until the camera has moved below the ceiling. The restaurant floor, its doorway and the camera use the same angle during the 90-second revolution. Reduced motion stops the rotation.
- The optional sound bed synthesizes waves and a sustained chord on demand. No audio permission, analytics provider or external service is required.
- No production service, domain, editorial sign-off or existing repository was assumed. Set NEXT_PUBLIC_SITE_URL to the chosen origin before publishing.
