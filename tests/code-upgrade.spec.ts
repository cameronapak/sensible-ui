import { expect, test } from "@playwright/test";

const examples = [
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
  for (const { name, attributes, source } of examples) {
    test(`${name} keeps the next block still during upgrade at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.route("**/upgrade", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><link rel="stylesheet" href="/index.css">
            <link rel="stylesheet" href="/code.css">
            <sensible-code ${attributes}><textarea readonly>${source}</textarea></sensible-code>
            <div id="next">Next block</div>`,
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
      await expect(
        page.getByRole("button", { name: "Copy code" }),
      ).toBeVisible();
      expect(positions).toHaveLength(1);
    });
  }
}
