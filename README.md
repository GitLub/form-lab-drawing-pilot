# Primitive Drawing Object Drawing v0.5 alpha

This private test release contains twenty-six English studies across six levels. The published public beta remains at https://form-lab-drawing-beta.pages.dev/.

- **Line Control, Primitive Forms and Perspective** retain all twelve v0.3 lesson links.
- **Spatial Thinking** adds a fixed-camera Y turn, identification of rear faces, cone recall, and a cylinder tilt around X.
- **Form Construction** adds a supported stack, a midpoint section, a common axis, and the exact overlap of two axis-aligned blocks.
- **Object Drawing** adds Camera, Coffee Mug, Chair, House, Desk Lamp and Vehicle. Each uses an editable reference view, a locked drawing view, construction steps and progressive hints.
- **Advanced Construction** has an exact upright rotated-block overlap preview. The curriculum remains planned.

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

Reviews and strokes use the local browser key `formlab.v05.notebook`. On the same origin, the first visit copies the v0.4 notebook if present or reads the v0.3 reviewed lessons. The older records remain available to their versions. A v0.4 notebook or v0.3 JSON export can also be imported. Existing Daily Practice and language keys are independent. Blocked or full browser storage can prevent persistence. The notebook indicates temporary storage and offers export. Preview hosts have separate browser storage. The app sends no drawings or reviews to a server.

## Verification scope

The existing engine and guide projection code and their regression suites are retained. The object suite checks both views of all six new objects, visibility against independent ray/triangle tests, exact clue and solution coordinates, rotated prism overlap and notebook migration. The model's round-looking parts are intentional 24-sided faceted solids. See AUDIT-V05.md for the method and coverage. The source is distributed under the existing LICENSE for inspection.

Physical-device touch/pen checks, Safari/iOS, screen-reader sessions and learner evaluation still require human validation. The app records self-review and leaves skill assessment to the learner or instructor.
