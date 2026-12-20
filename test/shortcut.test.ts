import assert from "node:assert/strict"
import test from "node:test"
import { isPromptTextarea, shouldEnableShortcut } from "../shortcut.ts"

const textarea = { plainText: "", visualCursor: { offset: 0 }, editorView: {} }
const input = { plainText: "", visualCursor: { offset: 0 }, maxLength: 100 }
const base = {
  focusedEditor: textarea,
  routeType: "home",
  mode: "base",
  permissionActive: false,
  formActive: false,
}

test("enables the shortcut for an empty focused textarea on Home and Session routes", () => {
  assert.equal(shouldEnableShortcut(base), true)
  assert.equal(shouldEnableShortcut({ ...base, routeType: "session" }), true)
})

test("disables the shortcut when the prompt has draft text", () => {
  assert.equal(shouldEnableShortcut({ ...base, focusedEditor: { ...textarea, plainText: "draft" } }), false)
})

test("distinguishes a prompt textarea from a single-line InputRenderable", () => {
  assert.equal(isPromptTextarea(textarea), true)
  assert.equal(isPromptTextarea(input), false)
  assert.equal(shouldEnableShortcut({ ...base, focusedEditor: input }), false)
})

test("disables the shortcut outside base mode", () => {
  for (const mode of ["modal", "composer", "autocomplete", "find", "form"]) {
    assert.equal(shouldEnableShortcut({ ...base, mode }), false, mode)
  }
})

test("disables the shortcut when a permission or form is active", () => {
  assert.equal(shouldEnableShortcut({ ...base, permissionActive: true }), false)
  assert.equal(shouldEnableShortcut({ ...base, formActive: true }), false)
})

test("disables the shortcut outside Home and Session routes", () => {
  assert.equal(shouldEnableShortcut({ ...base, routeType: "plugin" }), false)
  assert.equal(shouldEnableShortcut({ ...base, routeType: undefined }), false)
})

test("fails closed when no focused editor is available", () => {
  assert.equal(shouldEnableShortcut({ ...base, focusedEditor: undefined }), false)
  assert.equal(shouldEnableShortcut({ ...base, focusedEditor: null }), false)
})

test("ignores destroyed editors", () => {
  assert.equal(
    shouldEnableShortcut({ ...base, focusedEditor: { ...textarea, isDestroyed: true } }),
    false,
  )
})
