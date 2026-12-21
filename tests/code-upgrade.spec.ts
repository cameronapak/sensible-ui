import { expect, test } from "@playwright/test";

for (const highlighted of [false, true]) {
  test(`enhances ${highlighted ? "highlighted" : "escaped"} static code in place`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.setViewportSize({ width: 390, height: 800 });
    const keyword = highlighted ? '<span class="token">const</span>' : "const";
    const source = '\n  const html = "<button>Save &amp; close</button>";\n';
    await page.route("**/static-code", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<!doctype html><link rel="stylesheet" href="/code.css">
        <sensible-code language="js" data-wrap="true"><pre><code>\n  ${keyword} html = "&lt;button&gt;Save &amp;amp; close&lt;/button&gt;";\n</code></pre></sensible-code>`,
      }),
    );
    await page.goto("/static-code");
    const block = page.locator("sensible-code");
    const pre = block.locator("pre");
    const code = pre.locator("code");
    expect(await code.textContent()).toBe(source);
    await expect(pre).toHaveCSS("white-space", "pre-wrap");
    const height = (await block.boundingBox())!.height;
    const kept = await block.evaluate(async (el) => {
      const nodes = Array.from(el.querySelectorAll("pre, code, .token"));
      await import(new URL("/code.js", document.baseURI).href);
      document.body.append(el);
      return nodes.every((node) => el.contains(node));
    });
    expect(kept).toBe(true);
    expect((await block.boundingBox())!.height).toBe(height);
    expect(await code.textContent()).toBe(source);
    await expect(code.locator("button")).toHaveCount(0);
    await expect(code.locator(".sh__token--keyword")).toHaveCount(
      highlighted ? 0 : 1,
    );
    const wrap = block.getByRole("button", { name: "Wrap lines" });
    await expect(wrap).toHaveAttribute("aria-pressed", "true");
    await wrap.click();
    await expect(pre).toHaveCSS("white-space", "pre");
    await block.getByRole("button", { name: "Copy code" }).click();
    await expect(block.getByRole("status")).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      source,
    );
  });
}

const examples = [
  {
    name: "compact shell command",
    attributes: 'language="sh" data-toolbar="copy" data-wrap="true"',
    source: "pnpm add @faith-tools/bible-sdk",
    compact: true,
  },
  {
    name: "command",
    attributes: 'data-toolbar="copy"',
    source: "npm install @youversion/platform-core",
  },
  {
    name: "wrapped example",
    attributes: 'language="js" data-wrap="true"',
    source: `const url = "https://example.org/${"segment/".repeat(24)}";\nconsole.log(url);`,
  },
];

for (const width of [390, 1440]) {
  for (const { name, attributes, source, compact } of examples) {
    test(`${name} keeps the next block still during upgrade at ${width}px`, async ({
      page,
      context,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.route("**/upgrade", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><link rel="stylesheet" href="/index.css">
            <link rel="stylesheet" href="/code.css">
            <main style="width: ${compact ? "min(92%, 45rem)" : "100%"}">
              <sensible-code ${attributes}><textarea readonly>${source}</textarea></sensible-code>
              <div id="next">Next block</div>
            </main>`,
        }),
      );
      await page.goto("/upgrade");
      const fallback = page.locator("textarea[readonly]");
      await expect(fallback).toBeVisible();
      await expect(fallback).toHaveValue(source);
      expect(
        await fallback.evaluate((el) => el.scrollHeight <= el.clientHeight),
      ).toBe(true);

      const positions = await page.locator("#next").evaluate(async (next) => {
        const frames = new Set<number>();
        const sample = () => {
          frames.add(next.getBoundingClientRect().y);
          frame = requestAnimationFrame(sample);
        };
        let frame = requestAnimationFrame(sample);
        const paint = () => new Promise(requestAnimationFrame);
        await paint();
        await paint();
        await import(new URL("/code.js", document.baseURI).href);
        await paint();
        await paint();
        cancelAnimationFrame(frame);
        return [...frames];
      });
      await expect(page.locator("pre code")).toHaveText(source);
      const copy = page.getByRole("button", { name: "Copy code" });
      await expect(copy).toBeVisible();
      expect(positions).toHaveLength(1);

      if (compact) {
        for (const element of [
          page.locator("sensible-code"),
          page.locator("pre"),
        ]) {
          expect(
            await element.evaluate((el) => el.scrollWidth - el.clientWidth),
          ).toBe(0);
        }
        const pre = await page.locator("pre").boundingBox();
        const button = await copy.boundingBox();
        expect(pre!.x + pre!.width).toBeLessThanOrEqual(button!.x);
        expect(button!.height).toBeGreaterThanOrEqual(44);
        await expect(copy).toBeInViewport({ ratio: 1 });
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await copy.click();
        await expect(page.getByRole("status")).toHaveText("Copied");
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
          source,
        );
        expect(await copy.boundingBox()).toEqual(button);
      }
    });
  }
}
