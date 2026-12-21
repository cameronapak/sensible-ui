import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const example = readFileSync("docs/tables.md", "utf8")
  .split("```html")[1]
  .split("```")[0];
const longID = "de4e12af7f28f599".repeat(8);

async function render(
  page: Page,
  markup: string,
  dir = "ltr",
  bundle = "sensible-ui.css",
) {
  await page.setContent(`<!doctype html><html dir="${dir}"><style>${readFileSync(`dist/${bundle}`, "utf8")}</style>
    <main class="sensible-ui">${markup}</main>`);
}

test.describe("records without scripts", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  for (const [dir, bundle] of [
    ["ltr", "sensible-ui.min.css"],
    ["rtl", "scoped/table.css"],
  ]) {
    test(`${dir}: each column fits and only the real headers supply accessible labels`, async ({
      page,
    }) => {
      await render(page, example.replace("111", longID), dir, bundle);
      const table = page.getByRole("table", { name: "Bible SDK providers" });
      await expect(table.getByRole("row")).toHaveCount(2);
      await expect(table.getByRole("columnheader")).toHaveText([
        "Provider",
        "Setup",
        "Default version ID",
      ]);
      await expect(table.getByRole("rowheader")).toHaveAccessibleName(
        "YouVersion",
      );
      await expect(table.getByRole("cell").first()).toHaveAccessibleName(
        "API key",
      );
      await expect(table.getByRole("cell").last()).toHaveAccessibleName(longID);
      await expect(table.locator("tbody th")).toHaveAttribute("scope", "row");
      await expect(
        table.locator('[data-slot="table-label"]:visible'),
      ).toHaveCount(2);
      const labels = await table.locator("tbody td").evaluateAll((cells) =>
        cells.map((cell) => {
          const header =
            cell.closest("table")!.tHead!.rows[0].cells[
              (cell as HTMLTableCellElement).cellIndex
            ];
          return [
            header.scope,
            header.textContent,
            (cell.firstElementChild as HTMLElement).innerText,
          ];
        }),
      );
      expect(labels).toEqual([
        ["col", "Setup", "Setup"],
        ["col", "Default version ID", "Default version ID"],
      ]);
      for (const cell of await table.locator("tbody tr > *").all())
        await expect(cell).toBeInViewport({ ratio: 1 });
      const [identity, setup, id] = await table
        .locator("tbody tr > *")
        .evaluateAll((cells) =>
          cells.map((cell) => cell.getBoundingClientRect().top),
        );
      expect(identity).toBeLessThan(setup);
      expect(setup).toBeLessThan(id);
      expect(
        await page
          .getByRole("region")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBe(0);
    });
  }
});

test("a desktop sidebar reflows existing and inserted rows at 32rem", async ({
  page,
}) => {
  await render(page, example);
  const wrapper = page.getByRole("region");
  await wrapper.evaluate((el) => (el.style.width = "511px"));
  await page
    .locator("tbody")
    .evaluate((body) => body.append(body.firstElementChild!.cloneNode(true)));
  const labels = page.locator('[data-slot="table-label"]:visible');
  await expect(labels).toHaveCount(4);
  await wrapper.evaluate((el) => (el.style.width = "512px"));
  await expect(labels).toHaveCount(0);
  await expect(page.locator("thead")).toBeInViewport({ ratio: 1 });
  await wrapper.evaluate((el) => (el.style.width = "511px"));
  await expect(labels).toHaveCount(4);
  await page
    .locator("tbody")
    .evaluate((body) =>
      body.insertAdjacentHTML(
        "beforeend",
        '<tr><td colspan="3">Summary</td></tr>',
      ),
    );
  await expect(page.locator("table")).toHaveCSS("display", "table");
  await expect(labels).toHaveCount(0);
});

test("row groups with spanning headers retain the grid", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await render(
    page,
    `<div data-slot="table-container"><table data-variant="records">
    <thead><tr><th scope="col">Provider</th><th scope="col">Version</th></tr></thead>
    <tbody><tr><th scope="rowgroup" rowspan="2">Acme</th><td>1</td></tr>
    <tr><td>2</td></tr></tbody></table></div>`,
  );
  await expect(page.locator("table")).toHaveCSS("display", "table");
  await expect(page.locator("thead")).toBeInViewport({ ratio: 1 });
});

for (const dir of ["ltr", "rtl"]) {
  test(`${dir}: keyboard scrolling reaches the far column while retaining row identity`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await render(
      page,
      `<div data-slot="table-container" tabindex="0" role="region" aria-labelledby="usage">
      <table data-sticky="row"><caption id="usage">Monthly usage</caption>
        <thead><tr><th scope="col">Provider</th>${Array.from({ length: 8 }, (_, i) => `<th scope="col">Month ${i + 1}</th>`).join("")}</tr></thead>
        <tbody><tr><th scope="row">Acme</th>${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<td>${n}</td>`).join("")}</tr></tbody>
      </table></div>`,
      dir,
    );
    const wrapper = page.getByRole("region");
    const cue = (side: string) =>
      wrapper.evaluate((el, side) => getComputedStyle(el, side).opacity, side);
    await expect.poll(() => cue("::after")).toBe("1");
    await expect.poll(() => cue("::before")).toBe("0");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const identity = page.getByRole("rowheader");
    const start = await identity.boundingBox();
    const last = page.getByRole("cell").last();
    await expect(last).not.toBeInViewport();
    await page.keyboard.press("Tab");
    await expect(wrapper).toBeFocused();
    for (let i = 0; i < 16; i++)
      await page.keyboard.press(dir === "ltr" ? "ArrowRight" : "ArrowLeft");
    // RTL scroll offsets round to whole pixels even with fractional cell widths.
    await expect(last).toBeInViewport({ ratio: 0.99 });
    await expect
      .poll(async () => Number(await cue("::after")))
      .toBeLessThan(0.1);
    await expect.poll(() => cue("::before")).toBe("1");
    expect((await identity.boundingBox())!.x).toBeCloseTo(start!.x, 0);
  });
}
