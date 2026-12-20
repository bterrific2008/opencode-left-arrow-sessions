export type ShortcutState = {
  readonly focusedEditor: unknown
  readonly routeType: string | undefined
  readonly mode: string
  readonly permissionActive: boolean
  readonly formActive: boolean
}

type PromptTextarea = {
  readonly plainText: string
  readonly visualCursor: unknown
  readonly isDestroyed?: boolean
}

export function isPromptTextarea(editor: unknown): editor is PromptTextarea {
  if (!editor || typeof editor !== "object") return false
  if (!("plainText" in editor) || typeof editor.plainText !== "string") return false
  if (!("visualCursor" in editor)) return false
  // InputRenderable extends TextareaRenderable and is the editor that has a maxLength limit.
  if ("maxLength" in editor) return false
  if ((editor as { isDestroyed?: unknown }).isDestroyed === true) return false
  return true
}

export function shouldEnableShortcut(state: ShortcutState) {
  if (state.routeType !== "home" && state.routeType !== "session") return false
  if (state.mode !== "base") return false
  if (state.permissionActive || state.formActive) return false
  if (!isPromptTextarea(state.focusedEditor)) return false
  return state.focusedEditor.plainText === ""
}
