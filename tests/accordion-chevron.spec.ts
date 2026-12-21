import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

for (const bundle of ["dist/sensible-ui.css", "dist/scoped/accordion.css"]) {
  test(`${bundle}: each chevron follows its own disclosure`, async ({
    page,
  }) => {
    await page.setContent(`<!doctype html><style>${await readFile(bundle, "utf8")}</style>
      <main class="sensible-ui">
        <details><summary>Books</summary>
          <details><summary>John</summary><p>Chapter 1</p></details>
          <details><summary>Acts</summary><p>Chapter 1</p></details>
        </details>
      </main>`);
    const arrows = () =>
      page
        .locator("summary")
        .evaluateAll((summaries) =>
          summaries.map((el) => getComputedStyle(el, "::after").transform),
        );
    const up = "matrix(-1, 0, 0, -1, 0, 0)";
    const down = "none";
    await page.getByText("Books").click();
    expect(await arrows()).toEqual([up, down, down]);
    const john = page.getByText("John");
    await john.click();
    expect(await arrows()).toEqual([up, up, down]);
    await john.press("Space");
    expect(await arrows()).toEqual([up, down, down]);
  });
}
