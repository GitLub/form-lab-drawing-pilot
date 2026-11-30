# Primitive Drawing Interactive Academy v0.4 alpha

This private test release contains twenty English studies in five levels. The published public beta remains at https://form-lab-drawing-beta.pages.dev/.

- **Line Control, Primitive Forms and Perspective** retain all twelve v0.3 lesson links.
- **Spatial Thinking** adds a fixed-camera Y turn, identification of rear faces, cone recall, and a cylinder tilt around X.
- **Form Construction** adds a supported stack, a midpoint section, a common axis, and the exact overlap of two axis-aligned blocks.
- **Object Drawing and Advanced Construction** are planned. Their illustrations preview geometric themes.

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

Reviews and strokes use the local browser key `formlab.v04.notebook`. The first visit reads v0.3 reviewed lessons when available on the same origin. A v0.3 JSON export can also be imported. Existing Daily Practice and language keys are independent. Blocked or full browser storage can prevent persistence. The notebook indicates temporary storage and offers export. Preview hosts have separate browser storage. The app sends no drawings or reviews to a server.

## Verification scope

The existing engine and guide projection code and their regression suites are retained. The v0.4 suite checks all twenty lessons, geometry with both variants where supported, exact clue and target coordinates, overlap bounds, pointer transforms and persistence. See AUDIT-V04.md for findings and limits. The source is distributed under the existing LICENSE for inspection.

Physical-device touch/pen checks, Safari/iOS, screen-reader sessions and learner evaluation still require human validation. The app records self-review and leaves skill assessment to the learner or instructor.
