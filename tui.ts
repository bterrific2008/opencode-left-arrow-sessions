import { Plugin } from "@opencode/plugin/tui"
import type { Context, Route } from "@opencode/plugin/tui/context"
import { shouldEnableShortcut } from "./shortcut.ts"

export default Plugin.define({
  id: "opencode.left-arrow-sessions",
  setup(context) {
    const focusedEditor = () => context.renderer.currentFocusedEditor
    const active = () => {
      const route = context.ui.router.current()
      return shouldEnableShortcut({
        focusedEditor: focusedEditor(),
        routeType: route.type,
        mode: context.keymap.mode.current(),
        permissionActive: hasPermission(context, route),
        formActive: hasForm(context, route),
      })
    }

    context.keymap.layer(() => ({
      mode: "base",
      priority: 2,
      enabled: active,
      commands: [
        {
          bind: "left",
          title: "List sessions",
          group: "Session",
          enabled: active,
          run() {
            if (!active()) return false
            context.keymap.dispatch("session.list")
          },
        },
      ],
    }))
  },
})

function sessionIDs(context: Context, route: Extract<Route, { type: "session" }>) {
  const session = context.data.session.get(route.sessionID)
  if (session?.parentID) return [route.sessionID]
  return [
    route.sessionID,
    ...context.data.session.family(route.sessionID).filter((sessionID) => sessionID !== route.sessionID),
  ]
}

function hasPermission(context: Context, route: Route) {
  if (route.type !== "session") return false
  return sessionIDs(context, route).some(
    (sessionID) => (context.data.session.permission.list(sessionID) ?? []).length > 0,
  )
}

function hasForm(context: Context, route: Route) {
  const location = context.location ?? context.data.location.default()
  if ((context.data.session.form.list("global", location) ?? []).length > 0) return true
  if (route.type !== "session") return false
  const session = context.data.session.get(route.sessionID)
  if (session?.parentID) return false
  return sessionIDs(context, route).some((sessionID) => (context.data.session.form.list(sessionID) ?? []).length > 0)
}
