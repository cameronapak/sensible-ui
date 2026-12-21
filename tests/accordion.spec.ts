import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const bundle of ["dist/sensible-ui.css", "dist/scoped/accordion.css"]) {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    test(`${bundle}: presses keep the accordion still (${reducedMotion})`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion });
      await page.setContent(`<!doctype html><style>${await readFile(bundle, "utf8")}</style>
        <main class="sensible-ui">
          <details open><summary>Reading</summary>
            <p><a href="#chapter">John 1</a> <label><input type="checkbox"> Read</label></p>
          </details>
        </main>`);
      const details = page.locator("details");
      const summary = page.locator("summary");
      const checkbox = page.getByRole("checkbox");
      const bounds = () =>
        page
          .locator("details, summary, p, a")
          .evaluateAll((elements) =>
            elements.map((el) => el.getBoundingClientRect().toJSON()),
          );

      for (const control of [page.getByRole("link"), checkbox, summary]) {
        await control.hover();
        const before = await bounds();
        await page.mouse.down();
        // Let any press transition finish while :active still applies.
        await details.evaluate(async (el) => {
          await Promise.all(
            el.getAnimations({ subtree: true }).map((a) => a.finished),
          );
        });
        expect(await bounds()).toEqual(before);
        await expect(details).toHaveJSProperty("open", true);
        await page.mouse.up();
      }

      await expect(page).toHaveURL(/#chapter$/);
      await expect(details).toHaveJSProperty("open", false);
      await summary.press("Enter");
      await expect(details).toHaveJSProperty("open", true);
      await expect(checkbox).toBeChecked();
      if (reducedMotion === "reduce") {
        expect(
          await details.evaluate(
            (el) => el.getAnimations({ subtree: true }).length,
          ),
        ).toBe(0);
      }
    });
  }
}
