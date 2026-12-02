import { fixupPluginRules } from "@eslint/compat"
import jmReact from "@josephmark/eslint-config-react"
import nextPlugin from "@next/eslint-plugin-next"

// The plugin is CommonJS, so `configs` is only reachable through the default export
// eslint-disable-next-line import/no-named-as-default-member
const nextConfigs = nextPlugin.configs

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...jmReact,
  {
    name: "@josephmark/eslint-config-next:next",
    plugins: {
      "@next/next": fixupPluginRules(nextPlugin),
    },
    rules: {
      ...nextConfigs.recommended.rules,
      ...nextConfigs["core-web-vitals"].rules,
    },
  },
  {
    name: "@josephmark/eslint-config-next:rules",
    rules: {
      // https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/issues/402
      "jsx-a11y/anchor-is-valid": [
        "error",
        {
          components: ["Link"],
          specialLink: ["hrefLeft", "hrefRight"],
          aspects: ["invalidHref", "preferButton"],
        },
      ],
      "react/display-name": ["off"],
    },
  },
  {
    name: "@josephmark/eslint-config-next:import-order",
    rules: {
      "import/order": [
        "warn",
        {
          groups: ["builtin", "external", "internal", ["parent", "sibling", "index"], "object", "type"],
          pathGroups: [
            // React, then Next, at the very top
            { pattern: "react{,-dom}{,/**}", group: "builtin", position: "before" },
            { pattern: "next{,/**}", group: "builtin", position: "after" },
            // Project-level vendor wrappers sit with external packages
            { pattern: "@/lib/**", group: "external", position: "after" },
            // Internal: utils & hooks, then components, then icons
            { pattern: "@/utils/**", group: "internal", position: "before" },
            { pattern: "@/hooks/**", group: "internal", position: "before" },
            { pattern: "@/components/**", group: "internal", position: "before" },
            { pattern: "@/icons/**", group: "internal", position: "before" },
          ],
          pathGroupsExcludedImportTypes: ["builtin"],
          alphabetize: { order: "asc", caseInsensitive: true },
          "newlines-between": "always",
        },
      ],
    },
  },
]
