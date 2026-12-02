# @josephmark/eslint-config-next

The Josephmark team's basic typescript linter config for Next.js

## Installation

`npm i -D @josephmark/eslint-config-next`

## Usage

Add this to your eslint config `eslint.config.js` or `eslint.config.mjs`

```js
import jmNext from "@josephmark/eslint-config-next"

export default [
  ...jmNext,
  // Add any additional rules here
]
```

## Compatibility

Requires ESLint 9 or 10 with a flat config (`eslint.config.js` / `eslint.config.mjs`).
