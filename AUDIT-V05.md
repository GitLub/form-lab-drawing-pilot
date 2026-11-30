# Object Drawing v0.5 technical audit

The twenty Interactive Academy lessons and their exercise coordinates are retained. Primitive Drawing's existing camera, point projection, rotation, guides, studio, practice and drawing pad remain in use.

## Model and views

Object geometry combines boxes, convex prisms and faceted circular solids. A mug has an open annular rim and an inner floor. The lens barrel and lamp shade have modeled recesses. Curved-looking parts use twenty-four planar facets by design. The projected contours are those of these specific teaching models.

Each variant defines one perspective or orthographic camera. Faces and feature edges use that camera in all stages. The occlusion code clips each 3D edge against projected face bounds and each front-facing face's depth plane, then uses the original engine to project the visible and hidden intervals. SVG coordinate serialization rounds to three decimal places. The independent test samples intervals with a double-sided ray/triangle oracle.

Omitting parts hides their edges from the task while retaining their occlusion in the underlying model. The student reconstructs contours that appear at exactly the same coordinates in the solution. The staged hint adds two landmarks on omitted, visible geometry. The exploration controls construct a separate reference view. Neither exploration nor its restore control updates the locked exercise camera, the drawing frame or the saved strokes.

## Advanced construction preview

The rotated blocks share the vertical direction. The intersection clips their convex footprints and extrudes the result through the overlap of their Y intervals. Tests compare vertices against independent pairs of polygon edge intersections, verify the centered-square case analytically and verify that zero-volume contact is excluded. Both setups use the same construction. General 3D rotations, cylinder and plane intersections, and cylinder and block intersections remain planned.

## Data and rollout

v0.5 reads the v0.4 notebook and writes only its new storage key. Previous keys are retained for rollback. Exports and imports retain the JSON format. Practice records track reflections and completion. The interface has no assessment of drawing skill.

The offline suite does not establish device compatibility or pedagogy outcomes. Physical touch and pen hardware, mobile Safari, screen-reader use, print output and end-to-end native file dialogs need separate validation.
