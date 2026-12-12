# Algorithm module contract

## Rules

1. Algorithm modules are pure JavaScript: no DOM, CSS, timers, storage, or network calls.
2. Validate and copy the incoming array with `ensureArray()` before modifying it.
3. Return an ordered array of immutable-by-convention frame snapshots. Do not reuse a mutable array reference between frames.
4. Keep every `frame.line` within the matching metadata `pseudo` array.
5. Use the existing frame families (`bars`, `stack`, `graph`) until a dedicated renderer is added.
6. Add metadata to `algorithms/index.js` and add a test for ordinary input, edge cases, input immutability, and final result.
7. Add a browser smoke scenario when the algorithm adds or changes UI controls.

## Frame fields

Array frames are created with `arrayFrame()` and include `type`, `array`, `active`, `sorted`, `note`, `line`, `comparisons`, `swaps`, and `writes`. Optional fields such as `range`, `window`, `pivot`, `pointers`, `result`, and `target` are interpreted by the renderer or metrics panel.

## Add a new algorithm

- Add the pure function to the suitable module (`sorting.js`, `searching.js`, or `array-techniques.js`).
- Export it from `algorithms/index.js`.
- Add metadata and a `getFrames()` case.
- Add the required input schema through metadata (`targetLabel` / `parameterLabel`) only when the existing visualizer controls are sufficient. New data types require their own renderer and validator.
- Add deterministic tests and randomized/property tests where possible.
- Run the full regression suite before publishing.
