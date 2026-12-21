import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

for (const bundle of ["dist/sensible-ui.css", "dist/scoped/sensible-ui.css"]) {
  test.describe(bundle, () => {
    for (const wrapper of ["section", "sensible-sidebar"]) {
      test(`${wrapper}: closed panels leave the tab order immediately and stay out`, async ({
        page,
      }) => {
        await page.setContent(`<!doctype html><style>${await readFile(bundle, "utf8")}</style><main class="sensible-ui"><${wrapper}>
          <details open><summary>Books</summary><p><a href="#book">John</a></p></details>
          <a id="next" href="#next">Next</a>
        </${wrapper}></main>`);
        const summary = page.locator("summary");
        await expect(page.locator("p")).toHaveCSS(
          "padding",
          wrapper === "section" ? "0px 16px 16px" : "0px",
        );
        await page.keyboard.press("Tab");
        await expect(summary).toBeFocused();
        await expect(summary).not.toHaveCSS("outline-style", "none");
        await page.keyboard.press("Tab");
        await expect(page.getByText("John")).toBeFocused();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Enter");
        for (const phase of ["closing", "closed"]) {
          if (phase === "closed") {
            await page.locator("details").evaluate((el) => {
              for (const animation of el.getAnimations({ subtree: true })) {
                animation.finish();
              }
            });
            await expect(page.getByText("John")).toBeHidden();
          }
          await page.keyboard.press("Tab");
          await expect(page.locator("#next")).toBeFocused();
          await page.keyboard.press("Shift+Tab");
          await expect(summary).toBeFocused();
        }
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.keyboard.press("Space");
        expect(
          await summary.evaluate((el) => [
            getComputedStyle(el, "::after").transitionDuration,
            getComputedStyle(el.parentElement!, "::details-content")
              .transitionDuration,
          ]),
        ).toEqual(["0s", "0s"]);
      });
    }

    test("ordinary rules adjust wrapping labels and remove panel padding", async ({
      page,
    }) => {
      await page.setContent(`<!doctype html><style>${await readFile(bundle, "utf8")}
        summary { line-height: 26px } div, ul { padding: 0 }</style><main class="sensible-ui" style="width: 180px">
        <details open><summary><span>Books of the Old Testament</span></summary><div>Panel</div></details>
        <sensible-sidebar><details open><summary><h3>Books of the New Testament</h3></summary>
          <ul><li>Panel</li></ul></details></sensible-sidebar>
      </main>`);
      for (const label of await page.locator("summary > *").all()) {
        await expect(label).toHaveCSS("line-height", "26px");
        expect(
          await label.evaluate((el) => {
            const summary = el.parentElement!;
            return (
              el.clientHeight >= 52 &&
              summary.scrollWidth <= summary.clientWidth &&
              summary.getBoundingClientRect().right -
                el.getBoundingClientRect().right >=
                parseFloat(getComputedStyle(summary, "::after").width)
            );
          }),
        ).toBe(true);
      }
      for (const panel of await page.locator("div, ul").all()) {
        await expect(panel).toHaveCSS("padding", "0px");
      }
    });

    test("a direct fragment opens nested disclosures at the target's final position", async ({
      page,
    }) => {
      const css = await readFile(bundle, "utf8");
      await page.route("**/books", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: `<!doctype html>
        <style>${css}</style><main class="sensible-ui">
          <details><summary>Books</summary><div><details><summary>John</summary>
            <div style="height: 150vh"></div><a id="verse" href="#verse">Verse</a>
          </details></div></details><div style="height: 150vh"></div>
        </main>`,
        }),
      );
      await page.goto("/books#verse");
      await expect(page.locator("details[open]")).toHaveCount(2);
      await expect(page.locator("#verse")).toBeInViewport();
      expect(
        await page
          .locator("details")
          .evaluateAll((nodes) =>
            nodes.map(
              (el) =>
                getComputedStyle(el, "::details-content").transitionDuration,
            ),
          ),
      ).toEqual(["0s", "0s"]);
    });
  });
}
