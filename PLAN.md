# Plan: Left arrow opens the Sessions dialog on an empty prompt

## Goal

Build a small, independently installable OpenCode TUI plugin that opens the existing Sessions dialog when the user presses `left` while the prompt is focused and empty.

The plugin lives in its own repository rather than in the OpenCode monorepo. It uses only public OpenCode TUI plugin APIs and requires no changes to OpenCode itself.

## Behavior

- When the Home or Session prompt is focused and has no text, pressing `left` opens the built-in Sessions dialog.
- The dialog is opened by dispatching the existing `session.list` command, so it has the same behavior as `<leader>l`.
- When the prompt contains any text, `left` continues to move the cursor using the normal input mapping.
- Existing `left` behavior remains untouched for:
  - composer previous-tab switching,
  - modal dialogs and autocomplete,
  - permission prompts and forms,
  - terminal and sidebar controls,
  - any other focused input.
- `<leader>l` continues to work unchanged.

## Compatibility

- Oldest compatible OpenCode release: **`v2.0.23`** (`opencode@2.0.23`, `@opencode/plugin@2.0.23`).
- Earlier `v2.0.0`–`v2.0.22` releases expose the API surface but cannot register `context.keymap.layer(...)` from `Plugin.define`'s `setup(context)`; that was fixed in commit `247eb5cc9a` (`fix(tui): allow plugin keymaps during setup (#53010)`).
- Pre-v2 releases use the legacy `@opencode-ai/plugin/tui` API and are not supported.
- The plugin targets the **TypeScript TUI**. The current Rust/`opencode-native` plugin compatibility host reports `renderer.currentFocusedEditor` as unsupported, so the shortcut is not expected to work there. The plugin should fail closed (stay inactive) when that renderer API is unavailable rather than stealing `left`.

## Repository layout

This repository is standalone:

```text
opencode-left-arrow-sessions/
  package.json
  tui.ts
  README.md
  LICENSE
  tsconfig.json
  test/
    ...
```

No build step is required. The package exports its TypeScript TUI entry directly, matching the pattern used by other OpenCode TUI plugin packages.

## Package metadata

- `name`: choose a package name owned by the author, for example `opencode-plugin-left-arrow-sessions` or a scoped `@<scope>/opencode-left-arrow-sessions`.
- `type`: `"module"`
- `license`: `"MIT"` (with a `LICENSE` file)
- `exports`:
  ```json
  {
    "./tui": "./tui.ts"
  }
  ```
- `files`: include the TUI entry and any runtime files.
- `peerDependencies`:
  ```json
  {
    "@opencode/plugin": "^2.0.23 || ^0.0.0-dev"
  }
  ```
- Avoid runtime dependencies. Use type-only imports where needed and tolerate the OpenTUI version present in OpenCode 2.0.23 (OpenTUI core 0.5.14) as well as current versions.
- Do not declare a server, RPC, or GUI entrypoint; this is a TUI-only package.
- Add npm publishing metadata only if npm distribution is desired.

## Plugin implementation (`tui.ts`)

Export a plugin using `Plugin.define` from `@opencode/plugin/tui`.

Register a keymap layer with approximately these rules:

- **Mode:** default/base mode (not global), so modal dialogs, composer, autocomplete, find, and forms keep their own key handling.
- **Target:** the currently focused editor from `context.renderer.currentFocusedEditor`.
- **Priority:** high enough to take precedence over the default textarea `input.move.left` binding only while the layer is enabled.
- **Enabled predicate:**
  - OpenCode route is `home` or `session`.
  - Keymap mode is `base`.
  - The focused renderable is a prompt textarea, not an `InputRenderable` or other field.
  - The prompt text is empty.
  - No permission prompt or form state is active.
  - The renderer exposes `currentFocusedEditor`; otherwise the layer stays disabled.
- **Command:** bind `left` to dispatch `session.list` via `context.keymap.dispatch("session.list")`.

When the predicate is false, the layer contributes no active binding and the existing input mapping handles `left` normally.

## Testing

Because this is a separate repository, it cannot rely on the OpenCode monorepo's private TUI test fixtures.

1. **Unit tests**
   - Extract the enablement predicate into a testable function.
   - Cover:
     - empty focused textarea in base mode → enabled,
     - non-empty prompt → disabled,
     - input field instead of textarea → disabled,
     - modal/composer/autocomplete mode → disabled,
     - permission/form active → disabled,
     - route other than home/session → disabled,
     - missing `currentFocusedEditor` → disabled.

2. **Integration/smoke tests against a real OpenCode install**
   - Load the repo as a local plugin in a temporary OpenCode config or plugin directory.
   - Verify on current OpenCode (`v2.5.1` in this environment):
     - empty prompt + `left` opens Sessions,
     - draft text + `left` moves the cursor and does not open Sessions,
     - composer/dialog/permission `left` behavior is unchanged.
   - Repeat a basic smoke check on OpenCode `v2.0.23` to confirm the advertised minimum version.

3. **Typecheck**
   - Type-check `tui.ts` against `@opencode/plugin/tui` types.
   - Optionally add a lightweight CI workflow for typecheck and unit tests.

## Documentation (`README.md`)

Include:

- Purpose and behavior, with the empty-prompt restriction stated clearly.
- Compatibility section:
  - requires OpenCode 2.0.23 or newer,
  - TypeScript TUI only; not supported on the current `opencode-native` compatibility host.
- Installation:
  ```sh
  opencode plugin add 'git+https://github.com/<owner>/<repo>.git'
  ```
- Optional npm installation if published:
  ```sh
  opencode plugin add <package-name>
  ```
- Removal:
  ```sh
  opencode plugin remove 'git+https://github.com/<owner>/<repo>.git'
  ```
- Local development instructions for loading the repo directly in config or copying it into a discovered local plugin directory.
- Note that `<leader>l` remains available as the default keybinding.

## Release and sharing

- Initialize a standalone git repository and use semantic version tags independent of OpenCode's version.
- Publish to GitHub first; `opencode plugin add` supports installing directly from the Git URL.
- Optionally publish to npm later using the same package layout.
- Do not open a PR against the OpenCode monorepo unless the goal changes to making this an official bundled/discoverable OpenCode plugin.

## Validation checklist

- [ ] Typecheck passes from the new repository.
- [ ] Unit tests cover the enablement predicate.
- [ ] Smoke test passes on OpenCode 2.5.1.
- [ ] Smoke test passes on OpenCode 2.0.23.
- [ ] `left` with draft text still moves the prompt cursor.
- [ ] Composer, dialog, permission, and autocomplete `left` behavior is unchanged.
- [ ] README documents installation, removal, behavior, and compatibility.
