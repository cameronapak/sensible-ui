# Keep the reader and its overlays on one theme

Resolve the theme once in the app. A manual light or dark choice wins. Only consult `prefers-color-scheme` for a **system** setting. When the selection changes, update every surface from that same result, including overlays already open. An embedded reader that independently follows the OS can put light text on a light app surface.

- With `@faith-tools/sensible-ui`, toggle `.dark` on `<html>` for the whole document. For a subtree, put it on the wrapper and paint that surface with `background: var(--background); color: var(--foreground)`. Changing variables alone doesn't repaint an inherited text color.
- With `@faith-tools/sensible-ui/scoped`, use a neutral `.sensible-ui` wrapper and put components inside. `.dark` works on or above the wrapper. A nested scope under `.dark` also selects dark. Removing its own class won't force light. For independent regions, start with a light parent and apply `.dark` locally, or mount outside the dark ancestor.
- Set `color-scheme` to the resolved `light` or `dark` for browser controls and scrollbars. The bundled dark rule sets `dark`; set light explicitly when the host could pass down another scheme. `color-scheme` alone doesn't select the token palette.

## Cross boundaries deliberately

A native popover keeps its DOM ancestors in the top layer. Prefer mounting it inside the reader. A portal moved to `body` loses the reader's inheritance. Give its target a matching scope, `.dark` state, scheme and any local brand overrides. Set these before opening and keep them current even while closed.

Custom properties and `color-scheme` inherit through a custom element host into its shadow tree. Document selectors don't style shadow internals. Use `--background` with `--foreground`, `--popover` with `--popover-foreground`, and check `--muted-foreground` on the actual surface. If a widget owns a separate palette, pass the resolved value through its documented theme property or attribute on mount and on every change. Don't watch its shadow DOM or give it a second OS preference listener.

Run `bun run build` and open [the standalone example](../examples/effective-theme.html) locally. Toggle the note, switch dark mode, then close and reopen the note. The heading stays light-themed. [The browser tests](../tests/effective-theme.spec.ts) exercise both OS preferences and require at least 4.5:1 contrast for normal text, including muted labels.
