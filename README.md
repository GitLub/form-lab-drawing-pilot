# Primitive Drawing Printable Workbooks v0.7 release candidate

This private candidate contains thirty-two English studies across seven levels. The published public beta remains at https://form-lab-drawing-beta.pages.dev/.

The **Workbooks** tab builds A4 or US Letter practice pages from the same validated Academy diagrams. Choose a level, available variations, a quantity, auxiliary lines, a separate answer key and a black-and-white option. Open one of the three complete volumes or the free sampler from the library. Use **Print or save PDF** to print a generated selection. The hosted app uses its local print handler and adds no PDF service.

- **Line Control, Primitive Forms and Perspective** retain all twelve v0.3 lesson links.
- **Spatial Thinking** adds a fixed-camera Y turn, identification of rear faces, cone recall, and a cylinder tilt around X.
- **Form Construction** adds a supported stack, a midpoint section, a common axis, and the exact overlap of two axis-aligned blocks.
- **Object Drawing** adds Camera, Coffee Mug, Chair, House, Desk Lamp and Vehicle. Each uses an editable reference view, a locked drawing view, construction steps and progressive hints.
- **Advanced Construction** adds six studies: rotated boxes, cylinder/plane, cylinder/box, two perpendicular cylinders, a bridge assembly and a compound cut. Each study has two validated setups, a rotatable reference and a locked drawing view.

## Run and verify

Use an existing Node.js installation. The project has no package dependencies.

```sh
npm test
npm run build
npm start
```

Open http://127.0.0.1:4183 to use the local build. The allowlist in build.cjs defines the static deployment. Keep the public project on its existing release while evaluating this alpha. The Academy is at /#academy, Warm-up at /#warm, Form Studio at /#lab, Challenges at /#challenges and Daily Practice at /#daily.

## Practice and restore

Observe the example, draw on screen or paper, then compare. On-screen comparison uses one coordinate frame for reference and ink. Choose Overlay, Drawing, or Reference. The eraser removes whole strokes. A/B setups keep their drawings separately. Undo and redo work while the tab is open. Reviews record optional difficulties and notes.

Open **Your notebook** on the learning path. Export always requires preparing a backup. Include drawings by checking the separate option. Review a file or pasted JSON before applying it. Import preserves matching entries by default. The explicit replacement action prompts for confirmation, as do clearing drawings and resetting the notebook.

Reviews and strokes use the local browser key `formlab.v06.notebook`. On the same origin, the first visit copies the latest available v0.5 or v0.4 notebook, or reads v0.3 reviewed lessons. The older records remain available to their versions. Earlier notebook JSON exports can also be imported. Existing Daily Practice and language keys are independent. Blocked or full browser storage can prevent persistence. The notebook indicates temporary storage and offers export. Preview hosts have separate browser storage. The app sends no drawings or reviews to a server.

## Verification scope

The original projection and guide engine and its regressions are retained. Object drawing now uses a precision budget for circular silhouettes and rims, tighter occlusion culling and cleaner strokes. The v0.6 suite tests the six constructions, the curve budget, the third mug variation and actual JSON file bytes. See AUDIT-V06.md for geometric cases, numerical limits and coverage. The source is distributed under the existing LICENSE for inspection.

Physical-device touch/pen checks, Safari/iOS, screen-reader sessions and learner evaluation still require human validation. The app records self-review and leaves skill assessment to the learner or instructor.

## Rebuild the eight PDF masters

Run `python render-workbooks.py <output-directory>` with the existing Python runtime that includes ReportLab and pypdf. The script uses Node.js and the same workbook page generator as the browser. When the matching installed Windows fonts are available, the PDF uses embedded subsets. The portable fallback uses the standard PDF fonts. The browser and the offline generator require no paid service.
