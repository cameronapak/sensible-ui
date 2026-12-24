# Sensible UI CSS

Bring the beauty of shadcn/ui to plain HTML.

Sensible UI styles native HTML with readable CSS and theme variables. Use the whole stylesheet, import one component, or limit it to one section of an existing app. It works without React, Tailwind, or a build step. Optional web components add behavior where HTML and CSS are not enough.

Inspired by [shadcn/ui](https://ui.shadcn.com). Sensible UI is an independent project and is not affiliated with or endorsed by shadcn/ui.

- Styles native HTML elements by default, like typography elements, buttons, inputs, anchor tags, etc.
- Want components like cards, items, loading-spinners, etc.? Then we use data attributes, classes, and aria attributes.

Add the stylesheet to an HTML page to style native content and controls:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sensible UI example</title>
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/dist/sensible-ui.min.css"
    />
  </head>
  <body>
    <main>
      <h1>Get in touch</h1>
      <p>Send a message and we will reply by email.</p>
      <form>
        <label for="email">Email</label>
        <input id="email" name="email" type="email" />
        <button type="submit">Send message</button>
      </form>
    </main>
  </body>
</html>
```

Serve the file over HTTP, including when testing locally. The CDN URL pins version `1.7.0`; change the version when you want to update. The stylesheet provides visual defaults, while you choose the page layout.

If you use a bundler, install `@faith-tools/sensible-ui` and import the complete stylesheet in your CSS:

```css
@import "@faith-tools/sensible-ui";
```

### Stacked and inline forms

A plain `<form>` stacks its children, as in the contact example above. Setting `display: flex` alone keeps that column direction, so `flex: 1` on a field affects its height. For a single field and action, opt into a row:

```html
<form data-variant="inline">
  <input
    type="search"
    name="passage"
    aria-label="Passage"
    placeholder="John 3:16"
  />
  <button type="submit">Read</button>
</form>
```

The search field fills the space beside the button. If the field would shrink below 8rem, the button moves to the next line. Both controls are at least 44px tall with the full stylesheet or the standalone `input` and `button` modules together. On older releases such as 1.8.2, set `flex-direction: row` on your specific form and `min-height: 44px` on both controls.

### Limit styles to part of a page

Use the scoped stylesheet when you add Sensible UI to an existing application and don't want its semantic defaults to affect the whole page:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/dist/scoped/sensible-ui.min.css"
/>
```

```html
<section class="sensible-ui">
  <h2>Account settings</h2>
  <label for="display-name">Display name</label>
  <input id="display-name" />
  <button>Save changes</button>
</section>
```

If you use a bundler, import `@faith-tools/sensible-ui/scoped` in your CSS instead of using the CDN link.

The `.sensible-ui` parent establishes local theme and base defaults. Its descendants receive Sensible UI's semantic and component styles. Use the class on a neutral wrapper around the styled markup, not on a component element such as a card, table, link, or form control. Sensible UI layout and utility classes such as `.stack`, `.mt-4`, and `.size-8` also belong on descendants, not the scope root. You can combine `.sensible-ui` with a host-owned wrapper class. Elements outside the parent don't. Use the global and scoped stylesheets as alternatives. Importing the global stylesheet still applies semantic defaults to the whole document.

Scoped mode uses the Baseline `@scope` CSS rule and requires a browser that supports it. Unsupported browsers ignore the scoped rules instead of applying them globally.

The scoped stylesheet doesn't isolate the subtree like Shadow DOM. Host styles can still cascade into it, and inherited styles can continue beyond it. If a framework renders a dialog or popover in a portal outside the subtree, add `sensible-ui` to the portal container.

Dark mode works when `dark` is on the scope root, inside it, or on an ancestor:

```html
<section class="sensible-ui dark">...</section>
```

For embedded readers and overlays, follow the [theme guide](docs/effective-theme.md) and try the [standalone reader](examples/effective-theme.html). It keeps a custom element and a note outside the reader on the same theme.

Override scoped theme tokens on the scope root instead of `:root`:

```css
.sensible-ui {
  --primary: oklch(0.5 0.2 260);
}
```

The minified CDN build is available at `dist/scoped/sensible-ui.min.css`. Scoped standalone imports use the same component names as global standalone imports, such as `@faith-tools/sensible-ui/scoped/button`. Scoped utilities are available from `@faith-tools/sensible-ui/scoped/utilities`.

## Features

- **Semantic HTML** (as much as possible): Native elements like `<button>`, `<input>`, `<h1>` are styled automatically
- **Lightweight**: CSS-only core with no framework dependency; optional JavaScript for behavior
- **Accessible**: Semantic HTML and ARIA roles baked in
- **Dark mode ready**: Built-in dark theme support
- **Easy customization**: Override a handful of CSS variables to theme everything
- **Free and open source**: MIT licensed

To change the theme, override the CSS variables after importing the stylesheet:

```css
:root {
  --primary: oklch(0.5 0.2 260);
  --primary-foreground: oklch(1 0 0);
}

.dark {
  --primary: oklch(0.75 0.14 260);
  --primary-foreground: oklch(0.145 0 0);
}
```

The full set of light and dark tokens is in [`src/css/theme.css`](src/css/theme.css).

## Optional highlighted code

The `sensible-code` web component adds syntax highlighting, line wrapping, and a Copy button without adding JavaScript to the core stylesheet. Add its CSS and browser module to a page that needs it. Its CSS also works without the main Sensible UI stylesheet:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/src/css/code.css"
/>
<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/dist/sensible-code.js"
></script>
```

Prefer `<pre><code>` for code examples. The browser displays the code with its indentation and line breaks even without JavaScript. For Copy and Wrap controls on versions through 1.9.0, including the pinned CDN script above, use the textarea alternative below.

```html
<sensible-code language="js" data-wrap="true">
  <pre><code>const ready = count &lt; limit &amp;&amp; active;</code></pre>
</sensible-code>
```

Escape `&` and `<` once, or let your HTML renderer escape the text. The component keeps both elements and highlights plain text in place. If `<code>` contains child elements, it preserves that markup as already highlighted. Use trusted markup with real line breaks: Copy reads the original `code.textContent`.

When writing HTML examples by hand, you can use a read-only text area to avoid escaping every tag. The component replaces it with `<pre><code>` when JavaScript loads:

```html
<sensible-code language="html">
  <textarea readonly><button>Save</button></textarea>
</sensible-code>
```

Inside the text area, escape `&` before entity names and write a literal `</textarea>` as `&lt;/textarea>` so the browser doesn't close the field early.

If you use a bundler, install `@faith-tools/sensible-ui`, then import the styles in your CSS and the component in your browser JavaScript:

```css
@import "@faith-tools/sensible-ui/code/css";
```

```js
import "@faith-tools/sensible-ui/code";
```

Code scrolls horizontally by default. Add `data-wrap="true"` to `<sensible-code>` to wrap either format, even without JavaScript. When JavaScript loads, readers can use **Wrap lines** to switch either way for that block.

Even a single URL can overflow, so the toolbar keeps **Wrap lines** on single lines. For a compact install command, choose `data-toolbar="copy"` and set the wrapping policy yourself:

```html
<sensible-code data-toolbar="copy" data-wrap="true">
  <pre><code>npm install @faith-tools/sensible-ui</code></pre>
</sensible-code>
```

Copy uses the original text, including indentation and line breaks. The toolbar reserves space for **Copy**, **Copied**, and **Copy failed** so feedback never moves the adjacent control. It announces the result without moving focus. To translate the controls, set `data-wrap-label`, `data-copy-label`, `data-copied-label`, and `data-failed-label` on `<sensible-code>` before it loads.

The component accepts Sugar High language names and common aliases such as `js` and `py`. An unknown or missing language displays plain text.

## Page view transitions

Cross-document page view transitions are available as an opt-in stylesheet:

```css
@import "@faith-tools/sensible-ui/view-transition";
```

This enables same-origin navigation with `@view-transition { navigation: auto; }` when the user has not requested reduced motion. The default bundle does not enable page view transitions.

## Toggle buttons

Use `aria-pressed` for independent settings. Your app updates the attribute on click, including clicks from Space and Enter. Keep the label (or `aria-label` for an icon) the same in both states so assistive technology announces “Notes, pressed” and “Notes, not pressed.”

```html
<button type="button" data-variant="outline" aria-pressed="true">Notes</button>
<button type="button" data-variant="outline" aria-pressed="false">Links</button>
```

Outline and ghost buttons show a bar while pressed. The bar stays visible under the pointer and inside the keyboard focus ring. For a high-emphasis selection, explicitly switch `data-variant` to `primary` when pressed and back to `outline` when released. Keep `aria-pressed` in sync.

If only one option can be selected, such as a reading font, use labeled native `<input type="radio">` controls with the same `name` in a `<fieldset>` with a `<legend>`. The browser handles exclusivity and arrow keys.

## Motion preferences

See [native disclosures](docs/disclosures.md) for nested targets and spacing overrides. The [reader manual](https://sensibleui.com/manual/) combines them with [responsive tables](docs/tables.md) and a [page-specific navigation script](src/pages/manual.tsx). The sidebar itself requires no JavaScript.

Sensible UI respects `prefers-reduced-motion: reduce`. Smooth scrolling becomes immediate, accordion state changes happen without transitions, spinners keep their busy indicator without rotating, indeterminate progress bars show still stripes, and the optional page view transitions stay disabled.

Future components should put decorative motion behind `prefers-reduced-motion: no-preference` or provide a reduced-motion rule that preserves the visible state change without animation.

## Touch gestures

The shared base styles apply `touch-action: manipulation` to links with `href`, buttons (including those with ARIA roles), button-like inputs, checkboxes, radios, selects, and disclosure summaries. This disables double-tap zoom on those controls while allowing scrolling and pinch zoom. It works in the complete bundle and standalone modules; scoped imports limit it to descendants of `.sensible-ui`.

Text fields, text areas, editable content, and page containers keep their default touch behavior. Sensible UI doesn't add JavaScript gesture handlers or restrict viewport zoom. Your application's ancestor styles and viewport settings can still restrict gestures.

## Fonts

Sensible UI prefers Geist and Geist Mono, then falls back to your system fonts. The core stylesheet does not download fonts for you.

For a plain HTML site, load Geist from Google Fonts before Sensible UI:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&family=Geist+Mono:wght@100..900&display=swap"
  rel="stylesheet"
/>
```

For a Next.js app, install the official [`geist`](https://www.npmjs.com/package/geist) package:

```bash
npm install geist
```

Then expose its font variables on your root layout. Sensible UI uses these variables automatically:

```tsx
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

To use different fonts, override the theme tokens:

```css
:root {
  --font-sans: "Atkinson Hyperlegible", sans-serif;
  --font-mono: "Berkeley Mono", monospace;
}
```

## Individual modules

Every component subpath is standalone. It includes the theme tokens and base styles that its component needs:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/src/css/entries/button.css"
/>
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/src/css/entries/card.css"
/>
```

If you use a bundler, import the matching package subpaths in your CSS:

```css
@import "@faith-tools/sensible-ui/button";
@import "@faith-tools/sensible-ui/card";
```

Use the root import when you want the complete bundle. Use subpath imports when you only need selected components.
If markup combines components, such as `<div data-slot="table-container" class="card">`, import both subpaths.

See [responsive tables](docs/tables.md) to stack simple records below 32rem or keep row headers in view while a matrix scrolls.

## Alerts

Use `<sensible-alert>` with the full stylesheet, `@faith-tools/sensible-ui/alert` or `@faith-tools/sensible-ui/scoped/alert`. No script is required.

```html
<sensible-alert variant="warning" role="note">
  <strong>Server only</strong>
  <p>Keep your private API key out of browser code.</p>
</sensible-alert>
```

Use `info` (default), `tip`, `warning` or `danger`. A heading or `strong` gives the title. Add an optional decorative SVG before it, a `p` or `section` for details and a `footer` for an action. Use `role="alert"` only for urgent dynamic messages. The variant does not announce content.

## Layouts and optional utilities

The core bundle includes named layout helpers for common composition patterns:

- `.stack` arranges content vertically.
- `.cluster` arranges wrapping inline content.
- `.split` separates content across the available width.
- `.auto-grid` creates an intrinsic responsive grid. Set `--min-item-size` to control when its columns wrap.

Atomic layout utilities are available as an optional stylesheet:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@1.7.0/dist/sensible-ui.utilities.min.css"
/>
```

If you use a bundler, import the utilities in your CSS instead:

```css
@import "@faith-tools/sensible-ui/utilities";
```

The stylesheet provides familiar helpers such as `mt-4`, `px-2`, `gap-3`, `size-8`, `flex`, `grow`, `items-center`, `justify-between`, `sr-only`, `truncate`, `aspect-square`, `relative`, `inset-0`, and `overflow-auto`. It also includes text alignment, z-index, and min/max-height helpers. It is generated when Sensible UI is built, but consumers receive plain CSS and do not need JavaScript, template scanning, or configuration.

Spacing and sizing use the `--space-0`, `--space-1`, `--space-2`, `--space-3`, `--space-4`, `--space-6`, `--space-8`, `--space-12`, and `--space-16` tokens defined by the utility stylesheet. Override those custom properties after importing it to change the scale.

Prefer the core `.stack`/`.y-stack`, `.x-stack`, `.cluster`, `.split`, and `.auto-grid` helpers for common composition. Use atomic utilities when no named layout describes the exception clearly.

The stylesheet does not generate breakpoint-prefixed variants. This keeps its size and public API predictable without imposing a breakpoint scale. Prefer intrinsic layouts such as `.auto-grid` and `.flex-wrap`, or add project-specific media queries when composition must change at a breakpoint.

## Component catalog

The [main gallery](https://sensibleui.com) documents each component's markup, variants, states, accessibility requirements, and standalone import.

| Component        | Standalone import                           |
| ---------------- | ------------------------------------------- |
| Accordion        | `@faith-tools/sensible-ui/accordion`        |
| Badge            | `@faith-tools/sensible-ui/badge`            |
| Button           | `@faith-tools/sensible-ui/button`           |
| Button group     | `@faith-tools/sensible-ui/button-group`     |
| Card             | `@faith-tools/sensible-ui/card`             |
| Description list | `@faith-tools/sensible-ui/description-list` |
| Dialog           | `@faith-tools/sensible-ui/dialog`           |
| Image and figure | `@faith-tools/sensible-ui/image`            |
| Form controls    | `@faith-tools/sensible-ui/input`            |
| Input group      | `@faith-tools/sensible-ui/input-group`      |
| Item             | `@faith-tools/sensible-ui/item`             |
| Loading spinner  | `@faith-tools/sensible-ui/spinner`          |
| Navigation       | `@faith-tools/sensible-ui/navigation`       |
| Progress         | `@faith-tools/sensible-ui/progress`         |
| Table            | `@faith-tools/sensible-ui/table`            |
| Tooltip          | `@faith-tools/sensible-ui/tooltip`          |
| Typography       | `@faith-tools/sensible-ui/typography`       |

The button module includes `.segmented`. Add it to a labeled `role="group"` with `aria-pressed` buttons or a `role="tablist"` with `role="tab"` buttons and `aria-selected`. Only direct child buttons get the 44px minimum targets and raised selection. Your app manages state, keyboard navigation, focus, and tab panels.

Button group, input group, navigation, and tooltip are light-DOM custom elements such as `<sensible-button-group>`. The core CSS styles them without JavaScript. Two of them have optional, dependency-free scripts that add behavior: `@faith-tools/sensible-ui/tooltip/js` shows tooltips, and `@faith-tools/sensible-ui/input-group/js` focuses the field when people click an icon or text. On a CDN, load `dist/sensible-tooltip.js` or `dist/sensible-input-group.js` with `<script type="module">`.

Named layouts are available from `@faith-tools/sensible-ui/utils` and are included in the complete bundle. The optional atomic utility stylesheet is available from `@faith-tools/sensible-ui/utilities`.

## Use with an agent

Sensible UI ships the `using-sensible-ui` skill and its references inside the npm package. It teaches agents the documented HTML API, scoped imports, and optional behavior while preserving your theme variables, fonts, and DESIGN.md.

**No separate skill installation is needed.** Copy the prompt on the [homepage](https://sensibleui.com/#use-with-agent), or paste this into your agent when the package is installed:

```text
When using Sensible UI, read node_modules/@faith-tools/sensible-ui/skills/using-sensible-ui/SKILL.md and its referenced files. Preserve our existing theme overrides and DESIGN.md.
```

For future tasks, save that instruction in the project configuration your agent reads, such as AGENTS.md or CLAUDE.md. This points directly to your installed version; it does not rely on automatic discovery inside `node_modules`. See [agent guidance](https://sensibleui.com/agents.md) for versioning and optional skill registration if you want native discovery.

For web access, start at [llms.txt](https://sensibleui.com/llms.txt). [Design guidance](DESIGN.md) explains semantic token roles and the limits of shared shadcn theme variables; the bundled defaults are not mandatory colors. Website documents describe the current release; prefer references shipped with your installed or CDN-pinned version.

## Development

```bash
bun install
bun run dev
```

`bun run build` bundles the core and optional utility stylesheets into `dist`.
`bun run build:site` renders the same demo used by the Bun preview into `dist/static` with its CSS for static hosting.

Run `bun run lint` from the repository root to check `src` with [Outtrue](https://github.com/jakubkrehel/outtrue) and Oxlint. `bun run check` also runs it in CI. Outtrue checks JSX and imports, including the rule that components cannot import gallery pages. It does not lint CSS files or HTML inside example strings.

[`.oxlintrc.json`](.oxlintrc.json) extends Outtrue’s `all` preset. We allow comments to explain browser workarounds and skip the viewport shorthand suggestion because Sensible UI’s `max-h-screen` already uses `100dvh`.

## Attributions

> [!NOTE]
> This project is a fork of [Basecoat](https://github.com/hunvreus/basecoat) by [Ronan Berder (hunvreus)](https://github.com/hunvreus), originally a vanilla CSS/JS port of [shadcn/ui](https://ui.shadcn.com). This fork reimagines Basecoat as a semantic CSS library — styling native HTML elements directly instead of using utility classes.

The UI icons use [Lucide](https://lucide.dev/). The header's GitHub mark comes from [Simple Icons](https://github.com/simple-icons/simple-icons/blob/master/icons/github.svg). GitHub and the Invertocat are trademarks of GitHub, Inc.; this project is not affiliated with or endorsed by GitHub. The project's MIT license does not grant rights to the GitHub mark. See the [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/master/DISCLAIMER.md) and [GitHub's brand guidelines](https://brand.github.com/foundations/logo).

## License

[MIT](/LICENSE.md)
