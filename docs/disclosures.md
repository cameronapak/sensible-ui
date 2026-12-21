# Native disclosures

Use `details` and `summary` for accordions and nested `sensible-sidebar` groups. No script or extra `tabindex` is needed. Closing a panel removes its controls from keyboard navigation immediately. The browser can still open closed ancestors when a URL points to content inside them.

```html
<details>
  <summary>Where can I find the reading plan?</summary>
  <p id="reading-plan">Start with John 1.</p>
</details>
```

Link to `#reading-plan` to reveal the paragraph. A fragment on the `details` element itself identifies the container and does not request that its contents open. Targeted panels and panels containing the target skip height and opacity transitions so the browser can scroll to the final position. Reduced motion also stops the chevron rotation animation.

Use ordinary unlayered CSS to change the line spacing or remove panel padding. A heading or span inside the summary inherits its line height. The chevron aligns with the first line of a wrapping label.

```css
summary {
  line-height: 1.5;
}
details > :not(summary) {
  padding: 0;
}
sensible-sidebar {
  padding: 0;
}
```

The second rule also removes the default indentation padding on nested sidebar lists. Their guide border and margin are separate from padding.
