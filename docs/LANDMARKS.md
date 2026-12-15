# Doha exterior tour

The seven detailed models are procedural WebGL geometry. The site covers 13 landmarks in a compressed city layout. The models are visual interpretations of the supplied photographs. The rear elevations, thresholds and materials outside the photographed lighting conditions are estimated. Traffic is simulated. The colors do not represent a live lighting feed.

## View the models

Select a landmark from the Buildings menu, by search, or by clicking in the skyline. Switch between Exterior and Signature view, or drag to orbit. Use the light menu to change the time of day.

| Site | Features to look for |
| --- | --- |
| [The Torch Doha](http://127.0.0.1:3200/b/torch?t=golden) | A tapered steel veil wraps a shaft carrying separate glazed decks. An inclined open crown surrounds a cauldron above the projecting pool. |
| [Kempinski](http://127.0.0.1:3200/b/kempinski?t=day) | A stepped cornice, recessed blue glazing, pale stone pilasters and four crossed bays repeat around the building. |
| [Burj Al Mana](http://127.0.0.1:3200/b/burj-al-mana?t=day) | A folded, perforated wall surrounds the central triangular screen. |
| [Palm Towers](http://127.0.0.1:3200/b/palm-towers?t=day) | Hexagonal plans carry six sets of projecting glass leaves, bronze reveals and fluted corner ribs. |
| [World Trade Center Doha](http://127.0.0.1:3200/b/wtc?t=blue) | A curved wall, a stepped glass prow and the offset disk terminate at a gilded fin. |
| [Doha Tower](http://127.0.0.1:3200/b/doha-tower?t=night) | A layered screen curves over a dome. Horizontal light bands run behind the outer lattice. |
| [Katara Towers](http://127.0.0.1:3200/b/katara-towers?t=night) | Paired elliptical sweeps surround the arch. Balcony slabs follow the curve of the two different hotel crowns. |

## Two arrivals

On Doha Tower and Katara Towers, select **Enter tower**. The camera travels between westbound vehicles, approaches the entrance and comes to rest beyond the sliding doors. **Return outside** and Escape end the shot. Reduced motion skips straight to the entrance hall.

The halls are original illustrations, with distinct lighting and decorative motifs. They do not depict verified interiors. The camera path is in `lib/camera/arrival.ts`. The independent floor and room generator is retained for future examples and disabled through `lib/tour.ts`. Old room addresses redirect to the corresponding exterior. The two arrivals use no generated floor plans.

## Lighting and rendering

Each site in `data/buildings` contains four glass tints and four cladding tints for daylight, golden hour, blue hour and night. The renderer interpolates the two sets separately and layers sky reflections, interior lighting and the night signature over them. Colors are authored in display space. Event lighting is represented by a curated scene. Ooredoo uses a fixed representative hue and has no air-quality data connection.

The exterior worker produces one indexed mesh per tower. Its surface identifiers distinguish metal, glass, stone, lighting and screen materials in the same draw. The city uses lightweight proxies for distant architecture. Road and traffic meshes share an arc-length lookup. The near-road camera uses detailed vehicle bodies. Planar reflections, filtered slopes and vertex displacement supply the water surface. Reduced motion freezes traffic and surface animation.

## Design references

The seven supplied photos were the primary visual references. The project does not embed them. The [Aspire structural design article](https://www.yumpu.com/en/document/view/2412732/aspire-tower-doha-qatar-arup), [Aga Khan Trust description of Doha Tower](https://www-hetz4.the.akdn/en/how-we-work/our-agencies/aga-khan-trust-culture/akaa/doha-tower), [Palm Tower 1 project record](https://www.skyscrapercenter.com/doha/palm-tower-1/14228), [Al Mana cladding examples](https://www.tbkmetal.com/wp-content/uploads/2025/06/Facade-Cladding-System-Ver.-20250602.pdf#page=83) and [Katara project record](https://www.dspdoha.com/project/katara-towers-katara-hospitality) supplemented those photographs.

The [Kempinski gallery](https://www.kempinski.com/en/residences-doha/gallery), [Tornado Tower lighting description](https://thetornadotower.com/the-tower/), [Lusail Plaza cladding supplier](https://www.speira.com/publications/case-studies/case-study-lusail-plaza-towers/) and [ILoveQatar guide](https://www.iloveqatar.net/guide/places/iconic-skyscrapers-tallest-buildings-landmarks-skyline-doha) informed the material choices and evening treatments. The artist-selected RGB values are approximations.
