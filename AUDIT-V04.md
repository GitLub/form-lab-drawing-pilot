# Interactive Academy v0.4 audit

The source baseline is d97fcb7. geometry.js, guides.js, practice.js, content.js and warmup.js are byte unchanged from that source. Existing modules, route names and language/history storage remain in use.

| Original studies | Audit and change |
| --- | --- |
| Connect two points, Keep a curve flowing | The construction dots still anchor the actual stroke endpoints. Observe displays the solved stroke automatically. |
| Build a balanced circle, Balance an ellipse | The square extremes and ellipse axes correspond to the original circle and ellipse. The same drawing frame is used in all stages. |
| Read a box as three directions | Projected edges are tied to their world-space X, Y and Z families. Omitted edges are absent in Draw. Hidden edges use short dashes. Both variations use a single view for the clues and their solution. |
| Connect a cylinder's bases, Locate a cone's apex | Original orthographic geometry supplies the rim and exact tangent generator direction. The optional centerline is projected from the same solid. |
| Separate contour from construction | Retains the centered circular silhouette and projected internal great circles. The instructions separate surface guides from edges. |
| Find one vanishing point, Follow two edge families, Notice vertical convergence | Variations use known camera configurations. Homogeneous incidence confirms each edge belongs to the correct vanishing direction, including points at infinity. Off-frame points remain off frame. |
| Compare two projections | The same box orientation is rendered with both original camera projections. The task provides separate labeled cells for each view. |

Spatial Thinking adds two controlled rotation predictions, a memory stage that omits the reference from its drawing markup, and explicit rear-face labels derived from camera-facing normals.

Form Construction uses engine projection for axis-aligned prisms. Stack contact uses one shared Y plane and a footprint contained by the lower block. The subdivision shares the exact long-axis midpoint. For alignment both centers share Y and Z. The intersection derives its six bounds from pairwise maximum lower and minimum upper coordinates. This study teaches transparent construction. Its parent blocks show their entire wireframes, not an opaque union silhouette. Angled solid intersections and curved-solid intersections are future work.

Drawing edits preserve a fixed per-exercise coordinate frame. The eraser hits stroke segments and removes whole strokes. Stored points are bounded and precision-limited. Backup validation rejects unknown lessons, invalid coordinates, oversize files and invalid record shapes. Matching imports preserve current items by default. Storage errors are communicated and leave a copyable in-tab notebook. Drawings are associated with variants, while review totals count lessons. v0.3 progress is read without changing its original key.

Known limits include sampled curved outlines in the original engine, no physical Android or iOS touch/pen validation, no independent accessibility conformity audit and no measured learner outcome. Keyboard controls and paper practice accompany the pointer-based sketch pad.
