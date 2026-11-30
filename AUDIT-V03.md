# Learning Academy v0.3 audit

Audit scope: existing Primitive Drawing v0.2.1 code, the four practice modules, geometric rendering, desktop/mobile layout and the new Academy. The campaign and production site configuration are outside the change scope.

## Existing behavior preserved

The Warm-up, five-form studio, perspective/orthographic rendering, dimensions, vanishing guides, SVG export, complete/rotate/memory challenges, daily difficulty/sequence/timer, pause/resume and date/level history remain available. The original route names, global engine APIs and v0.2 storage keys are retained. PT-BR/EN is preserved for those modules; the new Academy is English.

The original geometry and guide files are unchanged. The existing mathematical tests include an independent implicit-solid visibility oracle, extreme dimensions and homogeneous guide incidence. Teaching diagrams reuse those APIs; a separate independent pinhole check verifies translated box vertices in the new perspective lessons.

## Reproduced findings and corrections

1. The original box depth is 1.15, but the dimension control used a 0.1 step and a one-decimal readout. The browser showed slider 1.2 against label 1.1. The cone height 2.25 had the same representability problem. Use a 0.05 step and a readout with up to two decimals, retaining the original geometry values.
2. The existing product offered practice tools but no lesson sequence, objective, review checklist or per-lesson record. Added a 12-lesson Academy with explicit learning objectives, progressively harder studies and local self-review records.
3. The original warm-ups had no on-screen practice surface. Added an optional SVG pad with coordinate mapping through the actual SVG screen transform, single active pointer, undo, cancellation cleanup and bounded stroke counts. Paper remains supported for keyboard-only practice.
4. One-point perspective needs an off-center box to show meaningful receding edges. Academy diagrams translate real box vertices and project through the existing camera, retaining true visibility and vanishing directions. Off-frame vanishing points are explained rather than moved into the frame.
5. Visual QA found invisible zero-length endpoint markers in the first draft and an aspect-ratio overflow at 320 px. Replaced the endpoints with six real circles and constrained the drawing surface width. Both corrections are covered by targeted checks and browser review.
6. Added route-change focus and cleanup when a pointer loses capture. Starting a new original challenge clears an obsolete solution announcement.

## Progress and privacy

The new key is formlab.v03.academy. Stored records contain only known lesson IDs and valid calendar dates. No drawings, names, contact details, scores or arbitrary imported fields are stored. Import is limited to 16 KB and merges records. Completion requires reveal, review confirmations and an explicit attempt confirmation; it remains self-reported. No skill assessment is inferred.

The staging build has no analytics or network data submission. The hosting provider can process connection data. The build allowlist excludes tests, documentation, repository data and research notes. Academy reset targets its own records and in-memory drawings; the existing Daily Practice history is separate.

## Validation and remaining limits

The baseline test run passed 51,387 original checks, 16,307 v0.2 checks, 48 UI-state checks and 4 legacy-history checks. New Academy checks cover curriculum completeness, translated projection, vanishing-point incidence, completion gates, import sanitization, persistence/fallback and pointer drawing. Browser QA exercises the actual lesson flow and original modules; final results and the test URL are recorded in the delivery report.

The new Academy has not been tested with external learners, physical touch devices, Safari/iOS or a real screen reader. Responsive browser widths are not physical-device tests. The geometry is sampled for curves/surfaces, with grazing cases treated explicitly in the existing tests. No full WCAG conformance, measured learning gains or legal brand clearance is claimed.

## Further work

Validate the first three levels with learners before adding Level 4. Reuse the existing challenge state machine for a guided spatial-thinking path. Levels 5–7 need validated composition, intersections and object-construction examples; they are a roadmap rather than implemented exercises. Account sync, drawing evaluation and monetization need product and privacy decisions and are deliberately absent from this zero-cost release.
