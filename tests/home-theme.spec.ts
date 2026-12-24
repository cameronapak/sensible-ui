import { expect, test } from "@playwright/test";
import packageJson from "../package.json" with { type: "json" };

const { version } = packageJson;

test("offers a copyable agent prompt before the showcase and preserves a no-script fallback", async ({
  page,
  context,
  browser,
  request,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page
    .getByRole("link", { name: "Use with your agent", exact: true })
    .click();
  const onboarding = page.getByRole("region", {
    name: "Build with your agent",
  });
  await expect(onboarding).toBeInViewport();
  const prompt = onboarding.locator("pre > code");
  await expect(prompt).toContainText("https://sensibleui.com/llms.txt");
  await expect(prompt).toContainText(
    "node_modules/@faith-tools/sensible-ui/skills/using-sensible-ui/SKILL.md",
  );
  await expect(prompt).toContainText(
    "Preserve this project's DESIGN.md, theme variables, fonts, and dark-mode choices.",
  );
  const source = await prompt.textContent();
  await onboarding.getByRole("button", { name: "Copy code" }).click();
  await expect(onboarding.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    source,
  );
  for (const href of ["/agents.md", "/DESIGN.md", "/llms.txt"]) {
    expect((await request.get(href)).ok()).toBe(true);
  }
  expect(
    await onboarding.evaluate(
      (element) =>
        !!(
          element.compareDocumentPosition(
            document.querySelector('[aria-label="Showcase"]')!,
          ) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
    ),
  ).toBe(true);

  await page.locator("[data-theme-toggle]").click();
  await expect(prompt).toHaveText(source!, { useInnerText: false });
  await page.setViewportSize({ width: 360, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  const noScript = await browser.newContext({ javaScriptEnabled: false });
  try {
    const fallback = await noScript.newPage();
    await fallback.goto("/");
    const textarea = fallback.getByRole("textbox", {
      name: "Sensible UI agent prompt",
    });
    await expect(textarea).toHaveValue(source!);
    await expect(textarea).toBeEditable({ editable: false });
    await expect(fallback.locator("[data-passage-controls]")).toBeHidden();
    await expect(
      fallback.getByRole("textbox", { name: "Passage HTML" }),
    ).toHaveValue(/Yahweh is my shepherd/);
  } finally {
    await noScript.close();
  }
});

test("puts native HTML before class-based components and optional extras", async ({
  page,
}) => {
  await page.goto("/");

  const order = [
    "getting-started",
    "theming",
    "dark-mode",
    "scoped-mode",
    "typography",
    "buttons",
    "forms",
    "image",
    "accordion",
    "dialog",
    "description-list",
    "table",
    "card",
    "alert",
    "badges",
    "item",
    "spinner",
    "progress",
    "button-group",
    "input-group",
    "tooltip",
    "navigation",
    "container",
    "layouts",
    "utilities",
    "code",
    "passage",
  ];
  expect(
    await page
      .locator(".docs-section")
      .evaluateAll((sections) => sections.map((section) => section.id)),
  ).toEqual(order);
  expect(
    await page
      .locator(".docs-nav a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
  ).toEqual([...order.map((id) => `#${id}`), "/manual/"]);

  await page.getByRole("link", { name: "Container", exact: true }).click();
  await expect(page.locator("#container > h2")).toBeInViewport();
  await page.getByRole("link", { name: "Code web component" }).click();
  await expect(page.locator("#code > h2")).toBeInViewport();
});

test("the passage stays ahead of its toggles and matches the copied HTML", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const result = page.locator("[data-passage-result]");
  const buttons = page.locator("[data-part]");
  const code = page.locator("#passage sensible-code");
  await expect(buttons).toHaveText([
    "Heading",
    "Next verse",
    "Reference",
    "Translation",
    "Ezekiel 34:12",
    "John 10:11",
    "Chapter link",
  ]);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const [preview, a, b, c, d, e, f, g, source] = await page
      .locator("[data-passage-result], [data-part], #passage sensible-code")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().toJSON()),
      );
    expect(preview.bottom).toBeLessThan(a.y);
    expect([a.y, c.y, e.y]).toEqual([b.y, d.y, f.y]);
    expect([c.x, d.x, g.x, g.right]).toEqual([a.x, b.x, e.x, f.right]);
    expect(c.y).toBeGreaterThanOrEqual(a.bottom);
    expect(g.y).toBeGreaterThanOrEqual(e.bottom);
    if (width === 1280) expect(source.x).toBeGreaterThan(b.right);
    else expect(source.y).toBeGreaterThan(g.bottom);
    expect(
      await page
        .locator("#passage, #passage *")
        .evaluateAll((nodes) =>
          nodes
            .filter(
              (node) =>
                node.clientWidth && node.scrollWidth > node.clientWidth + 1,
            )
            .map((node) => node.tagName),
        ),
    ).toEqual([]);
  }
  await buttons.first().focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(buttons.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(result).toContainText("still waters");
  for (let i = 1; i < 7; i++) {
    await expect(buttons.nth(i)).toBeFocused();
    await page.keyboard.press("Tab");
  }
  await expect(code.getByRole("button", { name: "Wrap lines" })).toBeFocused();
  await code.getByRole("button", { name: "Copy code" }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("still waters");
  expect(copied).not.toContain("Ezekiel");
  expect(copied).toBe(await code.locator("pre").textContent());
});

test("collapses the docs navigation on narrow screens and closes it after a jump", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const nav = page.locator("[data-docs-nav]");
  await expect(nav).not.toHaveAttribute("open");
  await nav.locator("summary").click();
  await nav.getByRole("link", { name: "Table", exact: true }).click();
  await expect(page.locator("#table > h2")).toBeInViewport();
  await expect(nav).not.toHaveAttribute("open");
  await expect(nav.locator("summary")).toBeInViewport();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(nav).toHaveAttribute("open");
});

test("names every class used in the landing showcase", async ({ page }) => {
  await page.goto("/");

  const used = await page
    .locator(".landing-showcase")
    .evaluate((showcase) => [
      ...new Set(
        Array.from(showcase.querySelectorAll("[class]")).flatMap((element) =>
          Array.from(element.classList),
        ),
      ),
    ]);
  const named = await page
    .locator(".landing-note code")
    .evaluateAll((codes) => codes.map((code) => code.textContent));
  expect(used.sort()).toEqual(named.sort());
});

test("serves the favicon and social image linked from the page head", async ({
  page,
  request,
}) => {
  await page.goto("/");

  const urls = await page
    .locator('link[rel="icon"], meta[property="og:image"]')
    .evaluateAll((elements) =>
      elements.map((element) =>
        element instanceof HTMLLinkElement
          ? element.getAttribute("href")!
          : new URL(element.getAttribute("content")!).pathname,
      ),
    );
  expect(urls).toHaveLength(3);
  for (const url of urls) {
    const response = await request.get(new URL(url, page.url()).href);
    expect(response.ok(), url).toBe(true);
  }
});

test("shows a centered container with a width override and responsive padding", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/#container");

  const container = page.locator("#container .docs-preview > .container");
  await expect(container).toHaveCSS("max-width", "512px");
  await expect(container).toHaveCSS("width", "512px");
  const margins = await container.evaluate((element) => {
    const style = getComputedStyle(element);
    return [parseFloat(style.marginLeft), parseFloat(style.marginRight)];
  });
  expect(margins[0]).toBeGreaterThan(0);
  expect(margins[0]).toBeCloseTo(margins[1], 1);

  for (const [width, padding] of [
    [639, "16px"],
    [640, "24px"],
    [390, "16px"],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await expect(container).toHaveCSS("padding", padding);
    if (width === 390) {
      expect(
        await container.evaluate(
          (element) => element.getBoundingClientRect().width,
        ),
      ).toBeLessThan(512);
    } else {
      await expect(container).toHaveCSS("width", "512px");
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
});

test("links to the repository with a visible GitHub icon in both themes", async ({
  page,
}) => {
  await page.goto("/");

  const link = page.getByRole("link", { name: "GitHub repository" });
  await expect(link).toHaveAttribute("href", "https://git.new/sensible");
  await expect(link.locator("svg path")).toHaveCount(1);
  await expect(link.locator("svg")).toHaveCSS("color", "rgb(0, 0, 0)");

  await page.locator("[data-theme-toggle]").click();
  await expect(link.locator("svg")).toHaveCSS("color", "rgb(255, 255, 255)");

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(link).toBeInViewport();
  await expect(page.locator("[data-theme-toggle]")).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("toggles the gallery between light and dark themes", async ({ page }) => {
  await page.goto("/");

  const toggle = page.locator("[data-theme-toggle]");
  await expect(toggle).toHaveAccessibleName("Dark mode");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  const background = () =>
    page
      .locator("body")
      .evaluate((body) => getComputedStyle(body).backgroundColor);
  const lightBackground = await background();

  await toggle.click();
  await expect(page.locator("html")).toHaveClass("dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  expect(await background()).not.toBe(lightBackground);

  await toggle.click();
  await expect(page.locator("html")).not.toHaveClass("dark");
  await expect(toggle).toHaveAttribute("aria-pressed", "false");
  expect(await background()).toBe(lightBackground);
});

test("highlights HTML examples without changing their source or copied text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  const example = page.locator("#typography > .docs-example");
  const code = example.locator("sensible-code > pre > code");
  const source = `<article>
  <h1>A clear heading</h1>
  <p>Use <strong>semantic HTML</strong> for meaning and <em>emphasis</em>.</p>
  <blockquote>Good defaults should support the content.</blockquote>
  <p>Press <kbd>Ctrl</kbd> + <kbd>K</kbd> to search.</p>
  <pre><code>const greeting = "Hello";</code></pre>
</article>`;

  await expect(code).toHaveText(source, { useInnerText: false });
  await expect(code.locator(".sh__token--entity").first()).toHaveText(
    "article",
  );
  await expect(
    page.locator("#image .docs-example sensible-code > pre > code"),
  ).toContainText("?auto=format&fit=crop&w=960&q=80");

  const tokenColor = () =>
    code
      .locator(".sh__token--entity")
      .first()
      .evaluate((token) => getComputedStyle(token).color);
  const lightColor = await tokenColor();

  await example.getByRole("button", { name: "Copy code" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    source,
  );

  await page.locator("[data-theme-toggle]").click();
  expect(await tokenColor()).not.toBe(lightColor);
  await expect(code).toHaveText(source, { useInnerText: false });
});

test("highlights and copies the installation snippets in their own languages", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");

  const snippets = [
    [
      "#getting-started",
      0,
      "HTML",
      `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@${version}/dist/sensible-ui.min.css">`,
    ],
    ["#getting-started", 1, "CSS", "@import '@faith-tools/sensible-ui';"],
    [
      "#scoped-mode",
      0,
      "HTML",
      `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@${version}/dist/scoped/sensible-ui.min.css">`,
    ],
    [
      "#scoped-mode",
      1,
      "HTML",
      `<section class="sensible-ui">
  <h2>Account settings</h2>
  <label for="display-name">Display name</label>
  <input id="display-name">
  <button>Save changes</button>
</section>`,
    ],
    ["#scoped-mode", 2, "CSS", "@import '@faith-tools/sensible-ui/scoped';"],
  ] as const;

  for (const [section, position, language, source] of snippets) {
    const example = page.locator(`${section} > .docs-code-only`).nth(position);
    await expect(example.locator(".sensible-code-toolbar > span")).toHaveText(
      language,
    );
    await expect(example.locator(".docs-preview")).toHaveCount(0);
    await expect(example.locator("sensible-code > pre > code")).toHaveText(
      source,
      {
        useInnerText: false,
      },
    );
    await expect(
      example.locator(".sh__token--string, .sh__token--entity").first(),
    ).toBeVisible();

    await example.getByRole("button", { name: "Copy code" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      source,
    );
  }

  await expect(
    page.locator("#getting-started > .docs-example .docs-preview h1"),
  ).toHaveText("Get in touch");
});

test("documents CDN setup before optional bundler imports", async ({
  page,
}) => {
  await page.goto("/");

  const section = page.locator("#code");
  await expect(section.locator("ol > li")).toHaveCount(3);
  await expect(section.locator("ol .sensible-code-toolbar > span")).toHaveText([
    "HTML",
    "HTML",
    "HTML",
  ]);
  await expect(
    section.locator("ol .docs-example sensible-code > pre > code"),
  ).toHaveText(
    [
      `<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@${version}/src/css/code.css">`,
      `<script type="module" src="https://cdn.jsdelivr.net/npm/@faith-tools/sensible-ui@${version}/dist/sensible-code.js"></script>`,
      `<sensible-code language="html" data-wrap="true">\n  <pre><code>&lt;button&gt;Save&lt;/button&gt;</code></pre>\n</sensible-code>`,
    ],
    { useInnerText: false },
  );
  await expect(
    section.locator(":scope > .docs-code-only .sensible-code-toolbar > span"),
  ).toHaveText(["PLAINTEXT", "CSS", "JAVASCRIPT", "HTML"]);
  await expect(
    section.locator(":scope > .docs-code-only sensible-code > pre > code"),
  ).toHaveText(
    [
      "npm install @faith-tools/sensible-ui",
      "@import '@faith-tools/sensible-ui/code/css';",
      "import '@faith-tools/sensible-ui/code';",
      `<sensible-code language="html">\n  <textarea readonly><button>Save</button></textarea>\n</sensible-code>`,
    ],
    { useInnerText: false },
  );
  await expect(
    section.locator(":scope > sensible-code .sh__token--entity").first(),
  ).toHaveText("button");
});

test("lets visitors select part of a code block", async ({ page }) => {
  await page.goto("/");

  const code = page.locator(
    "#buttons .docs-example sensible-code > pre > code",
  );
  const token = code.locator(".sh__token--entity").first();
  await token.scrollIntoViewIfNeeded();
  await expect(code).toHaveCSS("user-select", "text");
  const box = await token.boundingBox();
  if (!box) throw new Error("The code token must be visible");

  await page.mouse.move(box.x + 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 2, box.y + box.height / 2, {
    steps: 5,
  });
  await page.mouse.up();

  const selected = await page.evaluate(() => getSelection()?.toString() ?? "");
  expect(selected.length).toBeGreaterThan(0);
  expect(selected.length).toBeLessThan(10);
  expect(
    await page
      .locator(".docs-page pre code")
      .evaluateAll((codes) =>
        codes.every(
          (element) => getComputedStyle(element).userSelect === "text",
        ),
      ),
  ).toBe(true);
});
