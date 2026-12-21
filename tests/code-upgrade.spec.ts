import { expect, test } from "@playwright/test";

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
