import assert from "node:assert/strict"
import { describe, it } from "node:test"

// Node ESM needs the file extension
// eslint-disable-next-line import/extensions
import { fix, lint, messagesFor, ruleIds, source, withoutUnresolvedNext } from "./helpers.mjs"

describe("config", () => {
  it("lints an idiomatic app router page without complaint", async () => {
    const code = source(
      'import Image from "next/image"',
      'import Link from "next/link"',
      "",
      'import { Button } from "@/components/Button"',
      "",
      "const Page = () => (",
      "  <main>",
      '    <Image src="/hero.png" alt="Hero" width={640} height={480} />',
      '    <Link href="/about">About</Link>',
      "    <Button>Go</Button>",
      "  </main>",
      ")",
      "",
      "export default Page"
    )
    const messages = await lint(code, "app/page.tsx")
    assert.ok(messages.length > 0, "expected next/* imports to be unresolved, has next been installed?")
    assert.deepEqual(withoutUnresolvedNext(messages), [])
  })

  it("still applies the React and base configs", async () => {
    const code = source(
      'import { useState } from "react"',
      "",
      "var flag = true",
      "",
      "const Thing = () => {",
      "  if (flag) useState(0)",
      '  return <img src="/a.png" />',
      "}",
      "",
      "export default Thing"
    )
    const ids = await ruleIds(code, "inherited.tsx")
    assert.ok(ids.includes("no-var"))
    assert.ok(ids.includes("curly"))
    assert.ok(ids.includes("react-hooks/rules-of-hooks"))
    assert.ok(ids.includes("jsx-a11y/alt-text"))
  })
})

describe("next rules", () => {
  it("warns about <img> in favour of next/image", async () => {
    const code = source('const Thing = () => <img src="/a.png" alt="" />', "", "export default Thing")
    const [message] = await messagesFor("@next/next/no-img-element", code, "img.tsx")
    assert.equal(message?.severity, 1)
  })

  it("errors on synchronous scripts (core web vitals)", async () => {
    const code = source('const Thing = () => <script src="https://example.com/a.js" />', "", "export default Thing")
    const [message] = await messagesFor("@next/next/no-sync-scripts", code, "script.tsx")
    assert.equal(message?.severity, 2)
  })

  it("errors on importing next/document outside _document", async () => {
    const code = source('import { Html } from "next/document"', "", "export default Html")
    assert.ok((await ruleIds(code, "app/not-document.tsx")).includes("@next/next/no-document-import-in-page"))
  })
})

describe("links", () => {
  it("allows <Link> without an <a> child or explicit href checks failing", async () => {
    const code = source(
      'import Link from "next/link"',
      "",
      'const Thing = () => <Link href="/about">About</Link>',
      "",
      "export default Thing"
    )
    assert.deepEqual(await messagesFor("jsx-a11y/anchor-is-valid", code, "link.tsx"), [])
  })

  it("rejects invalid hrefs on <Link> and <a>", async () => {
    const code = source(
      'import Link from "next/link"',
      "",
      "const Thing = () => (",
      "  <>",
      '    <Link href="#">Nowhere</Link>',
      '    <a href="#">Nowhere</a>',
      "  </>",
      ")",
      "",
      "export default Thing"
    )
    assert.equal((await messagesFor("jsx-a11y/anchor-is-valid", code, "bad-links.tsx")).length, 2)
  })
})

describe("import ordering", () => {
  it("puts React then Next first, then packages, then internal modules by role", async () => {
    const shuffled = source(
      'import type { Thing } from "@/types"',
      'import { sibling } from "./sibling"',
      'import { Button } from "@/components/Button"',
      'import { format } from "@/utils/format"',
      'import { useThing } from "@/hooks/useThing"',
      'import { client } from "@/lib/client"',
      'import ts from "typescript"',
      'import path from "node:path"',
      'import Link from "next/link"',
      'import { createRoot } from "react-dom/client"',
      'import { useState } from "react"',
      "",
      "export const all = [sibling, Button, format, useThing, client, ts, path, Link, createRoot, useState] as Thing[]"
    )
    const sorted = source(
      'import { useState } from "react"',
      'import { createRoot } from "react-dom/client"',
      "",
      'import path from "node:path"',
      "",
      'import Link from "next/link"',
      "",
      'import ts from "typescript"',
      "",
      'import { client } from "@/lib/client"',
      "",
      'import { format } from "@/utils/format"',
      "",
      'import { useThing } from "@/hooks/useThing"',
      "",
      'import { Button } from "@/components/Button"',
      "",
      'import { sibling } from "./sibling"',
      "",
      'import type { Thing } from "@/types"',
      "",
      "export const all = [sibling, Button, format, useThing, client, ts, path, Link, createRoot, useState] as Thing[]"
    )
    assert.equal(await fix(shuffled, "order.tsx"), sorted)
  })
})
