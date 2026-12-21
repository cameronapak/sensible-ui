document
  .querySelector("[data-theme-toggle]")
  ?.addEventListener("click", (event) => {
    const dark = document.documentElement.classList.toggle("dark");
    event.currentTarget.setAttribute("aria-pressed", String(dark));
  });

const segments = document.querySelectorAll("#buttons .segmented > button");
for (const segment of segments) {
  segment.addEventListener("click", () => {
    for (const button of segments) {
      button.setAttribute("aria-pressed", String(button === segment));
    }
  });
}

// Show the docs navigation as an open sidebar while it sits beside the
// content. When sensible-sidebar-layout stacks it above the content, collapse
// it behind its summary and close it after a jump.
const docsNav = document.querySelector("[data-docs-nav]");
const layout = docsNav?.closest("sensible-sidebar-layout");
if (docsNav && layout) {
  const summary = docsNav.querySelector(":scope > summary");
  const stacked = () =>
    layout.firstElementChild.offsetLeft === layout.lastElementChild.offsetLeft;
  let wasStacked;
  new ResizeObserver(() => {
    const isStacked = stacked();
    if (isStacked === wasStacked) return;
    wasStacked = isStacked;
    summary.hidden = !isStacked;
    docsNav.open = !isStacked;
  }).observe(layout);
  docsNav.addEventListener("click", (event) => {
    if (wasStacked && event.target.closest("a")) docsNav.open = false;
  });
}

const controls = document.querySelector("[data-passage-controls]");
if (controls) {
  const parts = document.querySelector("[data-passage-result]").children;
  controls.hidden = false;
  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-part]");
    if (!button) return;
    const part = parts[button.dataset.part];
    part.hidden = !part.hidden;
    button.setAttribute("aria-pressed", String(!part.hidden));

    // A code element reads its source once. Preserve the reader's wrap choice.
    const code = controls.nextElementSibling;
    const replacement = code.cloneNode(false);
    const textarea = document.createElement("textarea");
    textarea.readOnly = true;
    textarea.setAttribute("aria-label", "Passage HTML");
    textarea.textContent = Array.from(parts)
      .filter((item) => !item.hidden)
      .map((item) => item.innerHTML)
      .join("\n");
    replacement.append(textarea);
    code.replaceWith(replacement);
  });
}
