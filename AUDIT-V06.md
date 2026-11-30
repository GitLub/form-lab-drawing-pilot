# Advanced Construction and geometry refinement

The original projection engine, guide engine and pointer pad are unchanged. All twenty-six prior lessons and their A/B drawing frames are retained. Object Drawing renders refined surfaces in the same exercise frames. Mug variation C adds its own drawing slot.

## Curve refinement and line work

Circular and elliptical arcs are sampled from their world-space definitions. For a curve with second derivative bounded by M, the maximum 3D chord interpolation error over a parameter interval h is M·h²/8. The perspective camera derivative is bounded by fD/(D−R)² for the supported model region with world norm at most R. Orthographic magnification is at most 132 board units per world unit. The sampling rule uses the larger bound and a 0.16 board-unit projected tolerance. Board units scale with the displayed SVG. The rendered arcs remain polylines with rounded coordinate serialization.

For round Object Drawing pieces, the count is selected per primitive rather than per frame. It is stable during orbit and provides the same reference mesh and occluders across the exercise. Occlusion is clipped against the refined mesh. This is not an exact classification against an ideal continuous curved surface. The perspective screen-bounds check only skips projected face/edge pairs that cannot overlap. Edge intervals that survive are still checked against the actual face bounds and depth. At joins, coincident projected segments share an owner after rounding to three decimals; isolated fragments below 0.10 board units are omitted from the visible presentation. Consecutive arc segments with the same role are grouped into paths. Contours use more weight than interior detail, guides and hidden edges.

Mug C uses a sheared half-elliptic annular strip extruded through its thickness. The two end caps are embedded in the wall, outside the cavity. The original handle variations remain available.

## Validated advanced cases

| Lesson | Construction | Scope |
| --- | --- | --- |
| 27. Intersection of Rotated Boxes | Intersect the convex XZ footprints and extrude through the common Y interval. | Upright boxes with a shared vertical direction. Touching without positive volume has no result. |
| 28. Cylinder and Plane | Use x=r cos(t) and z=r sin(t). Set y=offset+a·x+b·z. | Oblique plane crosses a complete loop of the lateral wall and misses both caps. |
| 29. Cylinder and Box | Clip a circular strip between two X limits, using inverse cosine for exact arc endpoints. Join top and bottom by upright seams. | Box contains the full Z extent and clips the height within the two caps. |
| 30. Cylinder and Cylinder | Equal radii and perpendicular axes give y=±x. Parameterize both closed loops with common depth extrema. | Centered, equal-radius cylinders with caps beyond the intersection. |
| 31. Complex Form Assembly | Match support and deck planes, then place the shared vertical axis and circular footprint inside the deck. | Fixed bridge and drum arrangements with verified contact and clearance. |
| 32. Final Construction Challenge | Combine the circular strip with a flat base and one analytic plane for the upper profile. | Two vertical cuts and an oblique cut within the parent cylinder height. |

The advanced diagrams show transparent input wireframes and construction results. The curves satisfy the equations at every sampled vertex. Between vertices the diagrams use the bounded chord approximation. Two presets per lesson fix the exercise and comparison camera. Orbit builds a separate preview. Arbitrary axis orientations, cap clipping outside the taught cases, and generic solid Boolean operations are outside this candidate.

## Data and validation

The v0.6 browser notebook reads existing v0.5, v0.4 and v0.3 data without overwriting their keys. JSON backups preserve the established schema and include drawing data only with consent. The automated test generates a JSON blob, writes and rereads actual file bytes, validates the input and restores the drawings. It checks malformed and oversized input separately. The native browser file picker and download dialog require a separate manual run.

Visibility checks compare the clipping implementation against ray/triangle intersections. Advanced validation checks surface equations, arc endpoints, fit, contacts and stable frame identity. The release candidate requires further physical touch and pen, Safari/iOS, screen-reader and print checks before public promotion.
