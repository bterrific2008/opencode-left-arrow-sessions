# opencode-plugin-left-arrow-sessions

An OpenCode TUI plugin that opens the existing **Sessions** dialog with the `left` arrow key when the prompt is focused and empty.

Pressing `left` while the prompt contains draft text still moves the cursor normally. `<leader>l` remains available as the default session-list keybinding.

## Behavior

- Empty Home or Session prompt + `left` → opens the Sessions dialog.
- Prompt with text + `left` → moves the cursor.
- Composer, dialogs, autocomplete, permissions, forms, and other inputs keep their existing `left` behavior.

The plugin dispatches the built-in `session.list` command, so the dialog is the same one opened by `<leader>l`.

## Compatibility

- Requires OpenCode **2.0.23 or newer**.
- Targets the TypeScript TUI. The Rust/`opencode-native` plugin compatibility host does not currently expose `renderer.currentFocusedEditor`, so this shortcut fails closed there and is not active.
- Uses only public OpenCode TUI plugin APIs; no dependencies are installed at runtime.

## Install

Install directly from Git:

```sh
opencode plugin add 'git+https://github.com/<owner>/<repo>.git'
```

If the package is published to npm:

```sh
opencode plugin add opencode-plugin-left-arrow-sessions
```

## Local development

This is a TUI-only plugin, so configure it in your global CLI config (`~/.config/opencode/cli.json`) with an absolute path:

```json
{
  "$schema": "https://opencode.ai/v2/cli.json",
  "plugins": ["/absolute/path/to/opencode-left-arrow-sessions"]
}
```

Then open the TUI. Do not add it to project `opencode.json`; that scopes server plugins, not TUI-only plugins.

## Remove

```sh
opencode plugin remove 'git+https://github.com/<owner>/<repo>.git'
```

## Development

```sh
npm install
npm test
npm run typecheck
```
