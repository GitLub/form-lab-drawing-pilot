# Printable Workbooks v0.7 release candidate

- Added Workbooks with all seven levels, individual validated study selection, known availability, A4 and US Letter, and print options.
- Added three complete books and a sampler. The same engine draws the browser previews and standalone vector PDF masters.
- Added printable reference cards for observation and memory, exercise indexes, and separate answer keys.

# Advanced Construction v0.6 release candidate

- Added six Advanced Construction studies in two validated setups each.
- Refined projected curves, line weights, hidden intervals and joins in Object Drawing.
- Added the curved mug handle as a third variation while keeping existing drawing frames.
- Added v0.5 notebook migration and a file-level JSON backup regression.

# Object Drawing v0.5 test

- Added six objects with one shared 3D model for observation, partial reconstruction and comparison.
- Added numbered construction steps, progressive hints and an independently rotatable reference with restore.
- Added Quick Practice, a lazy camera demo, and a rotated-block overlap preview for Level 7.
- Added a versioned notebook key with automatic migration of prior progress and drawings on the same origin.

# Interactive Academy v0.4 test

- Illustrated learning path, recommended lesson and a compact Observe, Draw, Compare workspace.
- Added four Spatial Thinking and four Form Construction lessons, plus verified alternative setups.
- Added redo, stroke erasing, stroke styles, solution overlay and per-variation drawing recovery.
- Added an opt-in drawing backup and conflict-aware restore. Reflection records optional difficulties and notes.

# Learning Academy v0.3 test

Based on Primitive Drawing v0.2.1, production source 24cb64e. This release is for a separate test address; production is preserved.

- Added an English learning path with 12 lessons across Line Control, Primitive Forms and Perspective. Marked Spatial Thinking, Form Construction, Object Drawing and Advanced Construction as planned.
- Added lesson examples, instructions, visual construction guides, self-review checks, per-level progress and a suggested next study. Available lessons remain open for review in any order.
- Added optional on-screen drawing with pointer capture, SVG coordinate conversion, undo, clear and in-memory drafts. Paper remains a full alternative. There is no automated grading.
- Added bounded, sanitized local Academy records and JSON progress export/import. Original history and language keys remain separate. Added a storage-unavailable fallback and scoped Academy reset.
- Reused the original geometric and projective guide engines. Added off-center box diagrams for one-point perspective and actual homogeneous vanishing directions for one/two/three-point lessons.
- Extracted original Warm-up examples into one shared source.
- Fixed dimension slider/readout disagreement for the original 1.15 box depth and 2.25 cone height without changing the geometric defaults.
- Added lost-pointer-capture cleanup and cleared stale solution announcements when starting another original challenge.
- Added English defaults for new visitors, preserved legacy language preferences, and improved route-change focus.
- Added a separate test build with no analytics, no production verification tag and no indexing.

Not included: Levels 4–7 exercises, learner accounts, cloud sync, automated drawing evaluation, payments, verified advanced intersections or claims of learning outcomes.
